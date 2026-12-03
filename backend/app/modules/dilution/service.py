from sqlmodel import Session, select
from fastapi import UploadFile, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path
from uuid import uuid4
import cv2
import numpy as np

from app.modules.dilution.models import Dilution
from app.modules.dilution.schemas import DilutionResponse, ManualRequest, SemiAutomaticRequest, AutomaticRequest
from app.modules.dilution.constants import PASTA_PROCESSADAS, METODOS_PERMITIDOS
from app.modules.image.models import Image
from app.modules.dilution.algorithms.calculation import calculo_da_taxa

from app.modules.image.constants import PASTA_IMAGENS

from app.modules.dilution.algorithms.preprocessing import resize, remover_ruido
from app.modules.dilution.algorithms.enhancement import log, fol
from app.modules.dilution.algorithms.seed import semente
from app.modules.dilution.algorithms.segmentation import segmentar_solda
from app.modules.dilution.algorithms.line import encontrar_linha, calculo_das_areas



def calculo_manual (
        session: Session,
        dados: ManualRequest,
        user_id: int,
) -> DilutionResponse:

    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(status_code=404, detail="Image não encontrada.")

    area_baixo = dados.area_baixo
    area_cima = dados.area_cima

    try:
        taxa = calculo_da_taxa(area_cima, area_baixo)
    
    except ValueError as erro:
        raise HTTPException(status_code=400, detail=str(erro))
    
    nova_diluicao = Dilution(
        image_id=dados.image_id,
        metodo="manual",
        area_baixo=area_baixo,
        area_cima=area_cima,
        taxa=taxa
    )

    session.add(nova_diluicao)
    session.commit()
    session.refresh(nova_diluicao)

    return DilutionResponse.model_validate(nova_diluicao)



def calculo_semiautomatico(
    session: Session,
    dados: SemiAutomaticRequest,
    user_id: int
) -> DilutionResponse:

    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    caminho = PASTA_IMAGENS / str(user_id) / imagem.nome_arquivo

    img = cv2.imread(str(caminho), cv2.IMREAD_GRAYSCALE)

    if img is None:
        raise HTTPException(
            status_code=404,
            detail="Não foi possível carregar a imagem."
        )

    x = dados.x
    y = dados.y

    try:
        # Redimensionamento
        img_resize = resize(img)

        # Remoção de ruído
        img_sem_ruido, img_crop, linha_ruido = remover_ruido(img_resize)

        # Transformação Log
        img_log = log(linha_ruido, img_sem_ruido)

        # Segmentação
        mask = segmentar_solda(x, y, img_log)

        # Visualização da segmentação
        img_segmentacao = cv2.cvtColor(img_crop, cv2.COLOR_GRAY2BGR)
        img_segmentacao[mask == 255] = (0, 0, 255)

        # Identificação da reta
        ponto_esq, ponto_dir, img_linha = encontrar_linha(img_crop, mask)

        # Cálculo das áreas
        area_cima, area_baixo, resultado_taxa, overlay = calculo_das_areas(
            img_crop, mask, ponto_esq, ponto_dir
        )

        # Cálculo da taxa
        taxa = calculo_da_taxa(area_cima, area_baixo)

    except ValueError as erro:
        raise HTTPException(status_code=400, detail=str(erro))

    nova_diluicao = Dilution(
        image_id=dados.image_id,
        metodo="semiautomatico",
        area_cima=area_cima,
        area_baixo=area_baixo,
        taxa=taxa
    )

    session.add(nova_diluicao)
    session.commit()
    session.refresh(nova_diluicao)

    return DilutionResponse.model_validate(nova_diluicao)



def calculo_automatico(
    session: Session,
    dados: AutomaticRequest,
    user_id: int
) -> DilutionResponse:

    consulta = select(Image).where(
        Image.id == dados.image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    caminho = PASTA_IMAGENS / str(user_id) / imagem.nome_arquivo

    img = cv2.imread(str(caminho), cv2.IMREAD_GRAYSCALE)

    if img is None:
        raise HTTPException(
            status_code=404,
            detail="Não foi possível carregar a imagem."
        )

    try:
        # Redimensionamento
        img_resize = resize(img)

        # Remoção de ruído
        img_sem_ruido, img_crop, linha_ruido = remover_ruido(img_resize)

        # Transformação Log
        img_log = log(linha_ruido, img_sem_ruido)

        # Transformação FoL
        img_fol = fol(img_crop)

        # Identificação automática da semente
        x, y, img_semente = semente(img_fol)

        # Segmentação
        mask = segmentar_solda(x, y, img_log)

        # Visualização da segmentação
        img_segmentacao = cv2.cvtColor(img_crop, cv2.COLOR_GRAY2BGR)
        img_segmentacao[mask == 255] = (0, 0, 255)

        # Identificação da reta
        ponto_esq, ponto_dir, img_linha = encontrar_linha(img_crop, mask)

        # Cálculo das áreas
        area_cima, area_baixo, resultado_taxa, overlay = calculo_das_areas(
            img_crop, mask, ponto_esq, ponto_dir
        )

        # Cálculo da taxa
        taxa = calculo_da_taxa(area_cima, area_baixo)

    except ValueError as erro:
        raise HTTPException(status_code=400, detail=str(erro))

    nova_diluicao = Dilution(
        image_id=dados.image_id,
        metodo="automatico",
        area_cima=area_cima,
        area_baixo=area_baixo,
        taxa=taxa
    )

    session.add(nova_diluicao)
    session.commit()
    session.refresh(nova_diluicao)

    return DilutionResponse.model_validate(nova_diluicao)



def salvar_imagens_processadas():
    return



def listar_analises():
    return



def carregar_imagem_processada():
    return



def deletar_analise():
    return