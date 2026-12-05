import { useState, useEffect } from "react";

import SelecionarImagem from "../components/calculo/SelecionarImagem";

import {
    listarAnalises,
    calcularAutomatico,
    carregarImagemProcessada
} from "../services/dilution";

import "./Automatico.css";

export default function Automatico({
    token,
    onCalculoConcluido
}) {

    // Imagem selecionada
    const [imagem, setImagem] = useState(null);
    const [abrirGaleria, setAbrirGaleria] = useState(false);

    // Processamento
    const [processando, setProcessando] = useState(false);
    const [mensagem, setMensagem] = useState("");

    // Erros
    const [erro, setErro] = useState("");

    // Liberar a URL temporária da imagem
    useEffect(() => {
        return () => {
            if (imagem?.url) {
                URL.revokeObjectURL(imagem.url);
            }
        };
    }, [imagem?.url]);

    // Selecionar uma imagem
    function selecionarImagem(novaImagem) {

        setImagem(novaImagem);
        setAbrirGaleria(false);
        setErro("");
    }

    // Executar cálculo automático
    async function processar() {

        if (!imagem) {
            setErro("Selecione uma imagem.");
            return;
        }

        setProcessando(true);
        setMensagem("Processando imagem...");
        setErro("");

        const urlsTemporarias = [];
        let analiseSalva = false;

        try {

            // Verificar se já existe uma análise automática
            const analises = await listarAnalises(
                imagem.id,
                token
            );

            const existeAnalise = analises.some(
                analise => analise.metodo === "automatico"
            );

            // Dados enviados ao backend
            const dados = {
                image_id: imagem.id
            };

            // Executar cálculo automático
            const resultado = await calcularAutomatico(
                dados,
                token,
                existeAnalise
            );

            analiseSalva = true;

            setMensagem("Carregando imagens processadas...");

            // Imagens geradas pelo método automático
            const nomesArquivos = [
                "01_crop.png",
                "02_semente.png",
                "03_segmentacao.png",
                "04_linha.png",
                "05_areas.png"
            ];

            const imagens = {};

            // Recuperar as imagens processadas
            for (const nomeArquivo of nomesArquivos) {

                const url = await carregarImagemProcessada(
                    imagem.id,
                    "automatico",
                    nomeArquivo,
                    token
                );

                urlsTemporarias.push(url);

                // Converter a URL temporária para Base64
                const resposta = await fetch(url);
                const blob = await resposta.blob();

                imagens[nomeArquivo] = await new Promise(
                    (resolve, reject) => {

                        const leitor = new FileReader();

                        leitor.onload = () => resolve(
                            leitor.result
                        );

                        leitor.onerror = () => reject(
                            new Error(
                                "Erro ao carregar imagem processada."
                            )
                        );

                        leitor.readAsDataURL(blob);
                    }
                );
            }

            // Unir resultados e imagens processadas
            const resultadoCompleto = {
                ...resultado,
                imagens: imagens
            };

            // Encaminhar para a página de análise concluída
            onCalculoConcluido(
                resultadoCompleto,
                {
                    id: imagem.id,
                    nome_exibicao: imagem.nome_exibicao
                }
            );

        } catch (error) {

            setErro(
                analiseSalva
                    ? `A análise foi salva, mas ocorreu um erro na apresentação dos resultados: ${error.message}`
                    : error.message
            );

        } finally {

            urlsTemporarias.forEach(
                url => URL.revokeObjectURL(url)
            );

            setProcessando(false);
            setMensagem("");
        }
    }

    return (
        <main className="automatico-page">

            <div className="automatico-cabecalho">

                <h1>Cálculo automático</h1>

                <p>
                    Selecione uma imagem para realizar
                    automaticamente o cálculo da taxa de diluição.
                </p>

            </div>

            <div className="automatico-selecao">

                <button
                    onClick={() => setAbrirGaleria(true)}
                    disabled={processando}
                >
                    {imagem
                        ? "Alterar imagem"
                        : "Selecionar imagem"
                    }
                </button>

                {imagem && (
                    <span>{imagem.nome_exibicao}</span>
                )}

            </div>

            <section className="automatico-visualizacao">

                {imagem ? (
                    <img
                        src={imagem.url}
                        alt={imagem.nome_exibicao}
                        draggable={false}
                    />
                ) : (
                    <div className="automatico-vazio">
                        <p>Nenhuma imagem selecionada.</p>
                    </div>
                )}

            </section>

            {erro && (
                <p className="automatico-erro">
                    {erro}
                </p>
            )}

            <div className="automatico-acoes">

                <button
                    onClick={processar}
                    disabled={!imagem || processando}
                >
                    {processando
                        ? mensagem
                        : "Processar imagem"
                    }
                </button>

            </div>

            {abrirGaleria && (
                <SelecionarImagem
                    token={token}
                    onSelecionar={selecionarImagem}
                    onFechar={() => setAbrirGaleria(false)}
                />
            )}

        </main>
    );
}