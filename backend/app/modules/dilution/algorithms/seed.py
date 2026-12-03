import numpy as np
import cv2

from app.modules.dilution.constants import ( COR_METAL_BASE, COR_REFORCO  )

def semente(
    imagem: np.ndarray,
    img_crop: np.ndarray
) -> tuple[int, int, np.ndarray]:
    # Semente
    kernel = np.ones((3, 3), np.uint8)
    fol_fechada = cv2.morphologyEx(imagem, cv2.MORPH_CLOSE, kernel)

    # Maior área dentro do raio
    raio = 80

    altura, largura = imagem.shape[:2]

    centro_x = largura // 2
    centro_y = altura // 2

    # 1. Criar uma máscara preta e desenhar um círculo branco nela
    mascara_circular = np.zeros_like(fol_fechada)
    cv2.circle(mascara_circular, (centro_x, centro_y), raio, 255, -1)

    # 2. Recortar a imagem do FoL usando a máscara (mantém apenas o que está dentro do raio)
    fol_recortada = cv2.bitwise_and(fol_fechada, mascara_circular)

    # 3. Encontrar os componentes conectados dentro do recorte
    num_labels, _, stats, centroids = cv2.connectedComponentsWithStats(fol_recortada, connectivity=8)

    if num_labels <= 1:
        raise ValueError("Nenhuma área detectada dentro do raio.")

    # 4. Maior componente
    maior_label = np.argmax(stats[1:, cv2.CC_STAT_AREA]) + 1

    # 5. Coordenadas do ponto central do maior componente
    x = int(centroids[maior_label][0])
    y = int(centroids[maior_label][1])

    # Converter para imagem colorida
    img_semente = cv2.cvtColor(img_crop.copy(), cv2.COLOR_GRAY2BGR)

    # Desenhar a semente encontrada
    cv2.circle(
        img_semente,
        (x, y),
        5,
        COR_REFORCO,
        -1
    )

    return x, y, img_semente