import { requisicao } from "./api";

const API_URL = "http://127.0.0.1:8000";

// Listar análises de uma imagem
export async function listarAnalises(imageId, token) {
    return requisicao(`/dilution/analises/${imageId}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

// Processar ou confirmar cálculo semiautomático
export async function calcularSemiautomatico(
    dados,
    token,
    atualizar = false
) {
    return requisicao("/dilution/semiautomatico", {
        method: atualizar ? "PUT" : "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dados)
    });
}

// Cálculo automático
export async function calcularAutomatico(
    dados,
    token,
    atualizar = false
) {
    return requisicao("/dilution/automatico", {
        method: atualizar ? "PUT" : "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dados)
    });
}

// Carregar imagem processada
export async function carregarImagemProcessada(
    imageId,
    metodo,
    nomeArquivo,
    token
) {
    const resposta = await fetch(
        `${API_URL}/dilution/imagem-processada/${imageId}/${encodeURIComponent(metodo)}/${encodeURIComponent(nomeArquivo)}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!resposta.ok) {
        throw new Error(
            "Não foi possível carregar a imagem processada."
        );
    }

    const blob = await resposta.blob();

    return URL.createObjectURL(blob);
}

// Deletar análise
export async function deletarAnalise(analiseId, token) {
    return requisicao(`/dilution/analise/${analiseId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}



// Cálculo manual
export async function calcularManual(
    dados,
    token,
    atualizar = false
) {

    const formulario = new FormData();

    formulario.append(
        "image_id",
        dados.image_id
    );

    formulario.append(
        "area_cima",
        dados.area_cima
    );

    formulario.append(
        "area_baixo",
        dados.area_baixo
    );

    formulario.append(
        "imagem_desenhada",
        dados.imagem_desenhada,
        "01_desenho_manual.png"
    );

    formulario.append(
        "imagem_areas",
        dados.imagem_areas,
        "02_areas.png"
    );

    return requisicao("/dilution/manual", {
        method: atualizar ? "PUT" : "POST",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: formulario
    });
}