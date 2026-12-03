import { requisicao } from "./api";

export async function cadastrarUsuario(dados) {
    return requisicao("/cadastro", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome: dados.nome,
            user: dados.usuario,
            email: dados.email,
            senha: dados.senha
        })
    });
}

export async function loginUsuario(usuario, senha) {
    return requisicao("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user: usuario,
            senha: senha
        })
    });
}