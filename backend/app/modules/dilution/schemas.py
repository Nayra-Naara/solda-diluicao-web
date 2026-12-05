from pydantic import BaseModel, ConfigDict, Field, model_validator
from datetime import datetime
from typing import Literal
from uuid import UUID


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


class PontoSegmentacao(BaseModel):
    x: int = Field(ge=0)
    y: int = Field(ge=0)
    label: Literal[0, 1]


class SemiAutomaticRequest(BaseModel):
    image_id: int = Field(gt=0)
    pontos: list[PontoSegmentacao] | None = None
    processamento_id: UUID | None = None
    confirmar: bool = False

    @model_validator(mode="after")
    def validar_requisicao(self):

        if self.confirmar:

            if self.processamento_id is None:
                raise ValueError(
                    "Informe o identificador do processamento."
                )

            if self.pontos is not None:
                raise ValueError(
                    "Não envie pontos durante a confirmação."
                )

        else:

            if not self.pontos:
                raise ValueError(
                    "Selecione pelo menos um ponto."
                )

            if not any(ponto.label == 1 for ponto in self.pontos):
                raise ValueError(
                    "Selecione pelo menos um ponto positivo."
                )

            if self.processamento_id is not None:
                raise ValueError(
                    "Não informe um identificador para um novo processamento."
                )

        return self


class SemiAutomaticResponse(BaseModel):
    processamento_id: UUID
    image_id: int
    area_cima: float
    area_baixo: float
    taxa: float
    imagens: dict[str, str]


class AutomaticRequest(BaseModel):
    image_id: int = Field(gt=0)