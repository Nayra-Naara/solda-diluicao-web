from fastapi import APIRouter, UploadFile, File, Form

from app.database import SessionDep
from app.services.authentication import UserDep
from app.modules.image.schemas import ImageResponse
from app.modules.image.service import salvar_imagem, deletar_imagem, listar_imagens, carregar_imagem

from app.modules.image.schemas import RenameRequest
from app.modules.image.service import renomear_imagem


router = APIRouter(
    tags=["Imagens"]
)


# Salvar imagem
@router.post("/salvar-imagem", response_model=ImageResponse, status_code=201)
def rota_salvar_imagem(
    session: SessionDep,
    user_id: UserDep,
    imagem: UploadFile = File(...),
    nome_exibicao: str = Form(...)
):

    return salvar_imagem(session, imagem, nome_exibicao, user_id)


# Deletar imagem
@router.delete("/deletar-imagem/{id}", status_code=200)
def rota_deletar_imagem(
    session: SessionDep,
    user_id: UserDep,
    id: int
):
    
    return deletar_imagem(session, id, user_id)


# Listar imagens
@router.get("/listar-imagens", response_model=list[ImageResponse], status_code=200)
def rota_listar_imagens(
    session: SessionDep,
    user_id: UserDep
):

    return listar_imagens(session, user_id)


# Carregar imagem
@router.get("/carregar-imagem/{image_id}", status_code=200)
def rota_carregar_imagem(
    session: SessionDep,
    user_id: UserDep,
    image_id: int
):

    return carregar_imagem(session, image_id, user_id)


# Renomear imagem
@router.patch(
    "/renomear-imagem/{image_id}",
    response_model=ImageResponse,
    status_code=200
)
def rota_renomear_imagem(
    session: SessionDep,
    user_id: UserDep,
    image_id: int,
    dados: RenameRequest
):

    return renomear_imagem(
        session,
        image_id,
        dados.nome_exibicao,
        user_id
    )