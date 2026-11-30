from pathlib import Path

PASTA_PROCESSADAS = Path("storage/processed_images")
PASTA_PROCESSADAS.mkdir(parents=True, exist_ok=True)

METODOS_PERMITIDOS = [
    "manual",
    "semiautomatico",
    "automatico"
]