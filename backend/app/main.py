from fastapi import FastAPI
from contextlib import asynccontextmanager

from app.database import criar_banco
from app.modules.user import routes as user_routes
from app.modules.image import routes as image_routes
from app.modules.dilution.routes import router as dilution_router

from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    criar_banco()
    yield


app = FastAPI(
    lifespan=lifespan,
    title="Sistema de Análise de Diluição em Soldas",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(user_routes.router)
app.include_router(image_routes.router)
app.include_router(dilution_router)