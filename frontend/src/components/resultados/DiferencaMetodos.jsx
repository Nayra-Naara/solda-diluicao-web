import { useState } from "react";
import "./DiferencaMetodos.css";

const METODOS = {
  manual: "Manual",
  semiautomatico: "Semiautomático",
  automatico: "Automático"
};

function formatarDiferenca(valor) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function DiferencaMetodos({ resultados = [] }) {
  const [mostrarDescricao, setMostrarDescricao] =
    useState(false);

  const dados = Object.keys(METODOS)
    .map((metodo) =>
      resultados.find((item) => item.metodo === metodo)
    )
    .filter((item) => item != null);

  if (dados.length < 2) {
    return null;
  }

  const diferencas = [];

  for (let i = 0; i < dados.length; i++) {
    for (let j = i + 1; j < dados.length; j++) {

      diferencas.push({
        metodo1: dados[i].metodo,
        metodo2: dados[j].metodo,
        diferenca: Math.abs(
          dados[i].taxa - dados[j].taxa
        )
      });

    }
  }

  const maiorDiferenca = Math.max(
    ...diferencas.map((item) => item.diferenca)
  );

  const menorDiferenca = Math.min(
    ...diferencas.map((item) => item.diferenca)
  );

  const maisProximos = diferencas.filter(
    (item) =>
      Math.abs(item.diferenca - menorDiferenca) < 1e-9
  );

  return (
    <section className="diferenca-metodos">

      <div className="diferenca-metodos-cabecalho">

        <h2>Diferenças entre as taxas de diluição</h2>

        <div
          className="indicador-metrica-info"
          onMouseEnter={() => setMostrarDescricao(true)}
          onMouseLeave={() => setMostrarDescricao(false)}
        >

          <button
            type="button"
            className="indicador-metrica-botao"
            aria-label="Informações sobre as diferenças"
            aria-expanded={mostrarDescricao}
            aria-describedby="descricao-diferencas"
            onClick={() => setMostrarDescricao(true)}
            onFocus={() => setMostrarDescricao(true)}
            onBlur={() => setMostrarDescricao(false)}
            onKeyDown={(evento) => {
              if (evento.key === "Escape") {
                setMostrarDescricao(false);
              }
            }}
          >
            i
          </button>

          <div
            id="descricao-diferencas"
            role="tooltip"
            className={`indicador-metrica-tooltip ${
              mostrarDescricao ? "visivel" : ""
            }`}
          >
            Diferença absoluta entre as taxas de diluição.
            Por exemplo, duas taxas de 40% e 45% possuem
            uma diferença de 5 pontos percentuais (p.p.).
          </div>

        </div>

      </div>

      <p className="diferenca-metodos-descricao">
        Quanto menor a diferença, maior a concordância
        entre os métodos.
      </p>

      <div className="diferenca-metodos-lista">

        {diferencas.map((item) => (

          <div
            className="diferenca-metodos-item"
            key={`${item.metodo1}-${item.metodo2}`}
          >

            <div className="diferenca-metodos-informacoes">

              <span className="diferenca-metodos-nome">
                {METODOS[item.metodo1]} ×{" "}
                {METODOS[item.metodo2]}
              </span>

              <div className="diferenca-metodos-resultado">

                <strong>
                  {formatarDiferenca(item.diferenca)}
                </strong>

                <span>p.p.</span>

              </div>

            </div>

            <div
              className="diferenca-metodos-trilho"
              aria-hidden="true"
            >
              <div
                className="diferenca-metodos-barra"
                style={{
                  width: `${
                    maiorDiferenca > 0
                      ? item.diferenca / maiorDiferenca * 100
                      : 0
                  }%`
                }}
              />
            </div>

          </div>

        ))}

      </div>

      {dados.length === 3 && (
        <div className="diferenca-metodos-resumo">

          <span className="diferenca-metodos-resumo-titulo">
            {maisProximos.length === 3
              ? "Todas as diferenças são iguais"
              : "Métodos com resultados mais próximos"}
          </span>

          {maisProximos.map((item) => (

            <div
              className="diferenca-metodos-resumo-conteudo"
              key={`${item.metodo1}-${item.metodo2}`}
            >

              <strong>
                {METODOS[item.metodo1]} e{" "}
                {METODOS[item.metodo2]}
              </strong>

              <span>
                {formatarDiferenca(item.diferenca)} p.p.
              </span>

            </div>

          ))}

        </div>
      )}

    </section>
  );
}

export default DiferencaMetodos;