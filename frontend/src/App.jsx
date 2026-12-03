import { useState } from "react";

import Header from "./components/Header";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Explicacao from "./pages/Explicacao";

import { loginUsuario } from "./services/auth";

function App() {
  const [tela, setTela] = useState("home");

  const [autenticado, setAutenticado] = useState(
    () => !!sessionStorage.getItem("token")
  );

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

  function sair() {
    sessionStorage.removeItem("token");

    setAutenticado(false);

    setTela("home");
  }

  return (
    <div className = "app">

      <Header
        telaAtual = {tela}
        onInicio = {() => setTela("home")}
        onModos = {() => setTela("login")}
        onExplicacao = {() => setTela("explicacao")}
        onGaleria = {() => setTela(autenticado ? "galeria" : "login")}
        onLogin = {() => setTela("login")}
        autenticado = {autenticado}
        onSair = {sair}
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
