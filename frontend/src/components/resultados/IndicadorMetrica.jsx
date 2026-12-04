import { useState, useId } from "react";
import "./IndicadorMetrica.css";

function IndicadorMetrica({
  titulo,
  valor,
  unidade,
  descricao
}) {
  const [mostrarDescricao, setMostrarDescricao] =
    useState(false);

  const descricaoId = useId();
  const disponivel = valor != null;

  return (
    <article className="indicador-metrica">

      <div className="indicador-metrica-cabecalho">

        <h3 className="indicador-metrica-titulo">
          {titulo}
        </h3>

        <div
          className="indicador-metrica-info"
          onMouseEnter={() => setMostrarDescricao(true)}
          onMouseLeave={() => setMostrarDescricao(false)}
        >

          <button
            type="button"
            className="indicador-metrica-botao"
            aria-label={`Informações sobre ${titulo}`}
            aria-describedby={descricaoId}
            aria-expanded={mostrarDescricao}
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
            id={descricaoId}
            role="tooltip"
            className={`indicador-metrica-tooltip ${
              mostrarDescricao ? "visivel" : ""
            }`}
          >
            {descricao}
          </div>

        </div>

      </div>

      <div className="indicador-metrica-resultado">

        <strong className="indicador-metrica-valor">
          {disponivel
            ? typeof valor === "number"
              ? valor.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })
              : valor
            : "—"}
        </strong>

        {disponivel && unidade && (
          <span className="indicador-metrica-unidade">
            {unidade}
          </span>
        )}

      </div>

    </article>
  );
}

export default IndicadorMetrica;