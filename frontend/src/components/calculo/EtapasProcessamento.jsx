import { useState } from "react";
import "./EtapasProcessamento.css";

export default function EtapasProcessamento({ imagens }) {
    const [etapaAtual, setEtapaAtual] = useState(0);

    const etapas = Object.entries(imagens || {}).sort(
        ([nomeA], [nomeB]) =>
            nomeA.localeCompare(nomeB, undefined, { numeric: true })
    );

    if (etapas.length === 0) {
        return (
            <div className="etapas-processamento-vazio">
                <p>Nenhuma etapa de processamento disponível.</p>
            </div>
        );
    }

    const indiceAtual = Math.min(etapaAtual, etapas.length - 1);
    const [nome, imagem] = etapas[indiceAtual];

    function formatarNome(nomeArquivo) {
        const texto = nomeArquivo
            .replace(/^\d+_/, "")
            .replace(/\.[^.]+$/, "")
            .replace(/_/g, " ");

        const nomes = {
            "crop": "Recorte",
            "semente": "Semente",
            "segmentacao": "Segmentação",
            "linha": "Linha",
            "areas": "Áreas",
            "desenho manual": "Desenho manual"
        };

        return nomes[texto] || (
            texto.charAt(0).toUpperCase() + texto.slice(1)
        );
    }

    function etapaAnterior() {
        setEtapaAtual(Math.max(0, indiceAtual - 1));
    }

    function proximaEtapa() {
        setEtapaAtual(Math.min(etapas.length - 1, indiceAtual + 1));
    }

    return (
        <div className="etapas-processamento">

            <h2>Etapas do processamento</h2>

            <div className="etapas-processamento-titulo">
                <h3>{formatarNome(nome)}</h3>

                <span>
                    Etapa {indiceAtual + 1} de {etapas.length}
                </span>
            </div>

            <div className="etapas-processamento-visualizacao">

                <button
                    onClick={etapaAnterior}
                    disabled={indiceAtual === 0}
                    aria-label="Etapa anterior"
                >
                    ❮
                </button>

                <img
                    src={imagem}
                    alt={formatarNome(nome)}
                />

                <button
                    onClick={proximaEtapa}
                    disabled={indiceAtual === etapas.length - 1}
                    aria-label="Próxima etapa"
                >
                    ❯
                </button>

            </div>

            <div className="etapas-processamento-miniaturas">

                {etapas.map(([nomeEtapa, imagemEtapa], index) => (
                    <button
                        key={nomeEtapa}
                        className={`etapa-miniatura ${
                            indiceAtual === index ? "ativa" : ""
                        }`}
                        onClick={() => setEtapaAtual(index)}
                    >
                        <img
                            src={imagemEtapa}
                            alt={formatarNome(nomeEtapa)}
                        />

                        <span>{formatarNome(nomeEtapa)}</span>
                    </button>
                ))}

            </div>

        </div>
    );
}