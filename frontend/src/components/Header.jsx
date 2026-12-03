import "./Header.css";

export default function Header({
  telaAtual,
  onInicio,
  onModos,
  onExplicacao,
  onGaleria,
  onLogin,
  autenticado,
  onSair
}) {
  return (
    <header className = "header">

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

      <nav className = "header-nav">

        <button
          className = {`nav-home ${telaAtual === "home" ? "nav-active" : ""}`}
          onClick = {onInicio}
        >
          Início
        </button>

        <button
          className = {`nav-home ${telaAtual === "login" || telaAtual === "cadastro" ? "nav-active" : ""}`}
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

        <button
          className = {`nav-login ${telaAtual === "login" ? "nav-active" : ""}`}
          onClick = {autenticado ? onSair : onLogin}
        >
          {autenticado ? "Sair" : "Log in"}
          <span className = "nav-arrow">➜</span>
        </button>

      </nav>
    </header>
  );
}
