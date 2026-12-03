const API_URL = "http://127.0.0.1:8000";

export async function requisicao(endpoint, opcoes = {}) {
    const resposta = await fetch(`${API_URL}${endpoint}`, opcoes);

    const texto = await resposta.text();

    const dados = texto ? JSON.parse(texto) : {};

    if (!resposta.ok) {
        const mensagem = typeof dados.detail === "string"
            ? dados.detail
            : `Erro na requisição: ${resposta.status}`;

        throw new Error(mensagem);
    }

    return dados;
}