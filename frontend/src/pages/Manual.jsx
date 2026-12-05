import { useState, useEffect } from "react";

import SelecionarImagem from "../components/calculo/SelecionarImagem";
import EditorDesenho from "../components/calculo/EditorDesenho";
import FerramentasDesenho from "../components/calculo/FerramentasDesenho";

import { calcularAreas } from "../utils/calculoAreas";

import {
    listarAnalises,
    calcularManual
} from "../services/dilution";

import "./Manual.css";

export default function Manual({
    token,
    onCalculoConcluido
}) {

    // Imagem selecionada
    const [imagem, setImagem] = useState(null);
    const [abrirGaleria, setAbrirGaleria] = useState(false);

    // Ferramenta selecionada
    const [ferramenta, setFerramenta] = useState("lapis");

    // Estado do desenho
    const [desenho, setDesenho] = useState({
        contorno: [],
        contornoFechado: false,
        linha: []
    });

    // Histórico de edição
    const [historico, setHistorico] = useState([]);
    const [historicoRefazer, setHistoricoRefazer] = useState([]);

    // Processamento
    const [processando, setProcessando] = useState(false);
    const [mensagem, setMensagem] = useState("");

    // Mensagens de erro
    const [erro, setErro] = useState("");

    const podeCalcular = (
        imagem !== null &&
        desenho.contornoFechado &&
        desenho.contorno.length >= 3 &&
        desenho.linha.length === 2
    );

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

        setFerramenta("lapis");

        setDesenho({
            contorno: [],
            contornoFechado: false,
            linha: []
        });

        setHistorico([]);
        setHistoricoRefazer([]);

        setErro("");
    }

    // Registrar uma edição no histórico
    function editarDesenho(novoDesenho) {

        setHistorico(anterior => [
            ...anterior,
            desenho
        ]);

        setHistoricoRefazer([]);

        setDesenho(novoDesenho);

        setErro("");
    }

    // Alterar o contorno
    function alterarContorno(pontos, fechado) {

        editarDesenho({
            ...desenho,
            contorno: pontos,
            contornoFechado: fechado
        });
    }

    // Alterar a linha divisória
    function alterarLinha(pontos) {

        editarDesenho({
            ...desenho,
            linha: pontos
        });
    }

    // Finalizar o polígono
    function finalizarContorno() {

        if (
            desenho.contorno.length < 3 ||
            desenho.contornoFechado
        ) return;

        editarDesenho({
            ...desenho,
            contornoFechado: true
        });
    }

    // Desfazer a última edição
    function desfazer() {

        if (historico.length === 0) return;

        const estadoAnterior =
            historico[historico.length - 1];

        setHistoricoRefazer(anterior => [
            ...anterior,
            desenho
        ]);

        setHistorico(anterior =>
            anterior.slice(0, -1)
        );

        setDesenho(estadoAnterior);

        setErro("");
    }

    // Refazer a última edição desfeita
    function refazer() {

        if (historicoRefazer.length === 0) return;

        const proximoEstado =
            historicoRefazer[
                historicoRefazer.length - 1
            ];

        setHistorico(anterior => [
            ...anterior,
            desenho
        ]);

        setHistoricoRefazer(anterior =>
            anterior.slice(0, -1)
        );

        setDesenho(proximoEstado);

        setErro("");
    }

    // Limpar todo o desenho
    function limparDesenho() {

        if (
            desenho.contorno.length === 0 &&
            desenho.linha.length === 0
        ) return;

        editarDesenho({
            contorno: [],
            contornoFechado: false,
            linha: []
        });
    }

    // Executar o cálculo manual
    async function processar() {

        if (processando) return;

        if (!imagem) {

            setErro("Selecione uma imagem.");
            return;
        }

        if (!desenho.contornoFechado) {

            setErro("Finalize o contorno da solda.");
            return;
        }

        if (desenho.linha.length !== 2) {

            setErro("Desenhe a linha divisória.");
            return;
        }

        setProcessando(true);
        setMensagem("Calculando áreas...");
        setErro("");

        try {

            // Calcular as áreas e gerar a imagem desenhada
            const areas = await calcularAreas(
                imagem,
                desenho.contorno,
                desenho.linha
            );

            // Verificar se já existe uma análise manual
            const analises = await listarAnalises(
                imagem.id,
                token
            );

            const existeAnalise = analises.some(
                analise => analise.metodo === "manual"
            );

            setMensagem("Salvando análise...");

            // Preparar os dados para o backend
            const dados = {
                image_id: imagem.id,
                area_cima: areas.area_cima,
                area_baixo: areas.area_baixo,
                imagem_desenhada: areas.imagem_desenhada,
                imagem_areas: areas.imagem_areas
            };

            // Executar cálculo manual
            const resultado = await calcularManual(
                dados,
                token,
                existeAnalise
            );

            // Unir os resultados com a imagem desenhada
            const resultadoCompleto = {
                ...resultado,
                imagens: {
                    "01_desenho_manual.png": areas.imagem_base64,
                    "02_areas.png": areas.areas_base64
                }
            };

            // Navegar para a página de análise concluída
            onCalculoConcluido(
                resultadoCompleto,
                {
                    id: imagem.id,
                    nome_exibicao: imagem.nome_exibicao
                }
            );

        } catch (error) {

            setErro(error.message);

        } finally {

            setProcessando(false);
            setMensagem("");
        }
    }

    return (
        <main className="manual-page">

            <div className="manual-cabecalho">

                <h1>Cálculo manual</h1>

                <p>
                    Delimite o contorno da solda e desenhe
                    a linha divisória para calcular a taxa
                    de diluição.
                </p>

            </div>

            <div className="manual-selecao">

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

            <section className="manual-editor">

                {imagem && (

                    <FerramentasDesenho
                        ferramenta={ferramenta}
                        onAlterarFerramenta={setFerramenta}
                        onDesfazer={desfazer}
                        onRefazer={refazer}
                        onLimpar={limparDesenho}
                        onFinalizarContorno={finalizarContorno}
                        podeDesfazer={historico.length > 0}
                        podeRefazer={historicoRefazer.length > 0}
                        podeLimpar={
                            desenho.contorno.length > 0 ||
                            desenho.linha.length > 0
                        }
                        podeFinalizar={
                            desenho.contorno.length >= 3 &&
                            !desenho.contornoFechado
                        }
                        bloqueado={processando}
                    />

                )}

                <EditorDesenho
                    imagem={imagem}
                    ferramenta={ferramenta}
                    contorno={desenho.contorno}
                    contornoFechado={desenho.contornoFechado}
                    linha={desenho.linha}
                    onAlterarContorno={alterarContorno}
                    onAlterarLinha={alterarLinha}
                    bloqueado={processando}
                />

            </section>

            {erro && (
                <p className="manual-erro">
                    {erro}
                </p>
            )}

            <div className="manual-acoes">

                <button
                    onClick={processar}
                    disabled={!podeCalcular || processando}
                >
                    {processando
                        ? mensagem
                        : "Calcular taxa de diluição"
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