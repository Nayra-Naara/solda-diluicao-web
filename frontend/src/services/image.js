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