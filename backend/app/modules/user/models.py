from sqlmodel import SQLModel, Field


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    nome: str
    user: str = Field(unique=True)
    email: str = Field(unique=True)
    senha_hash: str