import "./Header.css";

export default function Header({
  telaAtual,
  usuarioLogado,
  onInicio,
  onModos,
  onExplicacao,
  onGaleria,
  onLogin,
  onLogout,
}) {
  return (
    <header className = "header">

      {/* Identidade visual */}
      <div className = "header-logo">

        <div className = "logo-symbol">
          <span></span>
          <span></span>
        </div>

        <h1>Solda</h1>

        <div className = "logo-divider"></div>

        <span className = "logo-description">
          TAXA DE SOLDAGEM
        </span>

      </div>

      {/*navegação principal*/}
      <nav className = "header-nav">

        <button
          className = {`nav-home ${telaAtual === "home" ? "nav-active" : ""}`}
          onClick = {onInicio}
        >
          Início
        </button>

        <button
          className = {`nav-home ${telaAtual === "modos" ? "nav-active" : ""}`}
          onClick = {onModos}
        >
          Modos de cálculo
        </button>

        <button
          className = {`nav-home ${telaAtual === "explicacao" ? "nav-active" : ""}`}
          onClick = {onExplicacao}
        >
          Entender cálculo
        </button>

        <button
          className = {`nav-home ${telaAtual === "galeria" ? "nav-active" : ""}`}
          onClick = {onGaleria}
        >
          Galeria
        </button>

        {/*botão de acesso ou saída*/}
        <button
          className = "nav-login"
          onClick = {usuarioLogado ? onLogout : onLogin}
        >
          {usuarioLogado ? "Log out" : "Log in"}

          <span className = "nav-arrow">➜</span>
        </button>

      </nav>

    </header>
  );
}
