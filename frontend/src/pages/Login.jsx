import "../styles/formularios.css";
import "./Login.css";
import IconeSenha from "../components/IconeSenha.jsx";

import { useState } from "react";

export default function Login({ onCadastro, onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setErro("");

    if (!usuario.trim() || !senha.trim()) {
        setErro("Preencha todos os campos.");
        return;
    }

    try {
        await onLogin(usuario, senha);
    } catch (erro) {
        if (erro instanceof TypeError) {
            setErro("Não foi possível conectar ao servidor.");
        } else {
            setErro(erro.message || "Não foi possível realizar o login.");
        }
    }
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
              onChange={(event) => {
                  setUsuario(event.target.value);
                  setErro("");
              }}
              autoComplete = "username"
              required
              onInvalid={(event) => event.target.setCustomValidity("Preencha o usuário.")}
              onInput={(event) => event.target.setCustomValidity("")}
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
                onChange = {(event) => {
                    setSenha(event.target.value);
                    setErro("");
                }}
                autoComplete = "current-password"
                required
                onInvalid={(event) => event.target.setCustomValidity("Preencha a senha.")}
                onInput={(event) => event.target.setCustomValidity("")}
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              >
                <IconeSenha mostrar={mostrarSenha} />
              </button>
            </div>
          </div>

          {erro && (
              <p className="login-erro" role="alert">
                  {erro}
              </p>
          )}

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
