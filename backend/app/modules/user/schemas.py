from pydantic import BaseModel, Field


class Cadastro (BaseModel):
    user: str = Field(
        min_length=2, 
        max_length=25, 
        pattern=r"^[a-zA-Z][a-zA-Z0-9_]*$",
        examples=["usuario"]
    )
    
    senha: str = Field(
        min_length=4,
        max_length=28,
        pattern=r"^\S+$",
        examples=["senha123"]
    )


class Login (BaseModel):
    user: str
    senha: str