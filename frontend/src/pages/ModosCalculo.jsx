import "./ModosCalculo.css";

export default function ModosCalculo({ onSelecionar }) {
  const modalidades = [
      {
          id: "manual",
          titulo: "Manual",
          descricao: "Delimitação manual das áreas da solda.",
          imagem: "/images/macrografia-manual.jpg",
      },
      {
          id: "semiautomatico",
          titulo: "Semiautomático",
          descricao: "Segmentação a partir de um ponto semente.",
          imagem: "/images/macrografia-semiautomatica.jpg",
      },
      {
          id: "automatico",
          titulo: "Automático",
          descricao: "Identificação e segmentação automática das regiões da solda.",
          imagem: "/images/macrografia-automatica.jpg",
      },
  ];

  return (
    <main className = "modos-page">

      {/*apresentação da página*/}
      <section className = "modos-intro">
        <span className = "modos-label">
          CÁLCULO DA TAXA DE DILUIÇÃO
        </span>

        <h1>
          Selecione o método de cálculo.
        </h1>

        <p>
          Escolha como deseja realizar a análise da solda.
        </p>
      </section>

      {/*opções de modalidade*/}

      <section className = "modos-lista">

        {modalidades.map((modalidade) => (
          <button
            type = "button"
            className = {`modo-card modo-${modalidade.id}`}
            key = {modalidade.id}
            onClick = {() => onSelecionar(modalidade.id)}
            style = {{
              backgroundImage: `
                linear-gradient(
                  to top,
                  rgba(20, 20, 20, 0.85),
                  rgba(20, 20, 20, 0.02) 85%
                ),
                url("${modalidade.imagem}")
              `,
            }}
            aria-label = {`Selecionar modalidade ${modalidade.titulo}`}
          >

            <div className = "modo-card-conteudo">
              <h2>{modalidade.titulo}</h2>
              <p>{modalidade.descricao}</p>
            </div>

          </button>
        ))}

      </section>

    </main>
  );
}
