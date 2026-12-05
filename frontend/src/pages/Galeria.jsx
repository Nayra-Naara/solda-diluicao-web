import { useEffect, useMemo, useRef, useState } from "react";
import "./Galeria.css";

const METODOS = ["Manual", "Semiautomático", "Automático"];

function carregarSoldas() {
  try {
    return JSON.parse(localStorage.getItem("soldasGaleria")) || [];
  } catch {
    return [];
  }
}

export default function Galeria({ onAbrirHistorico }) {
  const [soldas, setSoldas] = useState(carregarSoldas);
  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [metodosSelecionados, setMetodosSelecionados] = useState([]);
  const inputImagem = useRef(null);

  useEffect(() => {
    localStorage.setItem("soldasGaleria", JSON.stringify(soldas));
  }, [soldas]);

  const proximoNumero = useMemo(() => {
    return soldas.reduce((maior, solda) => {
      const numero = Number(solda.id);
      return Number.isFinite(numero) ? Math.max(maior, numero) : maior;
    }, 0) + 1;
  }, [soldas]);

  const soldasFiltradas = soldas.filter((solda) => {
    const statusCorresponde =
      filtroStatus === "todas" || solda.metodos.length === 0;

    const metodosCorrespondem =
      metodosSelecionados.length === 0 ||
      metodosSelecionados.every((metodo) =>
        solda.metodos.includes(metodo)
      );

    return statusCorresponde && metodosCorrespondem;
  });

  function alternarMetodo(metodo) {
    setMetodosSelecionados((atuais) =>
      atuais.includes(metodo)
        ? atuais.filter((item) => item !== metodo)
        : [...atuais, metodo]
    );
  }

  function adicionarImagem(event) {
    const arquivo = event.target.files?.[0];

    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
      alert("Selecione um arquivo de imagem.");
      event.target.value = "";
      return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
      const novaSolda = {
        id: proximoNumero,
        nome: `Solda ${String(proximoNumero).padStart(3, "0")}`,
        imagem: leitor.result,
        metodos: [],
      };

      setSoldas((atuais) => [...atuais, novaSolda]);
      setFiltroStatus("todas");
      setMetodosSelecionados([]);
    };

    leitor.readAsDataURL(arquivo);
    event.target.value = "";
  }

  function abrirHistorico(solda) {
    if (onAbrirHistorico) {
      onAbrirHistorico(solda);
    } else {
      alert(`Histórico de ${solda.nome} será implementado posteriormente.`);
    }
  }

  return (
    <main className = "galeria-page">
      <div className = "galeria-container">

        <h2 className = "galeria-titulo">Galeria</h2>

        <div className = "galeria-status-filtros">
          <button
            className = {`filtro-status ${
              filtroStatus === "todas" ? "selecionado" : ""
            }`}
            onClick = {() => setFiltroStatus("todas")}
          >
            Todas
          </button>

          <button
            className = {`filtro-status ${
              filtroStatus === "nao-calculadas" ? "selecionado" : ""
            }`}
            onClick = {() => setFiltroStatus("nao-calculadas")}
          >
            Não calculadas
          </button>
        </div>

        <p className = "galeria-instrucao">
          Selecionar métodos para combinar filtros:
        </p>

        <div className = "galeria-metodos">
          {METODOS.map((metodo) => (
            <button
              key = {metodo}
              className = {`filtro-metodo ${
                metodosSelecionados.includes(metodo) ? "selecionado" : ""
              }`}
              onClick = {() => alternarMetodo(metodo)}
            >
              {metodo}
            </button>
          ))}
        </div>

        <div className = "galeria-acoes">
          <button
            className = "botao-adicionar-imagem"
            onClick = {() => inputImagem.current?.click()}
          >
            + Adicionar imagem
          </button>

          <input
            ref = {inputImagem}
            type = "file"
            accept = "image/*"
            onChange = {adicionarImagem}
            hidden
          />
        </div>

        <div className = "galeria-cards">
          {soldasFiltradas.map((solda) => (
            <button
              className = "galeria-card"
              key = {solda.id}
              onClick = {() => abrirHistorico(solda)}
            >
              <img
                src = {solda.imagem}
                alt = {`Imagem de ${solda.nome}`}
                className = "galeria-card-imagem"
              />

              <div className = "galeria-card-conteudo">
                <h3>{solda.nome}</h3>

                <p>
                  {solda.metodos.length === 0
                    ? "Não calculada"
                    : `${solda.metodos.length}/3 métodos`}
                </p>
              </div>
            </button>
          ))}
        </div>

        {soldasFiltradas.length === 0 && (
          <p className = "galeria-vazia">
            Nenhuma solda encontrada. Adicione uma imagem para começar.
          </p>
        )}

      </div>
    </main>
  );
}