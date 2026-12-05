import "./FerramentasDesenho.css";

export default function FerramentasDesenho({
    ferramenta,
    onAlterarFerramenta,
    onDesfazer,
    onRefazer,
    onLimpar,
    onFinalizarContorno,
    podeDesfazer,
    podeRefazer,
    podeLimpar,
    podeFinalizar,
    bloqueado = false
}) {

    const instrucoes = {
        lapis: "Pressione e arraste o mouse para contornar a solda.",
        poligono: "Clique para adicionar os vértices do contorno.",
        linha: "Selecione dois pontos para definir a linha divisória."
    };

    return (
        <div className="ferramentas-desenho">

            <div className="ferramentas-desenho-tipos">

                <button
                    className={
                        ferramenta === "lapis" ? "ativo" : ""
                    }
                    onClick={() => onAlterarFerramenta("lapis")}
                    disabled={bloqueado}
                >
                    ✎ Lápis
                </button>

                <button
                    className={
                        ferramenta === "poligono" ? "ativo" : ""
                    }
                    onClick={() => onAlterarFerramenta("poligono")}
                    disabled={bloqueado}
                >
                    ⬠ Polígono
                </button>

                <button
                    className={
                        ferramenta === "linha" ? "ativo" : ""
                    }
                    onClick={() => onAlterarFerramenta("linha")}
                    disabled={bloqueado}
                >
                    ─ Linha
                </button>

            </div>

            <div className="ferramentas-desenho-acoes">

                <button
                    onClick={onDesfazer}
                    disabled={bloqueado || !podeDesfazer}
                >
                    ↶ Desfazer
                </button>

                <button
                    onClick={onRefazer}
                    disabled={bloqueado || !podeRefazer}
                >
                    ↷ Refazer
                </button>

                <button
                    onClick={onLimpar}
                    disabled={bloqueado || !podeLimpar}
                >
                    Limpar desenho
                </button>

                {ferramenta === "poligono" && (
                    <button
                        className="botao-finalizar-contorno"
                        onClick={onFinalizarContorno}
                        disabled={bloqueado || !podeFinalizar}
                    >
                        Fechar polígono
                    </button>
                )}

            </div>

            <div className="ferramentas-desenho-instrucao">
                {instrucoes[ferramenta]}
            </div>

        </div>
    );
}