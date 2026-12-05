import ResultadoMetodo from "../components/resultados/ResultadoMetodo";
import IndicadorMetrica from "../components/resultados/IndicadorMetrica";
import GraficoComparacao from "../components/resultados/GraficoComparacao";
import GraficoAreas from "../components/resultados/GraficoAreas";
import DiferencaMetodos from "../components/resultados/DiferencaMetodos";
import { useState } from "react";
import { deletarAnalise } from "../services/dilution";

import "./Resultados.css";

const METODOS = [
  {
    id: "manual",
    nome: "manual"
  },
  {
    id: "semiautomatico",
    nome: "semiautomático"
  },
  {
    id: "automatico",
    nome: "automático"
  }
];

function Resultados({
  imagem,
  resultados = [],
  imagensProcessadas = {},
  onVoltar,
  token,
  onAnaliseDeletada
}) {
  // Controle da exclusão de análises
  const [analiseSelecionada, setAnaliseSelecionada] = useState(null);
  const [deletando, setDeletando] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");


  // Abrir confirmação de exclusão
  function solicitarExclusao(analise) {

    setErroExclusao("");
    setAnaliseSelecionada(analise);
  }


  // Cancelar exclusão
  function cancelarExclusao() {

    if (deletando) return;

    setAnaliseSelecionada(null);
    setErroExclusao("");
  }


  // Confirmar exclusão
  async function confirmarExclusao() {

    if (!analiseSelecionada || deletando) return;

    setDeletando(true);
    setErroExclusao("");

    try {

      await deletarAnalise(
        analiseSelecionada.id,
        token
      );

      onAnaliseDeletada(analiseSelecionada);

      setAnaliseSelecionada(null);

    } catch (erro) {

      setErroExclusao(
        erro.message || "Não foi possível deletar a análise."
      );

    } finally {

      setDeletando(false);
    }
  }
  const quantidade = resultados.length;

  const taxas = resultados.map(
    (resultado) => resultado.taxa
  );

  const media = quantidade > 0
    ? taxas.reduce((soma, taxa) => soma + taxa, 0) /
      quantidade
    : null;

  const desvioPadrao = quantidade >= 2
    ? Math.sqrt(
        taxas.reduce(
          (soma, taxa) => soma + (taxa - media) ** 2,
          0
        ) / quantidade
      )
    : null;

  const amplitude = quantidade >= 2
    ? Math.max(...taxas) - Math.min(...taxas)
    : null;

  const progresso = (quantidade / 3) * 100;

  return (
    <main className="resultados-page">

      {/* Cabeçalho */}

      <header className="resultados-cabecalho">

        <div className="resultados-cabecalho-esquerda">

          <button
            type="button"
            className="resultados-voltar"
            onClick={onVoltar}
            aria-label="Voltar para a galeria"
            title="Voltar para a galeria"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M5 12h14" />
            </svg>
          </button>

          <h1>Resultados</h1>

        </div>

        <span className="resultados-contagem">
          {quantidade} de 3 análises concluídas
        </span>

      </header>

      {/* Área superior */}

      <div className="resultados-painel-superior">

        {/* Macrografia original */}

        <section className="resultados-identificacao">

          <h2>Macrografia original</h2>

          <div className="resultados-imagem-original">
            {imagem?.url ? (
              <img
                src={imagem.url}
                alt="Macrografia original da solda"
              />
            ) : (
              <span>Imagem indisponível</span>
            )}
          </div>

          <div className="resultados-identificacao-info">

            <h3>
              {imagem?.nome_exibicao || "Macrografia"}
            </h3>

            <div className="resultados-progresso-info">
              <span>Análises concluídas</span>
              <strong>{quantidade}/3</strong>
            </div>

            <div
              className="resultados-progresso"
              role="progressbar"
              aria-label="Análises concluídas"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={quantidade}
            >
              <div
                className="resultados-progresso-barra"
                style={{ width: `${progresso}%` }}
              />
            </div>

            <div className="resultados-metodos-status">

              {METODOS.map((metodo) => {
                const concluido = resultados.some(
                  (item) => item.metodo === metodo.id
                );

                return (
                  <div
                    className="resultados-metodo-status"
                    key={metodo.id}
                  >
                    <span
                      className={`resultados-status-ponto ${
                        concluido ? "concluido" : "pendente"
                      }`}
                    />

                    <span className="resultados-status-nome">
                      {metodo.nome}
                    </span>

                    <span className="resultados-status-texto">
                      {concluido
                        ? "Concluído"
                        : "Pendente"}
                    </span>
                  </div>
                );
              })}

            </div>

          </div>

        </section>

        {/* Gráfico e indicadores */}

        <section className="resultados-comparacao">

          {quantidade >= 2 ? (
            <>
              <div className="resultados-graficos-grid">

                <GraficoComparacao
                  resultados={resultados}
                />

                <GraficoAreas
                  resultados={resultados}
                />

              </div>

              <div className="resultados-metricas-grid">

                <IndicadorMetrica
                  titulo="Média aritmética"
                  valor={media}
                  unidade="%"
                  descricao="Valor médio das taxas de diluição obtidas pelos métodos realizados."
                />

                <IndicadorMetrica
                  titulo="Desvio padrão"
                  valor={desvioPadrao}
                  unidade="p.p."
                  descricao="Indica a dispersão das taxas em relação à média. Quanto menor, mais próximos são os resultados."
                />

                <IndicadorMetrica
                  titulo="Amplitude"
                  valor={amplitude}
                  unidade="p.p."
                  descricao="Diferença entre a maior e a menor taxa de diluição obtida."
                />

              </div>

              {/* Diferenças entre métodos */}
              <DiferencaMetodos resultados={resultados} />
              
            </>
          ) : (
            <div className="resultados-aviso">

              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 3v18h18" />
                <path d="M8 16v-5" />
                <path d="M13 16V7" />
                <path d="M18 16V4" />
              </svg>

              <h3>Comparação indisponível</h3>

              <p>
                {quantidade === 0
                  ? "Nenhum método de cálculo foi realizado."
                  : "Realize mais uma análise para comparar os resultados."}
              </p>

              <small>
                São necessários pelo menos dois métodos.
              </small>

            </div>
          )}

        </section>

      </div>

      {/* Resultados individuais */}

      <section className="resultados-secao">

        <h2>Resultados por método</h2>

        <div className="resultados-metodos-grid">

          {METODOS.map((metodo) => (

            <ResultadoMetodo
              key={metodo.id}
              metodo={metodo.nome}

              resultado={
                resultados.find(
                  (item) => item.metodo === metodo.id
                ) || null
              }

              imagem={
                imagensProcessadas[metodo.id] || null
              }

              onDeletar={solicitarExclusao}

              deletando={deletando}
            />

          ))}

        </div>

      </section>


      {/* Modal de confirmação de exclusão */}

      {analiseSelecionada && (

        <div
          className="resultados-modal-overlay"
          onClick={cancelarExclusao}
        >

          <div
            className="resultados-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-exclusao"
            onClick={(evento) => evento.stopPropagation()}
          >

            <h2 id="titulo-exclusao">
              Deletar análise
            </h2>

            <p>
              Tem certeza de que deseja deletar a análise
              do método{" "}

              <strong>
                {
                  METODOS.find(
                    metodo =>
                      metodo.id === analiseSelecionada.metodo
                  )?.nome
                }
              </strong>?
            </p>

            <p className="resultados-modal-aviso">
              Esta ação não poderá ser desfeita.
              A imagem original e as demais análises
              serão preservadas.
            </p>

            {erroExclusao && (

              <p className="resultados-modal-erro" role="alert">
                {erroExclusao}
              </p>

            )}

            <div className="resultados-modal-acoes">

              <button
                type="button"
                className="resultados-modal-cancelar"
                onClick={cancelarExclusao}
                disabled={deletando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="resultados-modal-deletar"
                onClick={confirmarExclusao}
                disabled={deletando}
              >
                {deletando ? "Deletando..." : "Deletar"}
              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}

export default Resultados;