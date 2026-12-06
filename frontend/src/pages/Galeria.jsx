import { useEffect, useRef, useState } from "react";

import {
  listarImagens,
  carregarImagem,
  salvarImagem,
  renomearImagem,
  deletarImagem
} from "../services/image";

import { listarAnalises } from "../services/dilution";

import "./Galeria.css";


const METODOS = [
  { id: "manual", nome: "Manual" },
  { id: "semiautomatico", nome: "Semiautomático" },
  { id: "automatico", nome: "Automático" }
];


export default function Galeria({ token, onAbrirHistorico }) {

  // Estados da galeria
  const [soldas, setSoldas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [erroUpload, setErroUpload] = useState("");
  const [atualizacao, setAtualizacao] = useState(0);

  // Estados dos filtros
  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [metodosSelecionados, setMetodosSelecionados] = useState([]);

  // Estados do menu e dos modais
  const [menuAberto, setMenuAberto] = useState(null);
  const [modal, setModal] = useState(null);
  const [soldaSelecionada, setSoldaSelecionada] = useState(null);
  const [arquivoSelecionado, setArquivoSelecionado] = useState(null);
  const [nomeExibicao, setNomeExibicao] = useState("");
  const [processando, setProcessando] = useState(false);
  const [erroModal, setErroModal] = useState("");

  const inputImagem = useRef(null);


  // Carregar imagens e análises do backend
  useEffect(() => {

    let ativo = true;
    const urlsCriadas = [];

    async function carregarGaleria() {

      setCarregando(true);
      setErro("");
      setSoldas([]);

      try {

        if (!token) {
          throw new Error("Usuário não autenticado.");
        }

        const imagens = await listarImagens(token);

        const imagensCompletas = await Promise.all(

          imagens.map(async (imagem) => {

            const [resultadoImagem, resultadoAnalises] =
              await Promise.allSettled([
                carregarImagem(imagem.id, token),
                listarAnalises(imagem.id, token)
              ]);

            let url = null;

            if (resultadoImagem.status === "fulfilled") {

              url = resultadoImagem.value;

              if (ativo) {
                urlsCriadas.push(url);
              } else {
                URL.revokeObjectURL(url);
              }
            }

            const analises =
              resultadoAnalises.status === "fulfilled" &&
              Array.isArray(resultadoAnalises.value)
                ? resultadoAnalises.value
                : null;

            return {
              ...imagem,

              url,

              metodos: analises !== null
                ? [...new Set(
                    analises.map((analise) => analise.metodo)
                  )]
                : null
            };

          })

        );

        if (ativo) {
          setSoldas(imagensCompletas);
        }

      } catch (erro) {

        if (ativo) {
          setErro(
            erro.message || "Não foi possível carregar a galeria."
          );
        }

      } finally {

        if (ativo) {
          setCarregando(false);
        }

      }
    }

    carregarGaleria();

    return () => {

      ativo = false;

      urlsCriadas.forEach((url) => {
        URL.revokeObjectURL(url);
      });

    };

  }, [token, atualizacao]);


  // Fechar menu ao clicar fora
  useEffect(() => {

    function fecharMenu(evento) {

      if (!evento.target.closest(".galeria-card-menu")) {
        setMenuAberto(null);
      }

    }

    document.addEventListener("pointerdown", fecharMenu);

    return () => {
      document.removeEventListener("pointerdown", fecharMenu);
    };

  }, []);


  // Atualizar galeria
  function atualizarGaleria() {

    setAtualizacao((anterior) => anterior + 1);

  }


  // Filtrar imagens
  const soldasFiltradas = soldas.filter((solda) => {

    const statusCorresponde =
      filtroStatus === "todas" ||
      solda.metodos?.length === 0;

    const metodosCorrespondem =
      metodosSelecionados.length === 0 ||
      metodosSelecionados.every((metodo) =>
        solda.metodos?.includes(metodo)
      );

    return statusCorresponde && metodosCorrespondem;

  });


  // Alternar filtro por método
  function alternarMetodo(metodo) {

    setMetodosSelecionados((atuais) =>

      atuais.includes(metodo)
        ? atuais.filter((item) => item !== metodo)
        : [...atuais, metodo]

    );

  }


  // Selecionar nova imagem
  function adicionarImagem(evento) {

    const arquivo = evento.target.files?.[0];

    evento.target.value = "";

    if (!arquivo) return;

    setErroUpload("");

    if (!arquivo.type.startsWith("image/")) {
      setErroUpload("Selecione um arquivo de imagem válido.");
      return;
    }

    setArquivoSelecionado(arquivo);

    setNomeExibicao(
      arquivo.name.replace(/\.[^/.]+$/, "")
    );

    setErroModal("");
    setModal("adicionar");

  }


  // Abrir modal de renomeação
  function solicitarRenomeacao(solda) {

    setSoldaSelecionada(solda);
    setNomeExibicao(solda.nome_exibicao);
    setMenuAberto(null);
    setErroModal("");
    setModal("renomear");

  }


  // Abrir modal de exclusão
  function solicitarExclusao(solda) {

    setSoldaSelecionada(solda);
    setMenuAberto(null);
    setErroModal("");
    setModal("deletar");

  }


  // Fechar modal
  function fecharModal() {

    if (processando) return;

    setModal(null);
    setSoldaSelecionada(null);
    setArquivoSelecionado(null);
    setNomeExibicao("");
    setErroModal("");

  }


  // Confirmar operação
  async function confirmarOperacao(evento) {

    evento.preventDefault();

    if (processando || !modal) return;

    const nome = nomeExibicao.trim();

    if (modal !== "deletar" && !nome) {

      setErroModal("Informe um nome para a imagem.");

      return;

    }

    setProcessando(true);
    setErroModal("");

    try {

      // Salvar nova imagem
      if (modal === "adicionar") {

        await salvarImagem(
          arquivoSelecionado,
          nome,
          token
        );

        setFiltroStatus("todas");
        setMetodosSelecionados([]);

      }


      // Renomear imagem
      else if (modal === "renomear") {

        await renomearImagem(
          soldaSelecionada.id,
          nome,
          token
        );

      }


      // Deletar imagem
      else if (modal === "deletar") {

        await deletarImagem(
          soldaSelecionada.id,
          token
        );

      }


      // Limpar estados
      setModal(null);
      setSoldaSelecionada(null);
      setArquivoSelecionado(null);
      setNomeExibicao("");

      atualizarGaleria();

    } catch (erro) {

      setErroModal(
        erro.message || "Não foi possível realizar a operação."
      );

    } finally {

      setProcessando(false);

    }

  }


  // Abrir histórico da imagem
  function abrirHistorico(solda) {

    if (onAbrirHistorico) {

      onAbrirHistorico(solda);

    }

  }


  return (

    <main className="galeria-page">

      <div className="galeria-container">

        <h2 className="galeria-titulo">
          Galeria
        </h2>


        {/* Filtros por status */}

        <div className="galeria-status-filtros">

          <button
            className={`filtro-status ${
              filtroStatus === "todas" ? "selecionado" : ""
            }`}
            onClick={() => setFiltroStatus("todas")}
          >
            Todas
          </button>

          <button
            className={`filtro-status ${
              filtroStatus === "nao-calculadas"
                ? "selecionado"
                : ""
            }`}
            onClick={() => setFiltroStatus("nao-calculadas")}
          >
            Não analisadas
          </button>

        </div>


        {/* Filtros por método */}

        <p className="galeria-instrucao">
          Filtrar por método de cálculo:
        </p>

        <div className="galeria-metodos">

          {METODOS.map((metodo) => (

            <button
              key={metodo.id}
              className={`filtro-metodo ${
                metodosSelecionados.includes(metodo.id)
                  ? "selecionado"
                  : ""
              }`}
              onClick={() => alternarMetodo(metodo.id)}
            >
              {metodo.nome}
            </button>

          ))}

        </div>


        {/* Upload de imagens */}

        <div className="galeria-acoes">

          <button
            className="botao-adicionar-imagem"
            onClick={() => inputImagem.current?.click()}
            disabled={carregando || processando}
          >
            + Adicionar imagem
          </button>

          <input
            ref={inputImagem}
            type="file"
            accept="image/*"
            onChange={adicionarImagem}
            hidden
          />

        </div>

        {erroUpload && (
          <p className="galeria-modal-erro" role="alert">
            {erroUpload}
          </p>
        )}

        {/* Estado de carregamento */}

        {carregando && (

          <p className="galeria-vazia">
            Carregando imagens...
          </p>

        )}


        {/* Mensagem de erro */}

        {erro && (

          <div className="galeria-erro" role="alert">

            <p>{erro}</p>

            <button onClick={atualizarGaleria}>
              Tentar novamente
            </button>

          </div>

        )}


        {/* Cards das imagens */}

        {!carregando && !erro && (

          <div className="galeria-cards">

            {soldasFiltradas.map((solda) => (

              <div
                className="galeria-card-wrapper"
                key={solda.id}
              >

                <button
                  className="galeria-card"
                  onClick={() => abrirHistorico(solda)}
                >

                  {solda.url ? (

                    <img
                      src={solda.url}
                      alt={`Imagem de ${solda.nome_exibicao}`}
                      className="galeria-card-imagem"
                    />

                  ) : (

                    <div className="galeria-card-placeholder">
                      Imagem indisponível
                    </div>

                  )}

                  <div className="galeria-card-conteudo">

                    <h3>{solda.nome_exibicao}</h3>

                    <p>

                      {solda.metodos === null
                        ? "Análises indisponíveis"
                        : solda.metodos.length === 0
                          ? "Não analisada"
                          : `${solda.metodos.length}/3 métodos`
                      }

                    </p>

                  </div>

                </button>


                {/* Menu de três pontinhos */}

                <div className="galeria-card-menu">

                  <button
                    type="button"
                    className="galeria-menu-botao"
                    aria-label="Opções da imagem"
                    aria-expanded={menuAberto === solda.id}
                    onClick={() => setMenuAberto(
                      menuAberto === solda.id
                        ? null
                        : solda.id
                    )}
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


                  {menuAberto === solda.id && (

                    <div className="galeria-menu-opcoes">

                      <button
                        type="button"
                        className="galeria-menu-renomear"
                        onClick={() => solicitarRenomeacao(solda)}
                      >
                        Renomear imagem
                      </button>

                      <button
                        type="button"
                        className="galeria-menu-deletar"
                        onClick={() => solicitarExclusao(solda)}
                      >
                        Excluir imagem
                      </button>

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>

        )}


        {/* Galeria vazia */}

        {!carregando &&
          !erro &&
          soldasFiltradas.length === 0 && (

            <p className="galeria-vazia">
              {soldas.length === 0
                ? "Nenhuma imagem cadastrada. Adicione uma imagem para iniciar a análise."
                : "Nenhuma imagem corresponde aos filtros selecionados."}
            </p>

        )}

      </div>


      {/* Modal de gerenciamento de imagens */}

      {modal && (

        <div
          className="galeria-modal-overlay"
          onClick={fecharModal}
        >

          <form
            className="galeria-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="galeria-modal-titulo"
            onClick={(evento) => evento.stopPropagation()}
            onSubmit={confirmarOperacao}
          >

            <h2 id="galeria-modal-titulo">

              {modal === "adicionar" && "Adicionar imagem"}

              {modal === "renomear" && "Renomear imagem"}

              {modal === "deletar" && "Deletar imagem"}

            </h2>


            {/* Campo para adicionar ou renomear */}

            {modal !== "deletar" && (

              <div className="galeria-modal-campo">

                {modal === "adicionar" && (

                  <p className="galeria-modal-arquivo">
                    Arquivo: {arquivoSelecionado?.name}
                  </p>

                )}

                <label htmlFor="nome-exibicao">
                  Nome da imagem
                </label>

                <input
                  id="nome-exibicao"
                  type="text"
                  value={nomeExibicao}
                  onChange={(evento) =>
                    setNomeExibicao(evento.target.value)
                  }
                  placeholder="Informe o nome da imagem"
                  disabled={processando}
                  autoFocus
                  required
                />

              </div>

            )}


            {/* Confirmação de exclusão */}

            {modal === "deletar" && (

              <>

                <p>
                  Tem certeza de que deseja excluir a imagem{" "}
                  <strong>
                    {soldaSelecionada?.nome_exibicao}
                  </strong>?
                </p>

                <p className="galeria-modal-aviso">
                  Esta ação não poderá ser desfeita.
                  Todas as análises associadas à imagem
                  também serão excluídas.
                </p>

              </>

            )}


            {/* Mensagem de erro */}

            {erroModal && (

              <p className="galeria-modal-erro" role="alert">
                {erroModal}
              </p>

            )}


            {/* Botões do modal */}

            <div className="galeria-modal-acoes">

              <button
                type="button"
                className="galeria-modal-cancelar"
                onClick={fecharModal}
                disabled={processando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="galeria-modal-confirmar"
                disabled={processando}
              >

                {processando
                  ? "Processando..."
                  : modal === "deletar"
                    ? "Excluir"
                    : "Salvar"
                }

              </button>

            </div>

          </form>

        </div>

      )}

    </main>

  );

}