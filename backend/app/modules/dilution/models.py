from sqlmodel import SQLModel, Field
from datetime import datetime, timezone


class Dilution(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    image_id: int = Field(foreign_key="image.id")
    metodo: str
    area_cima: float
    area_baixo: float
    taxa: float
    data_analise: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))