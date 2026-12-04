from sqlmodel import Session, select
from fastapi import UploadFile, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path
from uuid import uuid4
import cv2
import numpy as np

from app.modules.dilution.algorithms.preprocessing import resize
from app.modules.image.models import Image
from app.modules.image.schemas import ImageResponse
from app.modules.image.constants import (
    PASTA_IMAGENS,
    EXTENSOES_PERMITIDAS,
    TAMANHO_MAXIMO
)

from app.modules.dilution.models import Dilution
from app.modules.dilution.constants import PASTA_PROCESSADAS
from uuid import uuid4

import shutil


def salvar_imagem(
    session: Session,
    imagem: UploadFile,
    nome_exibicao: str,
    user_id: int
) -> ImageResponse:

    # Verificação do nome de exibição
    consulta = select(Image).where(
        Image.user_id == user_id,
        Image.nome_exibicao == nome_exibicao
    )

    imagem_existente = session.exec(consulta).first()

    if imagem_existente is not None:
        raise HTTPException(
            status_code=409,
            detail="Escolha outro nome, esse já existe."
        )

    # Verificação do nome original
    nome_original = imagem.filename

    if not nome_original:
        raise HTTPException(
            status_code=400,
            detail="Arquivo sem nome."
        )

    # Verificação da extensão
    extensao = Path(nome_original).suffix.lower()

    if extensao not in EXTENSOES_PERMITIDAS:
        raise HTTPException(
            status_code=415,
            detail="Formato não permitido."
        )

    # Leitura do conteúdo
    conteudo = imagem.file.read(TAMANHO_MAXIMO + 1)

    if not conteudo:
        raise HTTPException(
            status_code=400,
            detail="O arquivo está vazio."
        )

    if len(conteudo) > TAMANHO_MAXIMO:
        raise HTTPException(
            status_code=413,
            detail="A imagem excede o tamanho máximo permitido."
        )

    # Decodificação da imagem
    array = np.frombuffer(conteudo, dtype=np.uint8)

    try:
        imagem_decodificada = cv2.imdecode(
            array,
            cv2.IMREAD_UNCHANGED
        )

    except cv2.error:
        raise HTTPException(
            status_code=415,
            detail="Não foi possível decodificar a imagem."
        )

    if imagem_decodificada is None:
        raise HTTPException(
            status_code=415,
            detail="O arquivo não é uma imagem válida."
        )

    # Redimensionamento da imagem
    try:
        imagem_redimensionada = resize(imagem_decodificada)

    except cv2.error as erro:
        raise HTTPException(
            status_code=400,
            detail="Não foi possível redimensionar a imagem."
        ) from erro

    # Definição do caminho de armazenamento
    pasta_imagem = PASTA_IMAGENS / str(user_id)

    nome_arquivo = f"{uuid4()}{extensao}"

    caminho_imagem = pasta_imagem / nome_arquivo

    try:

        # Criação da pasta do usuário
        pasta_imagem.mkdir(parents=True, exist_ok=True)

        # Armazenamento da imagem redimensionada
        sucesso = cv2.imwrite(
            str(caminho_imagem),
            imagem_redimensionada
        )

        if not sucesso:
            raise HTTPException(
                status_code=500,
                detail="Não foi possível salvar a imagem."
            )

        # Criação do registro no banco de dados
        nova_imagem = Image(
            user_id=user_id,
            nome_exibicao=nome_exibicao,
            nome_original=nome_original,
            nome_arquivo=nome_arquivo
        )

        session.add(nova_imagem)
        session.commit()

    except Exception as erro:

        session.rollback()

        caminho_imagem.unlink(missing_ok=True)

        if isinstance(erro, HTTPException):
            raise

        raise HTTPException(
            status_code=500,
            detail="Erro interno no servidor."
        ) from erro

    session.refresh(nova_imagem)

    return ImageResponse.model_validate(nova_imagem)



