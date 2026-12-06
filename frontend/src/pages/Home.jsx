import "./Home.css";

export default function Home({ onCalcular, onExplicacao }) {
  return (
    <main className = "home-content">
      <section className = "hero">

        <div className = "hero-text">
          <span className = "hero-tag">
            CÁLCULO DA TAXA DE DILUIÇÃO EM SOLDAS
          </span>

          <h1>
            Analise, calcule
            <br />
            e compare.
          </h1>

          <p>
            Determine a taxa de diluição em soldas,
            compare diferentes métodos de cálculo e
            acompanhe seus resultados em uma única plataforma.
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
          </div>

          <div className = "weld-diagram">

            <div className="base-metal" />

            <div className = "weld-area">
              <span className = "ar-label">Ar</span>
              <span className = "ab-label">Ab</span>
            </div>

          </div>

          <div className = "diagram-legend">
            <span>
              <i className = "legend-orange"></i>
              Área de reforço (Ar)
            </span>

            <span>
              <i className = "legend-beige"></i>
              Área de metal-base fundido (Ab)
            </span>
          </div>

        </div>

      </section>
    </main>
  );
}
