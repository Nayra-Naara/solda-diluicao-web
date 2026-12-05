import "./VisualizarMascara.css";

export default function VisualizarMascara({
    imagemMascara,
    onConfirmar,
    onRejeitar,
    confirmando = false
}) {
    return (
        <div className="visualizar-mascara-overlay">
            <div className="visualizar-mascara-modal">

                <div className="visualizar-mascara-cabecalho">
                    <h2>Validação da segmentação</h2>
                </div>

                <p>
                    Verifique se a região da solda foi
                    segmentada corretamente.
                </p>

                <div className="visualizar-mascara-imagem">
                    {imagemMascara ? (
                        <img
                            src={imagemMascara}
                            alt="Resultado da segmentação"
                        />
                    ) : (
                        <p>Imagem segmentada indisponível.</p>
                    )}
                </div>

                <div className="visualizar-mascara-pergunta">
                    <p>A segmentação está correta?</p>
                </div>

                <div className="visualizar-mascara-acoes">

                    <button
                        className="botao-rejeitar-mascara"
                        onClick={onRejeitar}
                        disabled={confirmando}
                    >
                        Não, ajustar pontos
                    </button>

                    <button
                        className="botao-confirmar-mascara"
                        onClick={onConfirmar}
                        disabled={confirmando || !imagemMascara}
                    >
                        {confirmando
                            ? "Salvando análise..."
                            : "Sim, confirmar"
                        }
                    </button>

                </div>

            </div>
        </div>
    );
}