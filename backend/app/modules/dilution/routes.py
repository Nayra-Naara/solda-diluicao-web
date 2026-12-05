from fastapi import APIRouter, UploadFile, File, Form, Response

from app.database import SessionDep
from app.services.authentication import UserDep

from app.modules.dilution.schemas import (
    ManualRequest,
    SemiAutomaticRequest,
    SemiAutomaticResponse,
    AutomaticRequest,
    DilutionResponse
)

from app.modules.dilution.service import (
    calculo_manual,
    calculo_semiautomatico,
    calculo_automatico,
    listar_analises,
    carregar_imagem_processada,
    deletar_analise
)


router = APIRouter(
    prefix="/dilution",
    tags=["Diluição"]
)


# Cálculo manual
@router.post("/manual", response_model=DilutionResponse, status_code=201)
def rota_calculo_manual(
    session: SessionDep,
    user_id: UserDep,
    image_id: int = Form(..., gt=0),
    area_cima: float = Form(..., ge=0),
    area_baixo: float = Form(..., ge=0),
    imagem_desenhada: UploadFile = File(...),
    imagem_areas: UploadFile = File(...)
):

    dados = ManualRequest(
        image_id=image_id,
        area_cima=area_cima,
        area_baixo=area_baixo
    )

    return calculo_manual(
        session=session,
        dados=dados,
        imagem_desenhada=imagem_desenhada,
        imagem_areas=imagem_areas,
        user_id=user_id,
        atualizar=False
    )


# Cálculo semiautomático
@router.post(
    "/semiautomatico",
    response_model=SemiAutomaticResponse | DilutionResponse,
    status_code=200,
    responses={
        201: {
            "model": DilutionResponse,
            "description": "Análise criada com sucesso."
        }
    }
)
def rota_calculo_semiautomatico(
    session: SessionDep,
    user_id: UserDep,
    dados: SemiAutomaticRequest,
    response: Response
):

    resultado = calculo_semiautomatico(
        session,
        dados,
        user_id
    )

    if dados.confirmar:
        response.status_code = 201

    return resultado


# Cálculo automático
@router.post("/automatico", response_model=DilutionResponse, status_code=201)
def rota_calculo_automatico(
    session: SessionDep,
    user_id: UserDep,
    dados: AutomaticRequest
):

    return calculo_automatico(session, dados, user_id)


# Listar análises
@router.get("/analises/{image_id}", response_model=list[DilutionResponse], status_code=200)
def rota_listar_analises(
    session: SessionDep,
    user_id: UserDep,
    image_id: int
):

    return listar_analises(session, image_id, user_id)


# Carregar imagem processada
@router.get("/imagem-processada/{image_id}/{metodo}/{nome_arquivo}", status_code=200)
def rota_carregar_imagem_processada(
    session: SessionDep,
    user_id: UserDep,
    image_id: int,
    metodo: str,
    nome_arquivo: str
):

    return carregar_imagem_processada(
        session,
        image_id,
        metodo,
        nome_arquivo,
        user_id
    )


# Deletar análise
@router.delete("/analise/{analise_id}", status_code=200)
def rota_deletar_analise(
    session: SessionDep,
    user_id: UserDep,
    analise_id: int
):

    return deletar_analise(session, analise_id, user_id)


# Atualizar análise manual
@router.put("/manual", response_model=DilutionResponse, status_code=200)
def rota_atualizar_manual(
    session: SessionDep,
    user_id: UserDep,
    image_id: int = Form(..., gt=0),
    area_cima: float = Form(..., ge=0),
    area_baixo: float = Form(..., ge=0),
    imagem_desenhada: UploadFile = File(...),
    imagem_areas: UploadFile = File(...)
):

    dados = ManualRequest(
        image_id=image_id,
        area_cima=area_cima,
        area_baixo=area_baixo
    )

    return calculo_manual(
        session=session,
        dados=dados,
        imagem_desenhada=imagem_desenhada,
        imagem_areas=imagem_areas,
        user_id=user_id,
        atualizar=True
    )


# Atualizar análise semiautomática
@router.put(
    "/semiautomatico",
    response_model=SemiAutomaticResponse | DilutionResponse,
    status_code=200
)
def rota_atualizar_semiautomatico(
    session: SessionDep,
    user_id: UserDep,
    dados: SemiAutomaticRequest
):

    return calculo_semiautomatico(
        session,
        dados,
        user_id,
        atualizar=True
    )


# Atualizar análise automática
@router.put("/automatico", response_model=DilutionResponse, status_code=200)
def rota_atualizar_automatico(
    session: SessionDep,
    user_id: UserDep,
    dados: AutomaticRequest
):

    return calculo_automatico(
        session,
        dados,
        user_id,
        atualizar=True
    )