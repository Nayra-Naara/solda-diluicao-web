import { useState } from "react";

import Header from "./components/Header";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Explicacao from "./pages/Explicacao";

function App() {
  const [tela, setTela] = useState("home");

  function handleLogin(usuario, senha) {
    alert(
      `Olá, ${usuario}! A autenticação ainda precisa ser conectada ao back-end.`
    );
  }

  function sair() {
    setTela("home");
  }

  return (
    <div className = "app">

      <Header
        telaAtual = {tela}
        onInicio = {() => setTela("home")}
        onModos = {() => setTela("login")}
        onExplicacao = {() => setTela("explicacao")}
        onGaleria = {() => setTela("galeria")}
        onLogin = {() => setTela("login")}
      />

      {tela === "home" && (
        <Home
          onCalcular = {() => setTela("login")}
          onExplicacao={() => setTela("explicacao")}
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
          onCalcular = {() => setTela("login")}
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
