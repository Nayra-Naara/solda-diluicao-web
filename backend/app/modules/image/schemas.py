from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


class ImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome_original: str
    nome_exibicao: str
    data_upload: datetime


class RenameRequest(BaseModel):
    nome_exibicao: str = Field(min_length=1)