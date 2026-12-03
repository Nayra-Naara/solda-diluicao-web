import "../styles/formularios.css";
import "./Cadastro.css";
import {cadastrarUsuario} from "../services/auth.js";

import { useState } from "react";

export default function Cadastro({ onVoltar }) {
  const [dados, setDados] = useState({
    nome: "",
    usuario: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (Object.values(dados).some((valor) => !valor.trim())) {
      alert("Preencha todos os campos.");
      return;
    }

    if (dados.senha !== dados.confirmarSenha) {
      alert("As senhas não coincidem.");
      return;
    }

    try {
        const resposta = await cadastrarUsuario(dados);

        alert(resposta.message);

        onVoltar();

    } catch (erro) {
        alert(erro.message);
    }
  }

  return (
    <main className = "main-content">
      <section className = "login-card cadastro-card">
        <h2>CADASTRO</h2>

        <form onSubmit={handleSubmit}>
          <div className = "form-group">
            <label htmlFor = "nome">Nome completo</label>
            <input
              id = "nome"
              name = "nome"
              value = {dados.nome}
              onChange = {handleChange}
              placeholder = "Digite seu nome"
            />
          </div>

          <div className = "form-group">
            <label htmlFor = "novo-usuario">Usuário</label>
            <input
              id = "novo-usuario"
              name = "usuario"
              value = {dados.usuario}
              onChange = {handleChange}
              placeholder = "Crie um usuário"
            />
          </div>

          <div className = "form-group">
            <label htmlFor = "email">E-mail</label>
            <input
              id = "email"
              name = "email"
              type = "email"
              value = {dados.email}
              onChange = {handleChange}
              placeholder = "Digite seu e-mail"
            />
          </div>

          <div className = "form-group">
            <label htmlFor = "nova-senha">Senha</label>
            <input
              id = "nova-senha"
              name = "senha"
              type = "password"
              value = {dados.senha}
              onChange = {handleChange}
              placeholder = "Crie uma senha"
            />
          </div>

          <div className = "form-group">
            <label htmlFor = "confirmar-senha">Confirmar senha</label>
            <input
              id = "confirmar-senha"
              name = "confirmarSenha"
              type = "password"
              value = {dados.confirmarSenha}
              onChange = {handleChange}
              placeholder = "Digite a senha novamente"
            />
          </div>

          <button type = "submit" className="btn-login">
            CADASTRAR
          </button>
        </form>

        <div className = "register-area">
          <p>Já possui uma conta?</p>

          <button
            type = "button"
            className = "btn-register"
            onClick = {onVoltar}
          >
            Voltar para o login
          </button>
        </div>
      </section>
    </main>
  );
}