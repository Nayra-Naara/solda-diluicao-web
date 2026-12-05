import { useState, useEffect } from "react";
import { listarImagens, carregarImagem } from "../../services/image";
import "./SelecionarImagem.css";

export default function SelecionarImagem({
    token,
    onSelecionar,
    onFechar
}) {
    const [imagens, setImagens] = useState([]);
    const [selecionada, setSelecionada] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;
        const urls = [];

        async function buscarImagens() {
            try {
                const dados = await listarImagens(token);

                const imagensCarregadas = await Promise.all(
                    dados.map(async (imagem) => {
                        const url = await carregarImagem(imagem.id, token);

                        if (!ativo) {
                            URL.revokeObjectURL(url);
                            return null;
                        }

                        urls.push(url);

                        return {
                            ...imagem,
                            url
                        };
                    })
                );

                if (ativo) {
                    setImagens(imagensCarregadas);
                }

            } catch (error) {
                if (ativo) {
                    setErro(error.message);
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        buscarImagens();

        return () => {
            ativo = false;
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [token]);

    async function confirmarSelecao() {
        if (!selecionada) return;

        try {
            const url = await carregarImagem(selecionada.id, token);

            onSelecionar({
                ...selecionada,
                url
            });

        } catch (error) {
            setErro(error.message);
        }
    }

    return (
        <div className="selecionar-imagem-overlay">
            <div className="selecionar-imagem-modal">

                <div className="selecionar-imagem-cabecalho">
                    <h2>Selecionar imagem</h2>

                    <button onClick={onFechar}>
                        ×
                    </button>
                </div>

                <p>Escolha uma imagem da sua galeria.</p>

                {carregando && (
                    <p>Carregando imagens...</p>
                )}

                {erro && (
                    <p className="selecionar-imagem-erro">
                        {erro}
                    </p>
                )}

                {!carregando && !erro && imagens.length === 0 && (
                    <p>Nenhuma imagem cadastrada na galeria.</p>
                )}

                <div className="selecionar-imagem-grid">
                    {imagens.map((imagem) => (
                        <button
                            key={imagem.id}
                            className={`selecionar-imagem-item ${
                                selecionada?.id === imagem.id
                                    ? "selecionada"
                                    : ""
                            }`}
                            onClick={() => setSelecionada(imagem)}
                        >
                            <img
                                src={imagem.url}
                                alt={imagem.nome_exibicao}
                            />

                            <span>{imagem.nome_exibicao}</span>
                        </button>
                    ))}
                </div>

                <div className="selecionar-imagem-rodape">
                    <button onClick={onFechar}>
                        Cancelar
                    </button>

                    <button
                        disabled={!selecionada}
                        onClick={confirmarSelecao}
                    >
                        Confirmar seleção
                    </button>
                </div>

            </div>
        </div>
    );
}