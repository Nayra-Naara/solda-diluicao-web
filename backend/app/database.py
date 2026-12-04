from typing import Annotated
from fastapi import Depends
from sqlmodel import Session, SQLModel, create_engine
from sqlalchemy import event

from app.modules.user.models import User
from app.modules.image.models import Image
from app.modules.dilution.models import Dilution


engine = create_engine(
    "sqlite:///storage/database.db",
    connect_args={"check_same_thread": False}
)


@event.listens_for(engine, "connect")
def habilitar_chaves_estrangeiras(conexao, registro):
    cursor = conexao.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.close()


def criar_banco():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]