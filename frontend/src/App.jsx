import { useEffect, useRef, useState } from "react";

import Header from "./components/Header";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Explicacao from "./pages/Explicacao";
import Galeria from "./pages/Galeria";
import ModosCalculo from "./pages/ModosCalculo";

import Manual from "./pages/Manual";
import Semiautomatico from "./pages/Semiautomatico";
import Automatico from "./pages/Automatico";

import ResultadoCalculo from "./pages/ResultadoCalculo";
import Resultados from "./pages/Resultados";

import { loginUsuario } from "./services/auth";
import { carregarImagem } from "./services/image";

import {
  listarAnalises,
  carregarImagemProcessada
} from "./services/dilution";

import "./index.css";


function App() {

  // Estado de navegação
  const [tela, setTela] = useState("home");


  // Estado de autenticação
  const [token, setToken] = useState(
    () => sessionStorage.getItem("token")
  );

  const autenticado = !!token;


  // Estados dos cálculos
  const [modalidade, setModalidade] = useState(null);
  const [imagem, setImagem] = useState(null);
  const [resultado, setResultado] = useState(null);


  // Estados do histórico de resultados
  const [resultados, setResultados] = useState([]);
  const [imagensProcessadas, setImagensProcessadas] = useState({});


  // Estados de carregamento
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");


  // Controle das URLs temporárias
  const urlsTemporarias = useRef([]);

  function registrarUrl(url) {

    if (url) {
      urlsTemporarias.current.push(url);
    }

    return url;
  }

  function liberarUrls() {

    urlsTemporarias.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    urlsTemporarias.current = [];
  }

  useEffect(() => {
    return () => liberarUrls();
  }, []);


  // Limpar estados das análises
  function limparCalculos() {

    liberarUrls();

    setModalidade(null);
    setImagem(null);
    setResultado(null);
    setResultados([]);
    setImagensProcessadas({});
    setErro("");

  }


  // Voltar para a página inicial
  function acessarInicio() {

    limparCalculos();
    setTela("home");

  }


  // Abrir os modos de cálculo
  function acessarModos() {

    limparCalculos();

    if (autenticado) {
      setTela("modos");
    } else {
      setTela("login");
    }

  }


  // Abrir galeria
  function acessarGaleria() {

    limparCalculos();

    if (autenticado) {
      setTela("galeria");
    } else {
      setTela("login");
    }

  }


  // Autenticação pelo backend
  async function handleLogin(usuario, senha) {

    try {

      const resposta = await loginUsuario(usuario, senha);

      sessionStorage.setItem("token", resposta.token);

      setToken(resposta.token);

      alert(resposta.message);

      setTela("home");

    } catch (erro) {

      alert(erro.message);

    }

  }


  // Encerrar sessão
  function sair() {

    sessionStorage.removeItem("token");

    setToken(null);

    limparCalculos();

    setTela("home");

  }


  // Selecionar modalidade de cálculo
  function selecionarModalidade(metodo) {

    if (!autenticado) {

      setTela("login");

      return;

    }

    limparCalculos();

    setModalidade(metodo);

    setTela(metodo);

  }


  // Receber resultado de um cálculo
  function handleCalculoConcluido(
    resultadoCalculo,
    imagemCalculo
  ) {

    setResultado(resultadoCalculo);

    setImagem(imagemCalculo);

    setTela("resultado-calculo");

  }


  // Realizar outro cálculo
  function novoCalculo() {

    if (modalidade) {

      selecionarModalidade(modalidade);

    } else {

      acessarModos();

    }

  }


  // Abrir histórico de análises
  async function abrirHistorico(imagemSelecionada) {

    if (!imagemSelecionada?.id) {

      alert("Não foi possível identificar a imagem.");

      return;

    }

    liberarUrls();

    setCarregando(true);
    setErro("");

    setResultados([]);
    setImagensProcessadas([]);

    setImagem({
      id: imagemSelecionada.id,
      nome_exibicao: imagemSelecionada.nome_exibicao
    });

    setTela("resultados");


    try {

      // Carregar imagem original e análises
      const [urlOriginal, analises] = await Promise.all([

        carregarImagem(imagemSelecionada.id, token),

        listarAnalises(imagemSelecionada.id, token)

      ]);


      registrarUrl(urlOriginal);

      setImagem({

        ...imagemSelecionada,

        url: urlOriginal

      });

      setResultados(analises);


      // Carregar as imagens processadas
      const imagens = {};


      await Promise.all(

        analises.map(async (analise) => {

          const nomeArquivo = analise.metodo === "manual"
            ? "02_areas.png"
            : "05_areas.png";

          try {

              const url = await carregarImagemProcessada(
                  imagemSelecionada.id,
                  analise.metodo,
                  nomeArquivo,
                  token
              );

              imagens[analise.metodo] = registrarUrl(url);

          } catch (erro) {

              // Compatibilidade com análises manuais antigas
              if (analise.metodo === "manual") {

                  try {

                      const url = await carregarImagemProcessada(
                          imagemSelecionada.id,
                          "manual",
                          "01_desenho_manual.png",
                          token
                      );

                      imagens.manual = registrarUrl(url);

                  } catch (erroAntigo) {

                      console.error(erroAntigo);

                  }

              } else {

                  console.error(
                      "Erro ao carregar imagem processada:",
                      analise.metodo,
                      erro
                  );

              }
          }

        })

      );


      setImagensProcessadas(imagens);


    } catch (erro) {

      setErro(
        erro.message ||
        "Não foi possível carregar os resultados."
      );

    } finally {

      setCarregando(false);

    }

  }


  // Atualizar histórico após exclusão de uma análise
  function handleAnaliseDeletada(analise) {

    setResultados((anteriores) =>

      anteriores.filter(
        (item) => item.id !== analise.id
      )

    );


    setImagensProcessadas((anteriores) => {

      const atualizadas = { ...anteriores };

      delete atualizadas[analise.metodo];

      return atualizadas;

    });

  }


  return (

    <div className="app">


      {/* Cabeçalho */}

      <Header

        telaAtual={tela}

        autenticado={autenticado}

        onInicio={acessarInicio}

        onModos={acessarModos}

        onExplicacao={() => setTela("explicacao")}

        onGaleria={acessarGaleria}

        onLogin={() => setTela("login")}

        onLogout={sair}

      />


      {/* Página inicial */}

      {tela === "home" && (

        <Home

          onCalcular={acessarModos}

          onExplicacao={() => setTela("explicacao")}

        />

      )}


      {/* Login */}

      {tela === "login" && (

        <Login

          onCadastro={() => setTela("cadastro")}

          onLogin={handleLogin}

        />

      )}


      {/* Cadastro */}

      {tela === "cadastro" && (

        <Cadastro

          onVoltar={() => setTela("login")}

        />

      )}


      {/* Explicação */}

      {tela === "explicacao" && (

        <Explicacao

          onCalcular={acessarModos}

        />

      )}


      {/* Modos de cálculo */}

      {tela === "modos" && autenticado && (

        <ModosCalculo

          onSelecionar={selecionarModalidade}

        />

      )}


      {/* Galeria */}

      {tela === "galeria" && autenticado && (

        <Galeria

          token={token}

          onAbrirHistorico={abrirHistorico}

        />

      )}


      {/* Cálculo manual */}

      {tela === "manual" && autenticado && (

          <Manual
              token={token}
              onVoltar={acessarModos}
              onCalculoConcluido={handleCalculoConcluido}
          />

      )}


      {/* Cálculo semiautomático */}

      {tela === "semiautomatico" && autenticado && (

          <Semiautomatico
              token={token}
              onVoltar={acessarModos}
              onCalculoConcluido={handleCalculoConcluido}
          />

      )}


      {/* Cálculo automático */}

      {tela === "automatico" && autenticado && (

          <Automatico
              token={token}
              onVoltar={acessarModos}
              onCalculoConcluido={handleCalculoConcluido}
          />

      )}


      {/* Resultado imediato do cálculo */}

      {tela === "resultado-calculo" && autenticado && (

        <ResultadoCalculo

          resultado={resultado}

          imagem={imagem}

          metodo={modalidade}

          token={token}

          onNovoCalculo={novoCalculo}

          onVerResultados={() => abrirHistorico(imagem)}

          onVoltar={acessarModos}

        />

      )}


      {/* Histórico de resultados */}

      {tela === "resultados" && autenticado && (

        <>

          {carregando ? (

            <div style={{

              padding: "40px",

              textAlign: "center"

            }}>

              Carregando resultados...

            </div>

          ) : erro ? (

            <div style={{

              padding: "40px",

              textAlign: "center"

            }}>

              <p>{erro}</p>

              <button

                onClick={() => abrirHistorico(imagem)}

              >

                Tentar novamente

              </button>

              <button onClick={acessarGaleria}>

                Voltar para a galeria

              </button>

            </div>

          ) : (

            <Resultados
              imagem={imagem}
              resultados={resultados}
              imagensProcessadas={imagensProcessadas}
              token={token}
              onVoltar={acessarGaleria}
              onAnaliseDeletada={handleAnaliseDeletada}
            />

          )}

        </>

      )}


    </div>

  );

}

export default App;