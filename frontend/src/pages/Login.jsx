import "../styles/formularios.css";
import "./Login.css";

import { useState } from "react";

export default function Login({ onCadastro, onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    if (!usuario.trim() || !senha.trim()) {
      alert("Preencha o usuário e a senha.");
      return;
    }

    onLogin(usuario, senha);
  }

  return (
    <main className = "main-content" id="inicio">
      <section className = "login-card" id="login">
        <h2>LOGIN</h2>

        <form onSubmit = {handleSubmit}>
          <div className = "form-group">
            <label htmlFor = "usuario">Usuário</label>
            <input
              id = "usuario"
              type = "text"
              placeholder = "Digite seu usuário"
              value = {usuario}
              onChange = {(event) => setUsuario(event.target.value)}
              autoComplete = "username"
            />
          </div>

          <div className = "form-group">
            <label htmlFor = "senha">Senha</label>
            <div className = "password-field">
              <input
                id = "senha"
                type = {mostrarSenha ? "text" : "password"}
                placeholder = "Digite sua senha"
                value = {senha}
                onChange = {(event) => setSenha(event.target.value)}
                autoComplete = "current-password"
              />

              <button
                type = "button"
                className = "show-password"
                onClick = {() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>

          <button type = "submit" className="btn-login">
            ENTRAR
          </button>
        </form>

        <div className ="register-area">
          <p>Não possui uma conta?</p>

          <button
            type = "button"
            className = "btn-register"
            onClick = {onCadastro}
          >
            Cadastre-se
          </button>
        </div>
      </section>
    </main>
  );
}
