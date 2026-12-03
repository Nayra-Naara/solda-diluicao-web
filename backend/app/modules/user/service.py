from sqlmodel import Session, select
from fastapi import HTTPException
from pwdlib import PasswordHash
from sqlalchemy.exc import IntegrityError
from email_validator import validate_email, EmailNotValidError

from app.modules.user.models import User
from app.modules.user.schemas import Cadastro, Login
from app.services.authentication import gerar_token


password_hash = PasswordHash.recommended()


def cadastrar_usuario(session: Session, cadastro: Cadastro):

    email = validar_email(cadastro.email)

    # Verificar se o usuário já existe
    consulta = select(User).where(User.user == cadastro.user)

    usuario = session.exec(consulta).first()

    if usuario is not None:
        raise HTTPException(
            status_code=409,
            detail="Usuário já cadastrado"
        )

    # Verificar se o e-mail já existe
    consulta = select(User).where(User.email == email)

    usuario = session.exec(consulta).first()

    if usuario is not None:
        raise HTTPException(
            status_code=409,
            detail="E-mail já cadastrado"
        )

    # Criar novo usuário
    novo_usuario = User(
        nome=cadastro.nome,
        user=cadastro.user,
        email=email,
        senha_hash=password_hash.hash(cadastro.senha)
    )

    session.add(novo_usuario)

    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Usuário ou e-mail já cadastrado"
        )

    return {"message": "Usuário cadastrado com sucesso!"}


def login_usuario(session: Session, login: Login):

    consulta = select(User).where(User.user == login.user)

    usuario = session.exec(consulta).first()

    if not usuario or not password_hash.verify(login.senha, usuario.senha_hash):
        raise HTTPException(
            status_code=401,
            detail="Credenciais inválidas."
        )

    return {
        "message": "Login realizado com sucesso!",
        "token": gerar_token(usuario.id)
    }



def validar_email(email: str):

    try:
        resultado = validate_email(
            email,
            check_deliverability=True
        )

        return resultado.normalized.lower()

    except EmailNotValidError:
        raise HTTPException(
            status_code=400,
            detail="E-mail inválido ou domínio inexistente."
        )