import { useState } from "react";

import "./Explicacao.css";


const METODOS = [
  {
    id: "manual",
    nome: "Manual",
    descricao:
      "Contorne a região da solda e defina a linha divisória entre o reforço e o metal-base fundido. O sistema calcula as áreas delimitadas e determina a taxa de diluição."
  },
  {
    id: "semiautomatico",
    nome: "Semiautomático",
    descricao:
      "Marque pontos positivos e negativos na imagem para orientar a segmentação da solda. O sistema identifica as regiões, calcula suas áreas e determina a taxa de diluição."
  },
  {
    id: "automatico",
    nome: "Automático",
    descricao:
      "Selecione uma macrografia e deixe que o sistema identifique as regiões da solda e calcule a taxa de diluição utilizando técnicas de processamento digital de imagens e inteligência artificial."
  }
];


export default function Explicacao({ onCalcular }) {

  // Controle dos métodos expansíveis
  const [metodoAberto, setMetodoAberto] = useState(null);

  // Valores do exemplo interativo
  const [areaReforco, setAreaReforco] = useState(7000);
  const [areaBase, setAreaBase] = useState(3000);

  // Cálculo da taxa de diluição
  const areaTotal = areaReforco + areaBase;

  const taxa = areaTotal > 0
    ? (areaBase / areaTotal) * 100
    : null;


  // Expandir ou recolher um método
  function alternarMetodo(metodo) {

    setMetodoAberto(
      anterior => anterior === metodo ? null : metodo
    );

  }


  // Formatar a taxa de diluição
  function formatarTaxa(valor) {

    return valor.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  }


  return (

    <main className="explicacao-page">


      {/* Cabeçalho da página */}

      <section className="explicacao-cabecalho">

        <h1>Entenda a taxa de diluição</h1>

        <p>
          Conceito, cálculo e métodos de análise.
        </p>

      </section>


      {/* ====================================== */}
      {/* SEÇÃO SUPERIOR                         */}
      {/* ====================================== */}

      <section className="explicacao-intro">


        {/* Conceito de diluição */}

        <article className="explicacao-card">

          <h2>O que é a diluição?</h2>

          <p>
            A diluição representa a participação do metal-base
            fundido na composição do cordão de solda,
            influenciando sua composição química e suas
            propriedades.
          </p>


          {/* Representação da seção transversal */}

          <div className="explicacao-diagrama-card">

            <div className="explicacao-diagrama-header">
              SEÇÃO TRANSVERSAL
            </div>

            <div className="explicacao-diagrama">

              <div className="explicacao-metal-base" />

              <div className="explicacao-area-solda">

                <span className="explicacao-ar">
                  A<sub>r</sub>
                </span>

                <span className="explicacao-ab">
                  A<sub>b</sub>
                </span>

              </div>

            </div>


            {/* Legenda do diagrama */}

            <div className="explicacao-legenda">

              <span>
                <i className="legenda-reforco" />
                Área de reforço (Ar)
              </span>

              <span>
                <i className="legenda-metal-base" />
                Área de metal-base fundido (Ab)
              </span>

            </div>

          </div>

        </article>


        {/* Fórmula e exemplo interativo */}

        <article className="explicacao-card">

          <h2>Como é calculada?</h2>

          <p>
            A taxa de diluição é determinada pela razão entre
            a área de metal-base fundido e a área total do
            cordão de solda.
          </p>


          {/* Fórmula */}

          <div className="formula-card">

            <div
              className="formula-content"
              aria-label="D igual a Ab dividido pela soma de Ar e Ab, vezes cem"
            >

              <span className="formula-symbol">
                D (%) =
              </span>

              <div className="fraction">

                <span>
                  A<sub>b</sub>
                </span>

                <div className="fraction-line" />

                <span>
                  A<sub>r</sub> + A<sub>b</sub>
                </span>

              </div>

              <span className="formula-times">
                × 100
              </span>

            </div>

          </div>


          {/* Identificação das variáveis */}

          <div className="formula-variaveis">

            <p>
              <strong>D:</strong> taxa de diluição (%)
            </p>

            <p>
              <strong>Ar:</strong> área de reforço
            </p>

            <p>
              <strong>Ab:</strong> área de metal-base fundido
            </p>

          </div>


          {/* Exemplo de cálculo interativo */}

          <div className="explicacao-exemplo">

            <h3>Experimente o cálculo</h3>

            <p>
              Altere os valores das áreas e observe o resultado.
            </p>

            <div className="exemplo-campos">

              <div className="exemplo-campo">

                <label htmlFor="exemplo-ar">
                  Ar (px²)
                </label>

                <input
                  id="exemplo-ar"
                  type="number"
                  min="0"
                  step="1"
                  value={areaReforco}
                  onChange={evento =>
                    setAreaReforco(
                      Math.max(0, Number(evento.target.value) || 0)
                    )
                  }
                />

              </div>

              <div className="exemplo-campo">

                <label htmlFor="exemplo-ab">
                  Ab (px²)
                </label>

                <input
                  id="exemplo-ab"
                  type="number"
                  min="0"
                  step="1"
                  value={areaBase}
                  onChange={evento =>
                    setAreaBase(
                      Math.max(0, Number(evento.target.value) || 0)
                    )
                  }
                />

              </div>

            </div>


            {/* Resultado do exemplo */}

            <div
              className="exemplo-resultado"
              aria-live="polite"
            >

              <span>Taxa de diluição</span>

              <strong>
                {taxa === null
                  ? "—"
                  : `${formatarTaxa(taxa)}%`
                }
              </strong>

            </div>


            {/* Barra de proporção das áreas */}

            <div className="explicacao-barra">

              <div
                className="barra-reforco"
                style={{
                  width: `${taxa === null ? 0 : 100 - taxa}%`
                }}
              />

              <div
                className="barra-metal-base"
                style={{
                  width: `${taxa === null ? 0 : taxa}%`
                }}
              />

            </div>

          </div>

        </article>


        {/* Interpretação dos resultados */}

        <article className="explicacao-card explicacao-interpretacao">

          <h2>Como interpretar os resultados?</h2>

          <div className="interpretacao-grid">


            {/* Exemplo de menor diluição */}

            <div className="interpretacao-item">

              <h3>Menor diluição</h3>

              <div className="interpretacao-proporcao">

                <div className="explicacao-barra">

                  <div
                    className="barra-reforco"
                    style={{ width: "80%" }}
                  />

                  <div
                    className="barra-metal-base"
                    style={{ width: "20%" }}
                  />

                </div>

                <strong>20%</strong>

              </div>

              <p>
                Menor participação relativa do metal-base fundido.
              </p>

            </div>


            {/* Exemplo de maior diluição */}

            <div className="interpretacao-item">

              <h3>Maior diluição</h3>

              <div className="interpretacao-proporcao">

                <div className="explicacao-barra">

                  <div
                    className="barra-reforco"
                    style={{ width: "40%" }}
                  />

                  <div
                    className="barra-metal-base"
                    style={{ width: "60%" }}
                  />

                </div>

                <strong>60%</strong>

              </div>

              <p>
                Maior participação relativa do metal-base fundido.
              </p>

            </div>

          </div>


          {/* Considerações sobre os resultados */}

          <div className="interpretacao-observacao">

            <p>
              O percentual adequado depende dos materiais,
              do processo de soldagem e da aplicação.
            </p>

            <p>
              A comparação entre os métodos permite avaliar
              a concordância dos resultados obtidos para uma
              mesma macrografia.
            </p>

          </div>

        </article>

      </section>


      {/* ====================================== */}
      {/* SEÇÃO INFERIOR                         */}
      {/* ====================================== */}

      <section className="explicacao-inferior">


        {/* Métodos de cálculo */}

        <section className="explicacao-metodos">

          <h2>Métodos de cálculo disponíveis</h2>

          <p>
            Passe o mouse ou toque em um método para conhecer seu funcionamento.
          </p>

          <div className="explicacao-metodos-lista">

            {METODOS.map(metodo => (

              <div
                key={metodo.id}
                className={`explicacao-metodo ${
                  metodoAberto === metodo.id ? "expandido" : ""
                }`}
                onMouseLeave={() => setMetodoAberto(null)}
                onKeyDown={evento => {
                  if (evento.key === "Escape") {
                    setMetodoAberto(null);
                    evento.target.blur();
                  }
                }}
              >

                <button
                  type="button"
                  className="explicacao-metodo-botao"
                  onClick={() => alternarMetodo(metodo.id)}
                  aria-describedby={`descricao-${metodo.id}`}
                >

                  <span className="explicacao-metodo-nome">

                    <svg
                      className="explicacao-metodo-icone"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >

                      {/* Manual — lápis corrigido */}

                      {metodo.id === "manual" && (
                        <>
                          <path d="M3 21l1-5L17 3a2.8 2.8 0 0 1 4 4L8 20z" />
                          <path d="m15 5 4 4" />
                        </>
                      )}

                      {/* Semiautomático — cursor */}

                      {metodo.id === "semiautomatico" && (
                        <>
                          <path d="m4 4 7 17 3-7 7-3L4 4z" />
                          <path d="m14 14 6 6" />
                        </>
                      )}

                      {/* Automático — processador */}

                      {metodo.id === "automatico" && (
                        <>
                          <rect x="5" y="5" width="14" height="14" rx="2" />
                          <rect x="9" y="9" width="6" height="6" />
                          <path d="M9 2v3M15 2v3M9 19v3M15 19v3" />
                          <path d="M2 9h3M2 15h3M19 9h3M19 15h3" />
                        </>
                      )}

                    </svg>

                    {metodo.nome}

                  </span>

                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 11v5" />
                    <path d="M12 8h.01" />
                  </svg>

                </button>

                {/* Janela informativa flutuante */}

                <div
                  id={`descricao-${metodo.id}`}
                  className="explicacao-metodo-descricao"
                  role="tooltip"
                >

                  <h3>{metodo.nome}</h3>

                  <p>{metodo.descricao}</p>

                </div>

              </div>

            ))}

          </div>

        </section>


        {/* Botão de navegação */}

        <div className="explicacao-acoes">

          <button
            type="button"
            className="explicacao-calcular"
            onClick={onCalcular}
          >

            Escolher modo de cálculo

            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12h8" />
              <path d="M12 8l4 4-4 4" />
            </svg>

          </button>

        </div>

      </section>

    </main>

  );

}