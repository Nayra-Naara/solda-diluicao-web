import { useState } from "react";

import Header from "./components/Header";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Explicacao from "./pages/Explicacao";
import Galeria from "./pages/Galeria";
import ModosCalculo from "./pages/ModosCalculo";

import "./index.css";

import { loginUsuario } from "./services/auth";

function App() {
  const [tela, setTela] = useState("home");

  //estado de autenticação
  const [autenticado, setAutenticado] = useState(
    () => !!sessionStorage.getItem("token")
  );

  //abre os modos somente para usuários autenticados
  function acessarModos() {
    if (autenticado) {
      setTela("modos");
    } else {
      setTela("login");
    }
  }

  //autenticação pelo backend
  async function handleLogin(usuario, senha) {
    try {
      const resposta = await loginUsuario(usuario, senha);

      sessionStorage.setItem("token", resposta.token);

      setAutenticado(true);

      alert(resposta.message);

      setTela("home");

    } catch (erro) {
      alert(erro.message);
    }
  }

  //sai da sessão
  function sair() {
    sessionStorage.removeItem("token");

    setAutenticado(false);

    setTela("home");
  }

  //seleciona uma modalidade
  function selecionarModalidade(modalidade) {
    if (!autenticado) {
      setTela("login");
      return;
    }

    alert(
      `Modalidade ${modalidade} selecionada. A funcionalidade de cálculo será implementada depois.`
    );
  }

  return (
    <div className = "app">

      <Header
        telaAtual = {tela}
        autenticado = {autenticado}
        onInicio = {() => setTela("home")}
        onModos = {acessarModos}
        onExplicacao = {() => setTela("explicacao")}
        onGaleria = {() => setTela(autenticado ? "galeria" : "login")}
        onLogin = {() => setTela("login")}
        onLogout = {sair}
      />

      {tela === "home" && (
        <Home
          onCalcular = {acessarModos}
          onExplicacao = {() => setTela("explicacao")}
        />
      )}

      {tela === "login" && (
        <Login
          onCadastro = {() => setTela("cadastro")}
          onLogin = {handleLogin}
        />
      )}

      {tela === "cadastro" && (
        <Cadastro
          onVoltar = {() => setTela("login")}
        />
      )}

      {tela === "explicacao" && (
        <Explicacao
          onCalcular = {acessarModos}
        />
      )}

      {tela === "modos" && autenticado && (
        <ModosCalculo
          onSelecionar = {selecionarModalidade}
        />
      )}

      {tela === "galeria" && autenticado && (
        <Galeria />
      )}

    </div>
  );
}

export default App;
