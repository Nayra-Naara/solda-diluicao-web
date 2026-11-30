import numpy as np
import cv2

clahe = cv2.createCLAHE(
    clipLimit=3.0,
    tileGridSize=(8, 8)
)

def log (linha_ruido: int, imagem: np.ndarray) -> np.ndarray:
  
  # Log
  b = 1.123

  log = np.floor(
      np.log1p(imagem.astype(np.float32)) / np.log(b)
  ).astype(np.uint8)

  log = cv2.normalize(
      log,
      None,
      0,
      255,
      cv2.NORM_MINMAX
      )

  log = log.astype(np.uint8)
  img_log = log[:linha_ruido, :].copy()
  
  return img_log



def fol(imagem: np.ndarray) -> np.ndarray:
    # Clahe
    img_clahe = clahe.apply(imagem)
    img_clahe[img_clahe == 0] = 1
   
    # FoL
    b = 1.9901
    fol = np.log(img_clahe / np.log(b)).astype(np.uint8)
    img_fol = np.copy(fol)
    img_fol[ fol != 4 ] = 0
    img_fol[ fol == 4 ] = 255

    return img_fol