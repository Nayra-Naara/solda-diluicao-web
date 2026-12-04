import "./ResultadoMetodo.css";

function formatarArea(valor) {
  return valor.toLocaleString("pt-BR", {
    maximumFractionDigits: 2
  });
}

function ResultadoMetodo({ metodo, resultado, imagem }) {
  const concluido = resultado != null;

  return (
    <article className="resultado-metodo">

      <div className="resultado-metodo-cabecalho">

        <h3>{metodo}</h3>

        <span
          className={`resultado-metodo-status ${
            concluido ? "concluido" : "pendente"
          }`}
        >
          {concluido ? "Concluído" : "Pendente"}
        </span>

      </div>

      <div className="resultado-metodo-corpo">

        <div className="resultado-metodo-imagem">

          {concluido && imagem ? (
            <img
              src={imagem}
              alt={`Resultado do método ${metodo}`}
            />
          ) : (
            <div className="resultado-metodo-placeholder">
              {concluido
                ? "Imagem indisponível"
                : "Sem análise"}
            </div>
          )}

        </div>

        <div className="resultado-metodo-conteudo">

          <div className="resultado-metodo-informacoes">

            <span className="resultado-metodo-legenda">
              Taxa de diluição
            </span>

            <div className="resultado-metodo-valor">

              <strong>
                {concluido
                  ? resultado.taxa.toFixed(2).replace(".", ",")
                  : "—"}
              </strong>

              {concluido && <span>%</span>}

            </div>

          </div>

          <div className="resultado-metodo-areas">

            <div className="resultado-metodo-area">

              <div className="resultado-metodo-area-nome">
                <span className="resultado-metodo-cor ar" />

                <span>Área de reforço</span>
              </div>

              <div className="resultado-metodo-area-valor">
                {concluido
                  ? formatarArea(resultado.area_cima)
                  : "—"}

                {concluido && <small>px²</small>}
              </div>

            </div>

            <div className="resultado-metodo-area">

              <div className="resultado-metodo-area-nome">
                <span className="resultado-metodo-cor ab" />

                <span>Área fundida do metal de base</span>
              </div>

              <div className="resultado-metodo-area-valor">
                {concluido
                  ? formatarArea(resultado.area_baixo)
                  : "—"}

                {concluido && <small>px²</small>}
              </div>

            </div>

          </div>

        </div>

      </div>

    </article>
  );
}

export default ResultadoMetodo;