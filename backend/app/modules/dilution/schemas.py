from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


class DilutionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    image_id: int 
    metodo: str
    area_cima: float
    area_baixo: float
    taxa: float
    data_analise: datetime


class ManualRequest(BaseModel):
    image_id: int = Field(gt=0)
    area_cima: float = Field(ge=0)
    area_baixo: float = Field(ge=0)


class SemiAutomaticRequest(BaseModel):
    image_id: int = Field(gt=0)
    x: int = Field(ge=0)
    y: int = Field(ge=0)


class AutomaticRequest(BaseModel):
    image_id: int = Field(gt=0)