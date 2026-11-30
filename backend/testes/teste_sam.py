import torch
from segment_anything import sam_model_registry, SamPredictor

checkpoint = "weights/sam_vit_b_01ec64.pth"

device = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Dispositivo: {device}")

sam = sam_model_registry["vit_b"](checkpoint=checkpoint)

sam.to(device)
sam.eval()

predictor = SamPredictor(sam)

print("SAM carregado com sucesso!")