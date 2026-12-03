from pathlib import Path


PASTA_IMAGENS = Path("storage/images")
PASTA_IMAGENS.mkdir(parents=True, exist_ok=True)

EXTENSOES_PERMITIDAS = [".png", ".jpg", ".jpeg"]

TAMANHO_MAXIMO = 10 * 1024 * 1024