import { useState } from "react";

import Header from "./components/Header";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Explicacao from "./pages/Explicacao";
import ModosCalculo from "./pages/ModosCalculo";

import "./index.css";

function App() {
  const [tela, setTela] = useState("home");

  // estado temporário de autenticação
  const [usuarioLogado, setUsuarioLogado] = useState(
    () => sessionStorage.getItem("solda-auth") === "true"
  );

  // abre os modos somente para usuários autenticados
  function acessarModos() {
    if (usuarioLogado) {
      setTela("modos");
    } else {
      setTela("login");
    }
  }

  // executado após o formulário de login
  function entrar(usuario, senha) {
    // autenticação demonstrativa.
    // será substituída pela validação no back-end.
    if (usuario && senha) {
      setUsuarioLogado(true);
      sessionStorage.setItem("solda-auth", "true");
      setTela("modos");
    }
  }

  // sai da sessão
  function sair() {
    setUsuarioLogado(false);
    sessionStorage.removeItem("solda-auth");
    setTela("home");
  }

  // seleciona uma modalidade (mas não tá abrindo ainda)
  function selecionarModalidade(modalidade) {
    if (!usuarioLogado) {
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
        usuarioLogado = {usuarioLogado}
        onInicio = {() => setTela("home")}
        onModos = {acessarModos}
        onExplicacao = {() => setTela("explicacao")}
        onGaleria = {() => setTela("galeria")}
        onLogin = {() => setTela("login")}
        onLogout = {sair}
      />

      {tela === "home" && (
        <Home
          onCalcular = {acessarModos}
        />
      )}

      {tela === "login" && (
        <Login
          onCadastro = {() => setTela("cadastro")}
          onLogin = {entrar}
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

      {tela === "modos" && usuarioLogado && (
        <ModosCalculo
          onSelecionar = {selecionarModalidade}
        />
      )}

      {tela === "galeria" && (
        <main className = "main-content">
          <h2>Galeria</h2>
          <p>Em breve, você poderá visualizar as macrografias.</p>
        </main>
      )}

    </div>
  );
}

export default App;
