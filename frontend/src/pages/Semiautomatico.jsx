import { useState, useEffect } from "react";

import SelecionarImagem from "../components/calculo/SelecionarImagem";
import EditorPontos from "../components/calculo/EditorPontos";
import FerramentasPontos from "../components/calculo/FerramentasPontos";
import VisualizarMascara from "../components/calculo/VisualizarMascara";

import {
    listarAnalises,
    calcularSemiautomatico
} from "../services/dilution";

import "./Semiautomatico.css";

export default function Semiautomatico({
    token,
    onCalculoConcluido
}) {

    // Imagem selecionada
    const [imagem, setImagem] = useState(null);
    const [abrirGaleria, setAbrirGaleria] = useState(false);

    // Pontos de segmentação
    const [pontos, setPontos] = useState([]);
    const [tipoPonto, setTipoPonto] = useState(1);

    // Histórico de edição
    const [historico, setHistorico] = useState([]);
    const [historicoRefazer, setHistoricoRefazer] = useState([]);

    // Processamento
    const [processando, setProcessando] = useState(false);
    const [confirmando, setConfirmando] = useState(false);
    const [atualizar, setAtualizar] = useState(false);

    // Resultado temporário
    const [resultadoTemporario, setResultadoTemporario] = useState(null);
    const [abrirMascara, setAbrirMascara] = useState(false);

    // Mensagens
    const [erro, setErro] = useState("");

    const bloqueado = processando || confirmando;

    const possuiPontoPositivo = pontos.some(
        ponto => ponto.label === 1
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

        setPontos([]);
        setHistorico([]);
        setHistoricoRefazer([]);
        setTipoPonto(1);

        setResultadoTemporario(null);
        setAbrirMascara(false);
        setAtualizar(false);
        setErro("");
    }

    // Registrar uma edição dos pontos
    function editarPontos(novosPontos) {
        setHistorico(anterior => [...anterior, pontos]);
        setHistoricoRefazer([]);
        setPontos(novosPontos);

        setResultadoTemporario(null);
        setErro("");
    }

    // Adicionar ponto
    function adicionarPonto(ponto) {
        editarPontos([...pontos, ponto]);
    }

    // Desfazer edição
    function desfazer() {
        if (historico.length === 0) return;

        const estadoAnterior = historico[historico.length - 1];

        setHistoricoRefazer(anterior => [...anterior, pontos]);
        setHistorico(anterior => anterior.slice(0, -1));
        setPontos(estadoAnterior);

        setResultadoTemporario(null);
        setErro("");
    }

    // Refazer edição
    function refazer() {
        if (historicoRefazer.length === 0) return;

        const proximoEstado =
            historicoRefazer[historicoRefazer.length - 1];

        setHistorico(anterior => [...anterior, pontos]);
        setHistoricoRefazer(anterior => anterior.slice(0, -1));
        setPontos(proximoEstado);

        setResultadoTemporario(null);
        setErro("");
    }

    // Limpar todos os pontos
    function limparPontos() {
        if (pontos.length === 0) return;

        editarPontos([]);
    }

    // Executar processamento temporário
    async function processar() {

        if (!imagem) {
            setErro("Selecione uma imagem.");
            return;
        }

        if (!possuiPontoPositivo) {
            setErro("Selecione pelo menos um ponto positivo.");
            return;
        }

        setProcessando(true);
        setErro("");
        setResultadoTemporario(null);

        try {

            // Verificar se já existe uma análise
            const analises = await listarAnalises(
                imagem.id,
                token
            );

            const existeAnalise = analises.some(
                analise => analise.metodo === "semiautomatico"
            );

            setAtualizar(existeAnalise);

            const dados = {
                image_id: imagem.id,
                pontos: pontos,
                confirmar: false
            };

            const resultado = await calcularSemiautomatico(
                dados,
                token,
                existeAnalise
            );

            setResultadoTemporario(resultado);
            setAbrirMascara(true);

        } catch (error) {
            setErro(error.message);

        } finally {
            setProcessando(false);
        }
    }

    // Confirmar e salvar análise
    async function confirmarSegmentacao() {

        if (!resultadoTemporario) return;

        setConfirmando(true);
        setErro("");

        try {

            const dados = {
                image_id: imagem.id,
                processamento_id:
                    resultadoTemporario.processamento_id,
                confirmar: true
            };

            const resultado = await calcularSemiautomatico(
                dados,
                token,
                atualizar
            );

            // Unir os dados definitivos com as imagens processadas
            const resultadoCompleto = {
                ...resultado,
                imagens: resultadoTemporario.imagens
            };

            setAbrirMascara(false);
            setResultadoTemporario(null);

            // Encaminhar os dados para a nova página
            onCalculoConcluido(
                resultadoCompleto,
                {
                    id: imagem.id,
                    nome_exibicao: imagem.nome_exibicao
                }
            );

        } catch (error) {
            setErro(error.message);
            setAbrirMascara(false);

        } finally {
            setConfirmando(false);
        }
    }

    // Rejeitar segmentação
    function rejeitarSegmentacao() {
        setAbrirMascara(false);
        setResultadoTemporario(null);
    }

    return (
        <main className="semiautomatico-page">

            <div className="semiautomatico-cabecalho">
                <h1>Cálculo semiautomático</h1>

                <p>
                    Selecione uma imagem e indique as regiões
                    que devem pertencer à segmentação da solda.
                </p>
            </div>

            <div className="semiautomatico-selecao">

                <button
                    onClick={() => setAbrirGaleria(true)}
                    disabled={bloqueado}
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

            <section className="semiautomatico-editor">

                <EditorPontos
                    imagem={imagem}
                    pontos={pontos}
                    tipoPonto={tipoPonto}
                    onAdicionarPonto={adicionarPonto}
                    bloqueado={bloqueado}
                />

                {imagem && (
                    <FerramentasPontos
                        tipoPonto={tipoPonto}
                        onAlterarTipo={setTipoPonto}
                        onDesfazer={desfazer}
                        onRefazer={refazer}
                        onLimpar={limparPontos}
                        podeDesfazer={historico.length > 0}
                        podeRefazer={historicoRefazer.length > 0}
                        bloqueado={bloqueado}
                    />
                )}

            </section>

            {erro && (
                <p className="semiautomatico-erro">
                    {erro}
                </p>
            )}

            <div className="semiautomatico-acoes">

                <button
                    onClick={processar}
                    disabled={
                        !imagem ||
                        !possuiPontoPositivo ||
                        bloqueado
                    }
                >
                    {processando
                        ? "Processando imagem..."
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

            {abrirMascara && resultadoTemporario && (
                <VisualizarMascara
                    imagemMascara={
                        resultadoTemporario.imagens["03_segmentacao.png"]
                    }
                    onConfirmar={confirmarSegmentacao}
                    onRejeitar={rejeitarSegmentacao}
                    confirmando={confirmando}
                />
            )}

        </main>
    );
}