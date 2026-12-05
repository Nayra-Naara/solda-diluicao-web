import "./FerramentasPontos.css";

export default function FerramentasPontos({
    tipoPonto,
    onAlterarTipo,
    onDesfazer,
    onRefazer,
    onLimpar,
    podeDesfazer,
    podeRefazer,
    bloqueado = false
}) {
    return (
        <div className="ferramentas-pontos">

            <div className="ferramentas-pontos-tipos">

                <button
                    className={`botao-ponto-positivo ${
                        tipoPonto === 1 ? "ativo" : ""
                    }`}
                    onClick={() => onAlterarTipo(1)}
                    disabled={bloqueado}
                >
                    + Ponto positivo
                </button>

                <button
                    className={`botao-ponto-negativo ${
                        tipoPonto === 0 ? "ativo" : ""
                    }`}
                    onClick={() => onAlterarTipo(0)}
                    disabled={bloqueado}
                >
                    − Ponto negativo
                </button>

            </div>

            <div className="ferramentas-pontos-acoes">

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
                    disabled={bloqueado || !podeDesfazer}
                >
                    Limpar pontos
                </button>

            </div>

            <div className="ferramentas-pontos-instrucao">
                {tipoPonto === 1
                    ? "Clique nas regiões que devem pertencer à segmentação."
                    : "Clique nas regiões que devem ser excluídas da segmentação."
                }
            </div>

        </div>
    );
}