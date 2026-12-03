from pydantic import BaseModel, Field, EmailStr


class Cadastro(BaseModel):
    nome: str = Field(
        min_length=2,
        max_length=100,
        examples=["Maria Silva"]
    )

    user: str = Field(
        min_length=2,
        max_length=25,
        pattern=r"^[a-zA-Z][a-zA-Z0-9_]*$",
        examples=["usuario"]
    )

    email: EmailStr = Field(
        examples=["usuario@gmail.com"]
    )

    senha: str = Field(
        min_length=4,
        max_length=28,
        pattern=r"^\S+$",
        examples=["senha123"]
    )


class Login(BaseModel):
    user: str
    senha: str