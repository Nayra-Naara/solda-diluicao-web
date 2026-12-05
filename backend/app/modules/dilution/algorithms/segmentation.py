import numpy as np
import cv2

from segment_anything import SamPredictor
from app.modules.dilution.algorithms.sam import carregar_sam


# Função para avaliar buracos internos da máscara
def avaliar_compacidade(mask: np.ndarray) -> float:

        h, w = mask.shape

        flood_fill = mask.copy()

        mascara_flood = np.zeros((h + 2, w + 2), np.uint8)

        cv2.floodFill(
            flood_fill,
            mascara_flood,
            (0, 0),
            255
        )

        # Regiões internas vazias
        buracos = cv2.bitwise_not(flood_fill)

        # Remove o fundo externo
        buracos = buracos & cv2.bitwise_not(mask)

        area_buracos = np.sum(buracos == 255)
        area_mask = np.sum(mask == 255)

        if area_mask == 0:
            return 1

        taxa_buraco = area_buracos / (area_mask + area_buracos)

        return taxa_buraco



def segmentar_solda(x: int, y: int, imagem: np.ndarray) -> np.ndarray:

    sam = carregar_sam()
    predictor = SamPredictor(sam)

    img_rgb = cv2.cvtColor(imagem, cv2.COLOR_GRAY2RGB)
    predictor.set_image(img_rgb)

    # Critérios de aceitação
    limite_buraco = 0.01      # máximo 1% de vazios internos
    limite_proporcao = 0.01   # máscara deve ocupar pelo menos 1% da imagem

    tentativa = 0
    max_tentativas = 30

    altura, largura = imagem.shape[:2]
    pixels_imagem = altura * largura

    while tentativa < max_tentativas:

        if not (0 <= x < largura and 0 <= y < altura):
            raise ValueError("Semente fora dos limites da imagem.")

        input_point = np.array([
            [x, y]
        ])

        # Segmentação SAM
        masks, _, _ = predictor.predict(
            point_coords=input_point,
            point_labels=np.array([1], dtype=np.int32),
            multimask_output=False
        )

        mask = masks[0].astype(np.uint8) * 255

        # Maior componente conectada 
        num, labels, stats, _ = cv2.connectedComponentsWithStats(
            mask,
            connectivity=8
        )

        if num > 1:
            maior_label = 1 + np.argmax(
                stats[1:, cv2.CC_STAT_AREA]
            )

            mask = np.where(
                labels == maior_label,
                255,
                0
            ).astype(np.uint8)

        else:
            mask = np.zeros_like(mask)

        # Avaliação da máscara
        area = np.sum(mask == 255)
        taxa_buraco = avaliar_compacidade(mask)
        proporcao = area / pixels_imagem

        # Aceita somente se os DOIS critérios forem atendidos
        if taxa_buraco <= limite_buraco and proporcao >= limite_proporcao:
            break

        y -= 3
        tentativa += 1

    else:
        raise ValueError("Não foi possível obter uma máscara válida.")

    kernel = cv2.getStructuringElement(
        cv2.MORPH_ELLIPSE,
        (3,3)
    )

    mask = cv2.dilate(
        mask,
        kernel,
        iterations=1
        )

    return mask



# Segmentação para o método semiautomático
def segmentar_solda_semiautomatica(
    pontos: list,
    labels: list,
    imagem: np.ndarray
) -> np.ndarray:

    altura, largura = imagem.shape[:2]

    # Validação dos pontos
    if len(pontos) == 0:
        raise ValueError("Nenhum ponto foi selecionado.")

    if len(pontos) != len(labels):
        raise ValueError(
            "A quantidade de pontos e labels deve ser igual."
        )

    if any(label not in (0, 1) for label in labels):
        raise ValueError("Os labels devem ser 0 ou 1.")

    if 1 not in labels:
        raise ValueError(
            "Selecione pelo menos um ponto positivo."
        )

    for x, y in pontos:

        if not (0 <= x < largura and 0 <= y < altura):
            raise ValueError(
                "Ponto fora dos limites da imagem."
            )

    # Conversão dos pontos e labels
    input_points = np.array(
        pontos,
        dtype=np.float32
    )

    input_labels = np.array(
        labels,
        dtype=np.int32
    )

    # Carregamento do SAM
    sam = carregar_sam()
    predictor = SamPredictor(sam)

    img_rgb = cv2.cvtColor(
        imagem,
        cv2.COLOR_GRAY2RGB
    )

    predictor.set_image(img_rgb)

    # Segmentação SAM
    masks, _, _ = predictor.predict(
        point_coords=input_points,
        point_labels=input_labels,
        multimask_output=False
    )

    mask = masks[0].astype(np.uint8) * 255

    # Verifica se a máscara está vazia
    if not np.any(mask):
        raise ValueError(
            "Não foi possível segmentar a solda "
            "com os pontos selecionados."
        )

    return mask