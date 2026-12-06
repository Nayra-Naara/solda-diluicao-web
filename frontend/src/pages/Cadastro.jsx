import "../styles/formularios.css";
import "./Cadastro.css";
import { cadastrarUsuario } from "../services/auth.js";
import IconeSenha from "../components/IconeSenha.jsx";

import { useState } from "react";


export default function Cadastro({ onVoltar }) {

  const [dados, setDados] = useState({
    nome: "",
    usuario: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  const [erro, setErro] = useState("");


  function handleChange(event) {

    const { name, value } = event.target;

    event.target.setCustomValidity("");

    setErro("");

    if (name === "senha" || name === "confirmarSenha") {
      document
        .getElementById("confirmar-senha")
        .setCustomValidity("");
    }

    setDados((anterior) => ({
      ...anterior,
      [name]: value,
    }));

  }


  async function handleSubmit(event) {

    event.preventDefault();

    setErro("");

    const formulario = event.currentTarget;


    // Verificar campos preenchidos apenas com espaços

    const campoVazio = Object.keys(dados).find(
      (campo) => !dados[campo].trim()
    );

    if (campoVazio) {

      const campo = formulario.elements.namedItem(campoVazio);

      campo.setCustomValidity("Preencha este campo.");
      campo.reportValidity();

      return;

    }


    // Verificar se as senhas coincidem

    if (dados.senha !== dados.confirmarSenha) {

      const campo = formulario.elements.namedItem("confirmarSenha");

      campo.setCustomValidity("As senhas não coincidem.");
      campo.reportValidity();

      return;

    }


    // Realizar cadastro

    try {

      await cadastrarUsuario(dados);

      onVoltar();

    } catch (erro) {

      const mensagem = erro.message || "Não foi possível realizar o cadastro.";

      const mensagemNormalizada = mensagem.toLowerCase();


      // Erro relacionado ao usuário

      if (mensagemNormalizada.includes("usuário") &&
          mensagemNormalizada.includes("cadastrad")) {

        const campo = formulario.elements.namedItem("usuario");

        campo.setCustomValidity(mensagem);
        campo.reportValidity();

      }


      // Erro relacionado ao e-mail

      else if (
        mensagemNormalizada.includes("email") ||
        mensagemNormalizada.includes("e-mail")
      ) {

        const campo = formulario.elements.namedItem("email");

        campo.setCustomValidity(mensagem);
        campo.reportValidity();

      }


      // Demais erros

      else {

        setErro(mensagem);

      }

    }

  }


  return (

    <main className="main-content">

      <section className="login-card cadastro-card">

        <h2>CADASTRO</h2>

        <form onSubmit={handleSubmit}>


          {/* Nome completo */}

          <div className="form-group">

            <label htmlFor="nome">Nome completo</label>

            <input
              id="nome"
              name="nome"
              value={dados.nome}
              onChange={handleChange}
              placeholder="Digite seu nome"
              autoComplete="name"
              required
              onInvalid={(event) => {
                if (event.target.validity.valueMissing) {
                  event.target.setCustomValidity("Preencha seu nome.");
                }
              }}
            />

          </div>


          {/* Usuário */}

          <div className="form-group">

            <label htmlFor="novo-usuario">Usuário</label>

            <input
              id="novo-usuario"
              name="usuario"
              value={dados.usuario}
              onChange={handleChange}
              placeholder="Crie um usuário"
              autoComplete="username"
              required
              onInvalid={(event) => {
                if (event.target.validity.valueMissing) {
                  event.target.setCustomValidity("Preencha seu usuário.");
                }
              }}
            />

          </div>


          {/* E-mail */}

          <div className="form-group">

            <label htmlFor="email">E-mail</label>

            <input
              id="email"
              name="email"
              type="email"
              value={dados.email}
              onChange={handleChange}
              placeholder="Digite seu e-mail"
              autoComplete="email"
              required
              onInvalid={(event) => {
                if (event.target.validity.valueMissing) {
                  event.target.setCustomValidity("Preencha seu e-mail.");
                } else if (event.target.validity.typeMismatch) {
                  event.target.setCustomValidity("Digite um e-mail válido.");
                }
              }}
            />

          </div>


          {/* Senha */}

          <div className="form-group">

            <label htmlFor="nova-senha">Senha</label>

            <div className="password-field">

              <input
                id="nova-senha"
                name="senha"
                type={mostrarSenha ? "text" : "password"}
                value={dados.senha}
                onChange={handleChange}
                placeholder="Crie uma senha"
                autoComplete="new-password"
                required
                onInvalid={(event) => {
                  if (event.target.validity.valueMissing) {
                    event.target.setCustomValidity("Preencha sua senha.");
                  }
                }}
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


          {/* Confirmação de senha */}

          <div className="form-group">

            <label htmlFor="confirmar-senha">
              Confirmar senha
            </label>

            <div className="password-field">

              <input
                id="confirmar-senha"
                name="confirmarSenha"
                type={mostrarConfirmacao ? "text" : "password"}
                value={dados.confirmarSenha}
                onChange={handleChange}
                placeholder="Digite a senha novamente"
                autoComplete="new-password"
                required
                onInvalid={(event) => {
                  if (event.target.validity.valueMissing) {
                    event.target.setCustomValidity("Confirme sua senha.");
                  }
                }}
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setMostrarConfirmacao(!mostrarConfirmacao)}
                aria-label={
                  mostrarConfirmacao
                    ? "Ocultar confirmação de senha"
                    : "Mostrar confirmação de senha"
                }
              >
                <IconeSenha mostrar={mostrarConfirmacao} />
              </button>

            </div>

          </div>


          {/* Mensagem de erro da solicitação */}

          {erro && (
            <p className="cadastro-erro" role="alert">
              {erro}
            </p>
          )}


          {/* Botão de cadastro */}

          <button type="submit" className="btn-login">

            CADASTRAR

          </button>

        </form>


        {/* Retorno ao login */}

        <div className="register-area">

          <p>Já possui uma conta?</p>

          <button
            type="button"
            className="btn-register"
            onClick={onVoltar}
          >

            Voltar para o login

          </button>

        </div>

      </section>

    </main>

  );

}