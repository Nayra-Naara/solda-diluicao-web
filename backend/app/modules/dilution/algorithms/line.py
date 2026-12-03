import numpy as np
import cv2

from app.modules.dilution.constants import (
    COR_METAL_BASE_FUNDIDO,
    COR_METAL_BASE,
    COR_REFORCO
)


def encontrar_linha(imagem: np.ndarray, mask: np.ndarray) -> tuple[tuple[int, int], tuple[int, int], np.ndarray]:

    # Validação das entradas
    if not np.any(mask == 255):
        raise ValueError("A máscara da solda está vazia.")

    if imagem.shape[:2] != mask.shape:
        raise ValueError("A imagem e a máscara possuem dimensões diferentes.")

    # Aplicação do Sobel
    kernel_y = np.array(
        [[7, 14, 7], [0, 0, 0], [-7, -14, -7]],
        dtype=np.float32
    )

    img_gy = cv2.filter2D(
        imagem.astype(np.float32),
        ddepth=cv2.CV_32F,
        kernel=kernel_y
    )

    img_sobel = np.abs(img_gy)

    sobel = cv2.normalize(
        img_sobel,
        None,
        0,
        255,
        cv2.NORM_MINMAX
    ).astype(np.uint8)

    # Binarização do Sobel
    limiar = np.percentile(sobel, 99)

    _, imagem_binaria = cv2.threshold(
        sobel,
        limiar,
        255,
        cv2.THRESH_BINARY
    )

    # Remoção da região da solda
    binaria = imagem_binaria.copy()

    ys_mask, xs_mask = np.where(mask == 255)

    x_esquerda = np.min(xs_mask)
    x_direita = np.max(xs_mask)

    binaria[:, x_esquerda:x_direita + 1] = 0

    # Abertura morfológica
    kernel_abertura = np.array(
        [[1, 1, 1, 1, 1]],
        dtype=np.uint8
    )

    imagem_aberta = cv2.erode(
        binaria,
        kernel_abertura,
        iterations=1
    )

    imagem_aberta = cv2.dilate(
        imagem_aberta,
        kernel_abertura,
        iterations=1
    )

    # Componentes conectadas
    _, labels, _, _ = cv2.connectedComponentsWithStats(
        imagem_aberta,
        connectivity=8
    )

    # Transformada de Hough
    linhas = cv2.HoughLinesP(
        imagem_aberta,
        rho=1,
        theta=np.pi / 180,
        threshold=10,
        minLineLength=15,
        maxLineGap=5
    )

    angulo_limite = 10
    componentes_remover = set()

    # Identificação das componentes inclinadas
    if linhas is not None:

        for linha in linhas:

            x1, y1, x2, y2 = linha.reshape(-1)

            angulo = abs(
                np.degrees(np.arctan2(y2 - y1, x2 - x1))
            )

            if angulo > 90:
                angulo = 180 - angulo

            if angulo > angulo_limite:

                mascara_linha = np.zeros_like(imagem_aberta)

                cv2.line(
                    mascara_linha,
                    (x1, y1),
                    (x2, y2),
                    255,
                    1
                )

                ys, xs = np.where(mascara_linha == 255)

                # Identifica as componentes atravessadas
                for x, y in zip(xs, ys):

                    label = labels[y, x]

                    if label != 0:
                        componentes_remover.add(label)

    # Remoção das componentes inclinadas
    imagem_sem_tortas = imagem_aberta.copy()

    for label in componentes_remover:
        imagem_sem_tortas[labels == label] = 0

    # Identificação das componentes laterais
    _, largura = imagem_sem_tortas.shape
    meio = largura // 2

    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(
        imagem_sem_tortas,
        connectivity=8
    )

    maior_esquerda = -1
    area_esquerda = 0

    maior_direita = -1
    area_direita = 0

    area_minima = 20

    for label in range(1, num_labels):

        area = stats[label, cv2.CC_STAT_AREA]

        # Ignora componentes muito pequenas
        if area < area_minima:
            continue

        ys, xs = np.where(labels == label)

        if len(xs) == 0:
            continue

        x_centro = np.mean(xs)

        # Seleciona a maior componente de cada lado
        if x_centro < meio:

            if area > area_esquerda:
                area_esquerda = area
                maior_esquerda = label

        else:

            if area > area_direita:
                area_direita = area
                maior_direita = label

    # Identificação dos pontos da reta
    ponto_esq = None
    ponto_dir = None

    # Ponto da componente esquerda
    if maior_esquerda != -1:

        ys, xs = np.where(labels == maior_esquerda)

        y_max = np.max(ys)
        xs_base = xs[ys == y_max]

        ponto_esq = (
            int(np.max(xs_base)),
            int(y_max)
        )

    # Ponto da componente direita
    if maior_direita != -1:

        ys, xs = np.where(labels == maior_direita)

        y_max = np.max(ys)
        xs_base = xs[ys == y_max]

        ponto_dir = (
            int(np.min(xs_base)),
            int(y_max)
        )

    # Identificação das extremidades da solda
    ys_esq = ys_mask[xs_mask == x_esquerda]
    ys_dir = ys_mask[xs_mask == x_direita]

    ponta_esquerda = (
        int(x_esquerda),
        int(np.mean(ys_esq))
    )

    ponta_direita = (
        int(x_direita),
        int(np.mean(ys_dir))
    )

    # Substituição dos pontos não encontrados
    if ponto_esq is None:
        ponto_esq = ponta_esquerda

    if ponto_dir is None:
        ponto_dir = ponta_direita

    # Validação da reta
    if ponto_esq[0] == ponto_dir[0]:
        raise ValueError("Não foi possível definir uma reta válida.")

    # Visualização da linha
    img_pontos = cv2.cvtColor(imagem.copy(), cv2.COLOR_GRAY2BGR)

    altura, largura = imagem.shape[:2]

    x1, y1 = ponto_esq
    x2, y2 = ponto_dir

    # Coeficiente angular da reta
    m = (y2 - y1) / (x2 - x1)

    # Extremidade esquerda da imagem
    x_inicio = 0
    y_inicio = int(m * (x_inicio - x1) + y1)

    # Extremidade direita da imagem
    x_final = largura - 1
    y_final = int(m * (x_final - x1) + y1)

    # Desenhar a reta em toda a largura da imagem
    cv2.line(
        img_pontos,
        (x_inicio, y_inicio),
        (x_final, y_final),
        COR_REFORCO,
        2
    )

    return ponto_esq, ponto_dir, img_pontos