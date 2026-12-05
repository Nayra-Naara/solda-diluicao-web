import "./ModosCalculo.css";

export default function ModosCalculo({ onSelecionar }) {
  const modalidades = [
      {
          id: "manual",
          titulo: "Manual",
          descricao: "Delimitação da área pelo usuário",
          imagem: "/images/macrografia-manual.jpg",
      },
      {
          id: "semiautomatico",
          titulo: "Semiautomática",
          descricao: "Seleção do ponto semente",
          imagem: "/images/macrografia-semiautomatica.jpg",
      },
      {
          id: "automatico",
          titulo: "Automática",
          descricao: "Processamento sem intervenção",
          imagem: "/images/macrografia-automatica.jpg",
      },
  ];

  return (
    <main className = "modos-page">

      {/*apresentação da página*/}
      <section className = "modos-intro">
        <span className = "modos-label">
          TRÊS CAMINHOS. O MESMO OBJETIVO.
        </span>

        <h1>
            Seu cálculo, no seu ritmo.
        </h1>

        <p>
          Escolha o nível de controle que faz sentido para a sua análise.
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
