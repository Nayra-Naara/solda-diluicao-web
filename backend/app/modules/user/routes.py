from fastapi import APIRouter

from app.database import SessionDep
from app.modules.user.schemas import Cadastro, Login
from app.modules.user.service import cadastrar_usuario, login_usuario


router = APIRouter(
    tags=["Usuários"]
)


# Cadastro
@router.post("/cadastro", status_code=201)
def rota_cadastro(session: SessionDep, cadastro: Cadastro):

    return cadastrar_usuario(session, cadastro)


# Login
@router.post("/login")
def rota_login(session: SessionDep, login: Login):

    return login_usuario(session, login)