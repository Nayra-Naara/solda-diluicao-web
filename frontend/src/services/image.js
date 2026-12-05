import { requisicao } from "./api";

const API_URL = "http://127.0.0.1:8000";

export async function listarImagens(token) {
    return requisicao("/listar-imagens", {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

export async function carregarImagem(imageId, token) {
    const resposta = await fetch(
        `${API_URL}/carregar-imagem/${imageId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!resposta.ok) {
        throw new Error("Não foi possível carregar a imagem.");
    }

    const blob = await resposta.blob();

    return URL.createObjectURL(blob);
}



// Salvar imagem
export async function salvarImagem(
    imagem,
    nomeExibicao,
    token
) {
    const formulario = new FormData();

    formulario.append("imagem", imagem);
    formulario.append("nome_exibicao", nomeExibicao);

    return requisicao("/salvar-imagem", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: formulario
    });
}



// Renomear imagem
export async function renomearImagem(
    imageId,
    nomeExibicao,
    token
) {
    return requisicao(`/renomear-imagem/${imageId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            nome_exibicao: nomeExibicao
        })
    });
}



// Deletar imagem
export async function deletarImagem(imageId, token) {
    return requisicao(`/deletar-imagem/${imageId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}