import torch
from functools import lru_cache
from segment_anything import sam_model_registry, SamPredictor

@lru_cache(maxsize=1)
def carregar_sam():

    checkpoint = "weights/sam_vit_b_01ec64.pth"

    device = "cuda" if torch.cuda.is_available() else "cpu"

    sam = sam_model_registry["vit_b"](checkpoint=checkpoint)

    sam.to(device)
    sam.eval()

    return sam