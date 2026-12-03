from sqlmodel import Session, select
from fastapi import UploadFile, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path
from uuid import uuid4
import cv2
import numpy as np

from app.modules.image.models import Image
from app.modules.image.schemas import ImageResponse
from app.modules.image.constants import (
    PASTA_IMAGENS,
    EXTENSOES_PERMITIDAS,
    TAMANHO_MAXIMO
)


def salvar_imagem(
        session: Session,
        imagem: UploadFile, 
        nome_exibicao: str, 
        user_id: int
        ) -> ImageResponse:
    
    consulta = select(Image).where(
        Image.user_id == user_id, 
        Image.nome_exibicao == nome_exibicao    
        )
    
    imagem_existente = session.exec(consulta).first()

    if imagem_existente is not None:
        raise HTTPException(status_code=409, detail="Escolha outro nome, esse já existe.")

    nome_original = imagem.filename

    if not nome_original:
        raise HTTPException(status_code=400, detail="Arquivo sem nome.")

    extensao = Path(nome_original).suffix.lower()

    if extensao not in EXTENSOES_PERMITIDAS:
        raise HTTPException(status_code=415, detail="Formato não permitido.")

    conteudo = imagem.file.read(TAMANHO_MAXIMO + 1)

    if not conteudo:
        raise HTTPException(status_code=400, detail="O arquivo está vazio.")
    
    if len(conteudo) > TAMANHO_MAXIMO:
        raise HTTPException(status_code=413, detail="A imagem excede o tamanho máximo permitido.")

    array = np.frombuffer(conteudo, dtype=np.uint8)

    try:
        imagem_decodificada = cv2.imdecode(array, cv2.IMREAD_UNCHANGED)

    except cv2.error:
        raise HTTPException(status_code=415, detail="Não foi possível decodificar a imagem.")

    if imagem_decodificada is None:
        raise HTTPException(status_code=415, detail="O arquivo não é uma imagem válida.")  

    pasta_imagem = Path(f"storage/images/{user_id}")
    nome_arquivo = f"{uuid4()}{extensao}"
    caminho_imagem = pasta_imagem / nome_arquivo

    try:
        pasta_imagem.mkdir(parents=True, exist_ok=True)
        caminho_imagem.write_bytes(conteudo)

        nova_imagem = Image(
            user_id=user_id,
            nome_exibicao=nome_exibicao,
            nome_original=nome_original,
            nome_arquivo=nome_arquivo
        )

        session.add(nova_imagem)
        session.commit()

    except Exception:
        session.rollback()
        caminho_imagem.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail="Erro interno no servidor.")

    session.refresh(nova_imagem)
        
    return ImageResponse.model_validate(nova_imagem)



def deletar_imagem(
        session: Session,
        image_id: int, 
        user_id: int
        ):

    consulta = select(Image).where(Image.id == image_id, Image.user_id == user_id)

    imagem = session.exec(consulta).first()

    if imagem is None:
        raise HTTPException(status_code=404, detail="Imagem não encontrada.")

    caminho = PASTA_IMAGENS / str(user_id) / imagem.nome_arquivo
    caminho_temporario = caminho.with_suffix(caminho.suffix + ".tmp")

    renomeado = False 

    try:
        if caminho.exists():
            caminho.rename(caminho_temporario)
            renomeado = True

        session.delete(imagem)
        session.commit()
    
    except Exception:
        session.rollback()

        if renomeado:
            caminho_temporario.rename(caminho)

        raise HTTPException(status_code=500, detail="Erro ao excluir a imagem.")

    if renomeado:
        caminho_temporario.unlink(missing_ok=True)
    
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