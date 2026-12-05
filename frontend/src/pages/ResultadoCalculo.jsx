import EtapasProcessamento from "../components/calculo/EtapasProcessamento";

import "./ResultadoCalculo.css";

export default function ResultadoCalculo({
    resultado,
    imagem,
    onNovoCalculo,
    onVerResultados
}) {
    const nomesMetodos = {
        manual: "Manual",
        semiautomatico: "Semiautomático",
        automatico: "Automático"
    };

    if (!resultado) {
        return (
            <main className="resultado-calculo-page">
                <p>Nenhuma análise disponível.</p>

                <button onClick={onNovoCalculo}>
                    Voltar
                </button>
            </main>
        );
    }

    return (
        <main className="resultado-calculo-page">

            <div className="resultado-calculo-cabecalho">

                <h1>Análise concluída!</h1>

                <p>
                    O cálculo da taxa de diluição foi
                    realizado com sucesso.
                </p>

            </div>

            <div className="resultado-calculo-identificacao">

                <span>
                    Imagem: <strong>{imagem?.nome_exibicao}</strong>
                </span>

                <span>
                    Método: <strong>
                        {nomesMetodos[resultado.metodo]}
                    </strong>
                </span>

            </div>

            <section className="resultado-calculo-taxa">

                <h2>Taxa de diluição</h2>

                <strong>
                    {resultado.taxa.toFixed(2)}%
                </strong>

            </section>

            <EtapasProcessamento
                imagens={resultado.imagens}
            />

            <div className="resultado-calculo-acoes">

                <button
                    className="botao-novo-calculo"
                    onClick={onNovoCalculo}
                >
                    Realizar novo cálculo
                </button>

                <button
                    className="botao-ver-resultados"
                    onClick={() =>
                        onVerResultados(resultado.image_id)
                    }
                >
                    Ver resultados desta imagem
                </button>

            </div>

        </main>
    );
}