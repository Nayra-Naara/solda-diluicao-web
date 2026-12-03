import numpy as np
import cv2

from app.modules.dilution.constants import (
    COR_REFORCO,
    COR_METAL_BASE_FUNDIDO,
    COR_METAL_BASE
)

def calculo_da_taxa(
        area_cima: float, 
        area_baixo: float
        ):

    if area_cima < 0 or area_baixo < 0:
        raise ValueError("As áreas não podem ser negativas.")
    
    area_total = area_baixo + area_cima 

    if area_total == 0:
        raise ValueError("Área total não pode ser zero.")

    taxa = (area_baixo / area_total) * 100
    
    return taxa




def calculo_das_areas(imagem: np.ndarray, mask: np.ndarray, 
    ponto_esq: tuple[int, int], ponto_dir: tuple[int, int]
) -> tuple[int, int, np.ndarray, np.ndarray]:

    # Validação das entradas
    if not np.any(mask == 255):
        raise ValueError("A máscara da solda está vazia.")

    if imagem.shape[:2] != mask.shape:
        raise ValueError("A imagem e a máscara possuem dimensões diferentes.")

    if ponto_esq is None or ponto_dir is None:
        raise ValueError("Não foi possível calcular as áreas.")

    x1, y1 = ponto_esq
    x2, y2 = ponto_dir

    # Evita divisão por zero
    if abs(x2 - x1) < 1:
        raise ValueError("Linha praticamente vertical.")

    # Máscara com a reta de separação
    resultado_taxa = cv2.cvtColor(mask.copy(), cv2.COLOR_GRAY2BGR)

    cv2.line(
        resultado_taxa,
        ponto_esq,
        ponto_dir,
        COR_REFORCO,
        2
    )

    cv2.circle(
        resultado_taxa,
        ponto_esq,
        4,
        COR_METAL_BASE_FUNDIDO,
        -1
    )

    cv2.circle(
        resultado_taxa,
        ponto_dir,
        4,
        COR_METAL_BASE_FUNDIDO,
        -1
    )

    # Coeficiente angular
    m = (y2 - y1) / (x2 - x1)

    area_cima = 0
    area_baixo = 0

    overlay = cv2.cvtColor(imagem.copy(), cv2.COLOR_GRAY2BGR)

    # Percorre apenas os pixels pertencentes à solda
    ys, xs = np.where(mask == 255)

    for x, y in zip(xs, ys):

        y_reta = int(m * (x - x1) + y1)

        if y < y_reta:

            area_cima += 1
            overlay[y, x] = COR_REFORCO

        else:

            area_baixo += 1
            overlay[y, x] = COR_METAL_BASE_FUNDIDO

    return area_cima, area_baixo, resultado_taxa, overlay