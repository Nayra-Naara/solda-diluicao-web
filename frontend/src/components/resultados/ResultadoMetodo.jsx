import { useState, useEffect, useRef } from "react";

import "./ResultadoMetodo.css";

function formatarArea(valor) {
  return valor.toLocaleString("pt-BR", {
    maximumFractionDigits: 2
  });
}

function ResultadoMetodo({
  metodo,
  resultado,
  imagem,
  onDeletar,
  deletando = false
}) {

  const concluido = resultado != null;

  const [menuAberto, setMenuAberto] = useState(false);

  const menuRef = useRef(null);

  // Fechar o menu ao clicar fora
  useEffect(() => {

    if (!menuAberto) return;

    function fecharMenu(evento) {

      if (
        menuRef.current &&
        !menuRef.current.contains(evento.target)
      ) {
        setMenuAberto(false);
      }
    }

    document.addEventListener("pointerdown", fecharMenu);

    return () => {
      document.removeEventListener("pointerdown", fecharMenu);
    };

  }, [menuAberto]);


  // Solicitar exclusão da análise
  function solicitarExclusao() {

    setMenuAberto(false);

    onDeletar(resultado);
  }


  return (
    <article className="resultado-metodo">

      <div className="resultado-metodo-cabecalho">

        <h3>{metodo}</h3>

        <div className="resultado-metodo-acoes">

          <span
            className={`resultado-metodo-status ${
              concluido ? "concluido" : "pendente"
            }`}
          >
            {concluido ? "Concluído" : "Pendente"}
          </span>

          {/* Menu de opções */}
          {concluido && onDeletar && (

            <div
              className="resultado-metodo-menu"
              ref={menuRef}
            >

              <button
                type="button"
                className="resultado-metodo-menu-botao"
                onClick={() => setMenuAberto(!menuAberto)}
                aria-label={`Opções do método ${metodo}`}
                aria-expanded={menuAberto}
                title="Opções"
                disabled={deletando}
              >

                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="19" cy="12" r="1.8" />
                </svg>

              </button>

              {menuAberto && (

                <div className="resultado-metodo-menu-opcoes">

                  <button
                    type="button"
                    className="resultado-metodo-deletar"
                    onClick={solicitarExclusao}
                    disabled={deletando}
                  >

                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M5 6l1 14h12l1-14" />
                      <path d="M10 10v6" />
                      <path d="M14 10v6" />
                    </svg>

                    Deletar análise

                  </button>

                </div>

              )}

            </div>

          )}

        </div>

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