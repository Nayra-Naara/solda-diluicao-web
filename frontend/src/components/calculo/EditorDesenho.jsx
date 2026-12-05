import { useState, useRef, useEffect } from "react";
import "./EditorDesenho.css";

export default function EditorDesenho({
    imagem,
    ferramenta,
    contorno,
    contornoFechado,
    linha,
    onAlterarContorno,
    onAlterarLinha,
    bloqueado = false
}) {

    const canvasRef = useRef(null);
    const imagemRef = useRef(null);
    const desenhandoRef = useRef(false);
    const rascunhoRef = useRef([]);

    const [imagemCarregada, setImagemCarregada] = useState(false);
    const [rascunho, setRascunho] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [erro, setErro] = useState("");

    // Carregamento da imagem original
    useEffect(() => {

        let ativo = true;

        setImagemCarregada(false);
        setRascunho([]);
        setCursor(null);
        setErro("");

        desenhandoRef.current = false;
        rascunhoRef.current = [];

        if (!imagem?.url) return;

        const img = new Image();

        img.onload = () => {

            if (!ativo) return;

            imagemRef.current = img;

            const canvas = canvasRef.current;

            if (!canvas) return;

            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            setImagemCarregada(true);
        };

        img.onerror = () => {
            if (ativo) {
                setErro("Não foi possível carregar a imagem.");
            }
        };

        img.src = imagem.url;

        return () => {
            ativo = false;
        };

    }, [imagem?.url]);

    // Converter coordenadas da tela para coordenadas da imagem
    function obterCoordenadas(evento) {

        const canvas = canvasRef.current;
        const retangulo = canvas.getBoundingClientRect();

        const escalaX = canvas.width / retangulo.width;
        const escalaY = canvas.height / retangulo.height;

        const x = Math.max(
            0,
            Math.min(
                canvas.width - 1,
                Math.round(
                    (evento.clientX - retangulo.left) * escalaX
                )
            )
        );

        const y = Math.max(
            0,
            Math.min(
                canvas.height - 1,
                Math.round(
                    (evento.clientY - retangulo.top) * escalaY
                )
            )
        );

        return { x, y };
    }

    // Desenhar um caminho no Canvas
    function desenharCaminho(
        ctx,
        pontos,
        fechado = false,
        cor = "#16A34A"
    ) {

        if (pontos.length === 0) return;

        ctx.beginPath();

        ctx.moveTo(pontos[0].x, pontos[0].y);

        for (let i = 1; i < pontos.length; i++) {

            ctx.lineTo(
                pontos[i].x,
                pontos[i].y
            );
        }

        if (fechado) {

            ctx.closePath();

            ctx.fillStyle = "rgba(22, 163, 74, 0.15)";
            ctx.fill();
        }

        ctx.strokeStyle = cor;
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        ctx.stroke();
    }

    // Desenhar os vértices do polígono
    function desenharVertices(ctx, pontos) {

        for (const ponto of pontos) {

            ctx.beginPath();

            ctx.arc(
                ponto.x,
                ponto.y,
                3,
                0,
                2 * Math.PI
            );

            ctx.fillStyle = "#FFFFFF";
            ctx.fill();

            ctx.strokeStyle = "#16A34A";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    // Atualizar a visualização do Canvas
    useEffect(() => {

        if (!imagemCarregada || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        // Imagem original
        ctx.drawImage(imagemRef.current, 0, 0);

        // Contorno definitivo ou rascunho do lápis
        const usandoRascunho = rascunho.length > 0;

        const pontosExibidos = usandoRascunho
            ? rascunho
            : contorno;

        desenharCaminho(
            ctx,
            pontosExibidos,
            !usandoRascunho && contornoFechado
        );

        // Vértices e prévia do polígono
        if (
            ferramenta === "poligono" &&
            !contornoFechado
        ) {

            desenharVertices(ctx, contorno);

            if (contorno.length > 0 && cursor) {

                const ultimoPonto =
                    contorno[contorno.length - 1];

                ctx.setLineDash([5, 5]);

                desenharCaminho(
                    ctx,
                    [ultimoPonto, cursor]
                );

                ctx.setLineDash([]);
            }
        }

        // Linha divisória
        if (linha.length === 2) {

            desenharCaminho(
                ctx,
                linha,
                false,
                "#DC2626"
            );
        }

        // Primeiro ponto e prévia da linha
        if (linha.length === 1) {

            ctx.beginPath();

            ctx.arc(
                linha[0].x,
                linha[0].y,
                3,
                0,
                2 * Math.PI
            );

            ctx.fillStyle = "#DC2626";
            ctx.fill();

            if (ferramenta === "linha" && cursor) {

                ctx.setLineDash([5, 5]);

                desenharCaminho(
                    ctx,
                    [linha[0], cursor],
                    false,
                    "#DC2626"
                );

                ctx.setLineDash([]);
            }
        }

    }, [
        imagemCarregada,
        contorno,
        contornoFechado,
        linha,
        rascunho,
        cursor,
        ferramenta
    ]);

    // Início da interação
    function iniciarDesenho(evento) {

        if (
            bloqueado ||
            !imagemCarregada ||
            evento.button !== 0 ||
            !evento.isPrimary
        ) return;

        const ponto = obterCoordenadas(evento);

        setCursor(ponto);

        // Ferramenta lápis
        if (ferramenta === "lapis") {

            desenhandoRef.current = true;

            rascunhoRef.current = [ponto];

            setRascunho([ponto]);

            evento.currentTarget.setPointerCapture(
                evento.pointerId
            );

            return;
        }

        // Ferramenta polígono
        if (ferramenta === "poligono") {

            const novosPontos = contornoFechado
                ? [ponto]
                : [...contorno, ponto];

            onAlterarContorno(
                novosPontos,
                false
            );

            return;
        }

        // Ferramenta linha
        if (ferramenta === "linha") {

            if (linha.length === 0 || linha.length === 2) {

                onAlterarLinha([ponto]);

            } else {

                const primeiroPonto = linha[0];

                if (
                    primeiroPonto.x === ponto.x &&
                    primeiroPonto.y === ponto.y
                ) return;

                onAlterarLinha([
                    primeiroPonto,
                    ponto
                ]);
            }
        }
    }

    // Movimentação do cursor
    function movimentarCursor(evento) {

        if (
            bloqueado ||
            !imagemCarregada ||
            !evento.isPrimary
        ) return;

        const ponto = obterCoordenadas(evento);

        setCursor(ponto);

        if (
            ferramenta === "lapis" &&
            desenhandoRef.current
        ) {

            const ultimoPonto =
                rascunhoRef.current[
                    rascunhoRef.current.length - 1
                ];

            if (
                ultimoPonto.x === ponto.x &&
                ultimoPonto.y === ponto.y
            ) return;

            rascunhoRef.current.push(ponto);

            setRascunho([
                ...rascunhoRef.current
            ]);
        }
    }

    // Finalizar desenho com o lápis
    function finalizarDesenho(evento) {

        if (
            !evento.isPrimary ||
            !desenhandoRef.current
        ) return;

        desenhandoRef.current = false;

        const pontoFinal = obterCoordenadas(evento);

        const pontosFinais = [
            ...rascunhoRef.current
        ];

        const ultimoPonto =
            pontosFinais[pontosFinais.length - 1];

        if (
            ultimoPonto.x !== pontoFinal.x ||
            ultimoPonto.y !== pontoFinal.y
        ) {
            pontosFinais.push(pontoFinal);
        }

        rascunhoRef.current = [];

        setRascunho([]);

        if (
            !bloqueado &&
            pontosFinais.length >= 3
        ) {

            onAlterarContorno(
                pontosFinais,
                true
            );
        }
    }

    // Cancelar uma interação interrompida
    function cancelarDesenho() {

        desenhandoRef.current = false;
        rascunhoRef.current = [];

        setRascunho([]);
        setCursor(null);
    }

    // Retirar a prévia quando o cursor sair da imagem
    function sairImagem() {

        setCursor(null);
    }

    if (!imagem) {

        return (
            <div className="editor-desenho-vazio">
                <p>Nenhuma imagem selecionada.</p>
            </div>
        );
    }

    return (
        <div className="editor-desenho">

            {erro && (
                <p className="editor-desenho-erro">
                    {erro}
                </p>
            )}

            {!imagemCarregada && !erro && (
                <p>Carregando imagem...</p>
            )}

            <canvas
                ref={canvasRef}
                className="editor-desenho-canvas"
                onPointerDown={iniciarDesenho}
                onPointerMove={movimentarCursor}
                onPointerUp={finalizarDesenho}
                onPointerCancel={cancelarDesenho}
                onLostPointerCapture={cancelarDesenho}
                onPointerLeave={sairImagem}
                style={{
                    visibility: imagemCarregada
                        ? "visible"
                        : "hidden",
                    cursor: bloqueado
                        ? "not-allowed"
                        : "crosshair"
                }}
            />

            <div className="editor-desenho-informacoes">

                <span>
                    Contorno: {
                        contornoFechado
                            ? "Concluído"
                            : contorno.length > 0
                                ? "Em construção"
                                : "Não definido"
                    }
                </span>

                <span>
                    Linha divisória: {
                        linha.length === 2
                            ? "Concluída"
                            : linha.length === 1
                                ? "Em construção"
                                : "Não definida"
                    }
                </span>

            </div>

        </div>
    );
}