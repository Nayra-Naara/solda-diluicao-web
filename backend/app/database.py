from typing import Annotated
from fastapi import Depends
from sqlmodel import Session, SQLModel, create_engine

from app.modules.user.models import User
from app.modules.image.models import Image


engine = create_engine(
    "sqlite:///storage/database.db",
    connect_args={"check_same_thread": False}
)


def criar_banco():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]



