import "./Home.css";

export default function Home({ onCalcular, onExplicacao }) {
  return (
    <main className = "home-content">
      <section className = "hero">

        <div className = "hero-text">
          <span className = "hero-tag">
            CÁLCULO DE DILUIÇÃO DE SOLDA
          </span>

          <h1>
            Entenda a mistura.
            <br />
            Domine a solda.
          </h1>

          <p>
            Da macrografia ao percentual de diluição: escolha o
            nível de controle ideal para analisar sua solda.
          </p>

          <div className = "hero-buttons">

            <button
              className = "btn-primary"
              onClick = {onCalcular}
            >
              Escolher modo de cálculo
              <span className = "button-arrow">➜</span>
            </button>

            <button
              className = "btn-secondary"
              onClick = {onExplicacao}
            >
              Entender o cálculo
              <span className = "button-arrow">➜</span>
            </button>

          </div>
        </div>

        <div className = "weld-card">

          <div className = "diagram-header">
            <span>SEÇÃO TRANSVERSAL</span>
            <span>EXEMPLO ILUSTRATIVO</span>
          </div>

          <div className = "weld-diagram">

            <div className = "base-metal">
              <span>Metal base</span>
            </div>

            <div className = "weld-area">
              <span className = "ar-label">Ar</span>
              <span className = "ab-label">Ab</span>
            </div>

            <div className = "weld-reference">
              <span>Reforço</span>
            </div>

          </div>

          <div className = "diagram-legend">
            <span>
              <i className = "legend-orange"></i>
              Área de reforço (Ar)
            </span>

            <span>
              <i className = "legend-beige"></i>
              Metal base fundido (Ab)
            </span>
          </div>

        </div>

      </section>
    </main>
  );
}
