import "./Explicacao.css";

export default function Explicacao({ onCalcular }) {
  const etapas = [
    {
      numero: "1",
      titulo: "Prepare os dados",
      descricao:
        "Tenha as áreas medidas ou uma macrografia nítida.",
    },
    {
      numero: "2",
      titulo: "Escolha como analisar",
      descricao:
        "Delimite contornos ou analise a imagem.",
    },
    {
      numero: "3",
      titulo: "Revise o percentual",
      descricao:
        "Confira as áreas consideradas e interprete a diluição.",
    },
  ];

  return (
    <main className = "explicacao-page">

      {/*introdução e fórmula*/}
      <section className = "explicacao-intro">

        <div className = "explicacao-texto">
          <span className = "section-label">
            POR TRÁS DO PERCENTUAL
          </span>

          <h1>
            Uma relação simples.
            <br />
            Uma análise importante.
          </h1>

          <p>
            A diluição expressa a participação do metal base
            fundido na área total da seção transversal do cordão.
          </p>

          <div className = "formula-card">

            <div className = "formula-content">
              <span className = "formula-symbol">
                D (%) =
              </span>

              <div className = "fraction">
                <span>Ab</span>
                <div className = "fraction-line"></div>
                <span>Ar + Ab</span>
              </div>

              <span className = "formula-times">
                × 100
              </span>
            </div>

            <p className= "formula-legend">
              Ar: área de reforço &nbsp; • &nbsp;
              Ab: área fundida do metal base
            </p>

          </div>
        </div>

        {/*etapas de análise*/}
        <div className = "explicacao-etapas">

          <span className = "section-label">
            DA AMOSTRA AO RESULTADO
          </span>

          <div className = "etapas-lista">
            {etapas.map((etapa) => (
              <div
                className = "etapa-item"
                key = {etapa.numero}
              >
                <div className = "etapa-numero">
                  {etapa.numero}
                </div>

                <div className = "etapa-texto">
                  <h2>{etapa.titulo}</h2>
                  <p>{etapa.descricao}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/*chamada para ação*/}
      <section className = "calculo-cta">

        <div className = "cta-texto">
          <span>
            MENOS ETAPAS ENTRE VOCÊ E O RESULTADO
          </span>

          <h2>
            Sua próxima análise começa aqui.
          </h2>

          <p>
            Escolha uma modalidade e explore a diluição da sua solda.
          </p>
        </div>

        <button
          type = "button"
          className = "cta-button"
          onClick = {onCalcular}
        >
          Escolher modalidade

          <span className = "cta-arrow">
            ➜
          </span>
        </button>

      </section>

    </main>
  );
}
