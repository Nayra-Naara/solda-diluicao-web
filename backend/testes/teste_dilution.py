from pathlib import Path
from time import perf_counter

import cv2
import numpy as np

from app.modules.dilution.algorithms.preprocessing import resize, remover_ruido
from app.modules.dilution.algorithms.enhancement import log, fol
from app.modules.dilution.algorithms.seed import semente
from app.modules.dilution.algorithms.segmentation import segmentar_solda
from app.modules.dilution.algorithms.line import encontrar_linha
from app.modules.dilution.algorithms.calculation import (
    calculo_das_areas,
    calculo_da_taxa
)


PASTA_RESULTADOS = Path("testes/resultados_dilution")
PASTA_RESULTADOS.mkdir(parents=True, exist_ok=True)


def salvar(nome, imagem):
    caminho = PASTA_RESULTADOS / nome

    if not cv2.imwrite(str(caminho), imagem):
        raise RuntimeError(f"Erro ao salvar {nome}")


# Leitura da imagem
imagem = cv2.imread("testes/solda.png", cv2.IMREAD_GRAYSCALE)

if imagem is None:
    raise ValueError("Não foi possível carregar a imagem.")


inicio = perf_counter()


# ETAPA 1 - Redimensionamento
print("Etapa 1: Redimensionamento")

img_resize = resize(imagem)

salvar("01_resize.png", img_resize)


# ETAPA 2 - Remoção de ruído
print("Etapa 2: Remoção de ruído")

img_sem_ruido, img_crop, linha_ruido = remover_ruido(img_resize)

salvar("02_sem_ruido.png", img_sem_ruido)
salvar("03_crop.png", img_crop)


# ETAPA 3 - Transformação Log
print("Etapa 3: Transformação Log")

img_log = log(linha_ruido, img_sem_ruido)

salvar("04_log.png", img_log)


# ETAPA 4 - FoL
print("Etapa 4: FoL")

img_fol = fol(img_crop)

salvar("05_fol.png", img_fol)


# ETAPA 5 - Identificação da semente
print("Etapa 5: Identificação da semente")

x, y, img_semente = semente(img_fol)

salvar("06_semente.png", img_semente)

print(f"Semente: ({x}, {y})")


# ETAPA 6 - Segmentação
print("Etapa 6: Segmentação SAM")

mask = segmentar_solda(x, y, img_log)

salvar("07_mask.png", mask)

img_segmentacao = cv2.cvtColor(img_crop, cv2.COLOR_GRAY2BGR)
img_segmentacao[mask == 255] = (0, 0, 255)

salvar("08_segmentacao.png", img_segmentacao)


# ETAPA 7 - Identificação da reta
print("Etapa 7: Identificação da reta")

ponto_esq, ponto_dir, img_linha = encontrar_linha(img_crop, mask)

salvar("09_linha.png", img_linha)

print(f"Ponto esquerdo: {ponto_esq}")
print(f"Ponto direito: {ponto_dir}")


# ETAPA 8 - Cálculo das áreas
print("Etapa 8: Cálculo das áreas")

area_cima, area_baixo, resultado_taxa, overlay = calculo_das_areas(
    img_crop,
    mask,
    ponto_esq,
    ponto_dir
)

salvar("10_mask_linha.png", resultado_taxa)
salvar("11_areas.png", overlay)

# Verifica se todos os pixels da máscara foram contabilizados
assert area_cima + area_baixo == np.count_nonzero(mask == 255)


# ETAPA 9 - Cálculo da taxa
print("Etapa 9: Cálculo da taxa de diluição")

taxa = calculo_da_taxa(area_cima, area_baixo)

assert 0 <= taxa <= 100

fim = perf_counter()


# Resultados finais
print("\n========== RESULTADOS ==========")
print(f"Área superior: {area_cima} pixels")
print(f"Área inferior: {area_baixo} pixels")
print(f"Área total: {area_cima + area_baixo} pixels")
print(f"Taxa de diluição: {taxa}%")
print(f"Tempo total: {fim - inicio:.4f} segundos")
print("================================")