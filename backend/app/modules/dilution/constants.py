from pathlib import Path

PASTA_PROCESSADAS = Path("storage/processed_images")
PASTA_PROCESSADAS.mkdir(parents=True, exist_ok=True)

METODOS_PERMITIDOS = [
    "manual",
    "semiautomatico",
    "automatico"
]

# Cores de visualização (BGR)
COR_REFORCO = (80, 121, 255)
COR_METAL_BASE_FUNDIDO = (173, 216, 234)
COR_METAL_BASE = (42, 34, 135)

IMAGENS_POR_METODO = {
    "manual": [
        "01_desenho_manual.png",
        "02_areas.png"
    ],
    "semiautomatico": [
        "02_semente.png",
        "03_segmentacao.png",
        "04_linha.png",
        "05_areas.png"
    ],
    "automatico": [
        "01_crop.png",
        "02_semente.png",
        "03_segmentacao.png",
        "04_linha.png",
        "05_areas.png"
    ]
}