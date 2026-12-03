from pydantic import BaseModel, ConfigDict
from datetime import datetime


class ImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome_original: str
    nome_exibicao: str
    data_upload: datetime