def deletar_imagem(
    session: Session,
    image_id: int,
    user_id: int
):

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Busca das análises associadas
    consulta = select(Dilution).where(
        Dilution.image_id == image_id
    )

    analises = session.exec(consulta).all()

    # Caminho da imagem armazenada
    caminho = (
        PASTA_IMAGENS
        / str(user_id)
        / imagem.nome_arquivo
    )

    caminho_temporario = caminho.with_name(
        f"{caminho.name}_{uuid4().hex}.tmp"
    )

    # Caminho das imagens processadas
    pasta_processadas = (
        PASTA_PROCESSADAS
        / str(user_id)
        / str(image_id)
    )

    pasta_temporaria = pasta_processadas.with_name(
        f"{pasta_processadas.name}_{uuid4().hex}.tmp"
    )

    imagem_renomeada = False
    pasta_renomeada = False

    try:

        # Preservação temporária da imagem
        if caminho.exists():
            caminho.rename(caminho_temporario)
            imagem_renomeada = True

        # Preservação temporária das imagens processadas
        if pasta_processadas.exists():
            pasta_processadas.rename(pasta_temporaria)
            pasta_renomeada = True

        # Exclusão das análises associadas
        for analise in analises:
            session.delete(analise)

        session.flush()

        # Exclusão do registro da imagem
        session.delete(imagem)

        session.commit()

    except Exception as erro:

        session.rollback()

        # Recuperação da imagem
        if imagem_renomeada:
            caminho_temporario.rename(caminho)

        # Recuperação das imagens processadas
        if pasta_renomeada:
            pasta_temporaria.rename(pasta_processadas)

        raise HTTPException(
            status_code=500,
            detail="Erro ao excluir a imagem."
        ) from erro

    # Exclusão definitiva da imagem
    if imagem_renomeada:
        caminho_temporario.unlink(missing_ok=True)

    # Exclusão definitiva das imagens processadas
    if pasta_renomeada:
        shutil.rmtree(pasta_temporaria)

    return {"message": "Imagem excluída com sucesso!"}


def listar_imagens(
        session: Session,
        user_id: int
        ):

    consulta = select(Image).where(Image.user_id == user_id)

    imagens = session.exec(consulta).all()

    return imagens



def carregar_imagem(
        session: Session,
        image_id: int,
        user_id: int
        ):

    consulta = select(Image).where(Image.user_id == user_id, Image.id == image_id)

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(status_code=404, detail="Imagem não encontrada.")

    caminho = PASTA_IMAGENS / str(user_id) / imagem.nome_arquivo

    if not caminho.is_file():
        raise HTTPException(status_code=404, detail="Arquivo não encontrado.")

    return FileResponse(caminho)


def renomear_imagem(
    session: Session,
    image_id: int,
    nome_exibicao: str,
    user_id: int
) -> ImageResponse:

    # Verificação da imagem
    consulta = select(Image).where(
        Image.id == image_id,
        Image.user_id == user_id
    )

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(
            status_code=404,
            detail="Imagem não encontrada."
        )

    # Remoção de espaços desnecessários
    nome_exibicao = nome_exibicao.strip()

    if not nome_exibicao:
        raise HTTPException(
            status_code=400,
            detail="O nome da imagem não pode ser vazio."
        )

    # Verificação de nome duplicado
    consulta = select(Image).where(
        Image.user_id == user_id,
        Image.nome_exibicao == nome_exibicao,
        Image.id != image_id
    )

    imagem_existente = session.exec(consulta).first()

    if imagem_existente is not None:
        raise HTTPException(
            status_code=409,
            detail="Já existe uma imagem com esse nome."
        )

    # Atualização do nome
    imagem.nome_exibicao = nome_exibicao

    try:
        session.add(imagem)
        session.commit()

    except Exception as erro:
        session.rollback()

        raise HTTPException(
            status_code=500,
            detail="Erro ao renomear a imagem."
        ) from erro

    session.refresh(imagem)

    return ImageResponse.model_validate(imagem)