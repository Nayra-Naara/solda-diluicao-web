from fastapi import FastAPI
from contextlib import asynccontextmanager

from app.database import criar_banco
from app.modules.user import routes as user_routes
from app.modules.image import routes as image_routes
from app.modules.dilution import routes as dilution_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    criar_banco()
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Sistema de Análise de Diluição em Soldas",
    version="1.0.0"
)


app.include_router(user_routes.router)
app.include_router(image_routes.router)