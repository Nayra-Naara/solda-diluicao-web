from typing import Annotated
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
import jwt
import os


load_dotenv()
secret_key = os.getenv("SECRET_KEY")


security = HTTPBearer()


if not secret_key:
    raise RuntimeError("Chave secreta não configurada.")


def gerar_token(usuario_id: int):

    dados = {
        "sub": str(usuario_id),
        "exp": datetime.now(timezone.utc) + timedelta(hours=8)
    }

    return jwt.encode(dados, secret_key, algorithm="HS256")


def verificar_token(
        credenciais: HTTPAuthorizationCredentials = Depends(security)
) -> int:

    try:
        resultado = jwt.decode(
            credenciais.credentials,
            secret_key, 
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]}
        )

        return int(resultado["sub"])
    

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")

    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

UserDep = Annotated[int, Depends(verificar_token)]