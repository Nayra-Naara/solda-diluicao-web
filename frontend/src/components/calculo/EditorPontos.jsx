import { useRef } from "react";
import "./EditorPontos.css";

export default function EditorPontos({
    imagem,
    pontos,
    tipoPonto,
    onAdicionarPonto,
    bloqueado = false
}) {
    const imagemRef = useRef(null);

    function adicionarPonto(evento) {
        if (bloqueado || !imagemRef.current) return;

        const elemento = imagemRef.current;
        const retangulo = elemento.getBoundingClientRect();

        const escalaX = elemento.naturalWidth / retangulo.width;
        const escalaY = elemento.naturalHeight / retangulo.height;

        const x = Math.max(
            0,
            Math.min(
                elemento.naturalWidth - 1,
                Math.floor((evento.clientX - retangulo.left) * escalaX)
            )
        );

        const y = Math.max(
            0,
            Math.min(
                elemento.naturalHeight - 1,
                Math.floor((evento.clientY - retangulo.top) * escalaY)
            )
        );

        onAdicionarPonto({
            x: x,
            y: y,
            label: tipoPonto
        });
    }

    if (!imagem) {
        return (
            <div className="editor-pontos-vazio">
                <p>Nenhuma imagem selecionada.</p>
            </div>
        );
    }

    return (
        <div className="editor-pontos">

            <div className="editor-pontos-container">

                <img
                    ref={imagemRef}
                    src={imagem.url}
                    alt={imagem.nome_exibicao}
                    onClick={adicionarPonto}
                    draggable={false}
                    className="editor-pontos-imagem"
                />

                {pontos.map((ponto, index) => {
                    const largura = imagemRef.current?.naturalWidth;
                    const altura = imagemRef.current?.naturalHeight;

                    if (!largura || !altura) return null;

                    return (
                        <span
                            key={index}
                            className={`editor-ponto ${
                                ponto.label === 1
                                    ? "positivo"
                                    : "negativo"
                            }`}
                            style={{
                                left: `${(ponto.x / largura) * 100}%`,
                                top: `${(ponto.y / altura) * 100}%`
                            }}
                        >
                            {ponto.label === 1 ? "+" : "−"}
                        </span>
                    );
                })}

            </div>

            <div className="editor-pontos-informacoes">
                <span>
                    Pontos positivos: {
                        pontos.filter(p => p.label === 1).length
                    }
                </span>

                <span>
                    Pontos negativos: {
                        pontos.filter(p => p.label === 0).length
                    }
                </span>
            </div>

        </div>
    );
}