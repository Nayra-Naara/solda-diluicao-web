from sqlmodel import SQLModel, Field
from datetime import datetime, timezone


class Image(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    nome_original: str
    nome_arquivo: str = Field(unique=True)
    nome_exibicao: str
    data_upload: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
