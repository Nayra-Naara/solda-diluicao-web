import numpy as np
import cv2
from skimage.feature import local_binary_pattern


def resize(imagem: np.ndarray) -> np.ndarray:

    largura_nova = 640

    altura, largura = imagem.shape[:2]

    razao = largura / altura

    altura_nova = max(1, int(largura_nova / razao))

    img = cv2.resize(
        imagem,
        (largura_nova, altura_nova),
        interpolation=(
            cv2.INTER_AREA
            if largura > largura_nova
            else cv2.INTER_LINEAR
        )
    )

    return img



def remover_ruido(
        imagem: np.ndarray
    ) -> tuple[np.ndarray, np.ndarray, int]:

    # Suavização da imagem
    altura, largura = imagem.shape[:2]

    img_suavizada = cv2.medianBlur(imagem, 5)
    img_processed = img_suavizada.astype('int32')

    img_gy = np.zeros((altura, largura), dtype='int32')

    kernel_y = [[7, 14, 7], [0, 0, 0], [-7, -14, -7]]
    dm = 3
    d = int((dm - 1) / 2)

    for i in range(altura):

        for j in range(largura):
            n = -1
            soma_y = 0

            for ki in range(i-d, i+d+1):
                n += 1
                m = -1

                for kj in range(j-d, j+d+1):
                    m += 1

                    if 0 <= ki < altura and 0 <= kj < largura:
                        soma_y += img_processed[ki, kj] * kernel_y[n][m]

            img_gy[i, j] = soma_y

    img_sobel = np.abs(img_gy)

    # Identificação de Linhas 
    img_sobel = np.clip(img_sobel, 0, 255).astype('uint8')

    quantidade_brancos = []

    for i in range(img_sobel.shape[0]):
        qtd = np.count_nonzero(img_sobel[i] == 255)
        quantidade_brancos.append(qtd)


    # Identificação da Linha Principal
    linhas_candidatas = []

    for y, qtd in enumerate(quantidade_brancos):

        if qtd > 100:
            linhas_candidatas.append(y)

    margem = 10

    linhas_candidatas = [
        y for y in linhas_candidatas
        if margem <= y <= img_sobel.shape[0] - margem
    ]

    linhas_candidatas.sort()

    if len(linhas_candidatas) < 2:
        raise ValueError("Poucas linhas encontradas.")

    else:
        distancias = []
        for i in range(len(linhas_candidatas) - 1):
            distancias.append(
                linhas_candidatas[i + 1] - linhas_candidatas[i]
            )

        indice_corte = distancias.index(max(distancias))
        grupo_inferior = linhas_candidatas[indice_corte + 1:]
        linha_ruido = min(grupo_inferior)


    #Imagem Sem Ruído (Preto)
    img_ruido = imagem.copy()
    img_ruido[linha_ruido:, :] = 0


    # LBP
    lbp = local_binary_pattern(img_ruido, 1, 1, "uniform")
    img_sem_ruido = img_ruido.astype(np.float32) + lbp
    img_sem_ruido = np.clip(img_sem_ruido, 0, 255).astype(np.uint8)


    # Eliminação do Ruído (Recorte)
    img_crop = img_sem_ruido[:linha_ruido, :].copy()

    return img_sem_ruido, img_crop, linha_ruido



def filtrar_pontos_ruido(
        pontos: list[list[int]],
        labels: list[int],
        linha_ruido: int
    ) -> tuple[list[list[int]], list[int]]:

    pontos_validos = []
    labels_validos = []

    for (x, y), label in zip(pontos, labels):

        if y < linha_ruido:
            pontos_validos.append([x, y])
            labels_validos.append(label)

    if not any(label == 1 for label in labels_validos):
        raise ValueError(
            "Selecione pelo menos um ponto positivo fora da região de ruído."
        )

    return pontos_validos, labels_validos