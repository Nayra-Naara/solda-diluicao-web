import "./Header.css";

export default function Header({
  telaAtual,
  autenticado,
  onInicio,
  onModos,
  onExplicacao,
  onGaleria,
  onLogin,
  onLogout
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
          ANÁLISE DE DILUIÇÃO
        </span>

      </div>

      {/* Navegação principal */}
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
          Entender o cálculo
        </button>

        <button
          className = {`nav-home ${telaAtual === "galeria" ? "nav-active" : ""}`}
          onClick = {onGaleria}
        >
          Galeria
        </button>

        {/* Botão de acesso ou saída */}
        <button
          className = {`nav-login ${telaAtual === "login" ? "nav-active" : ""}`}
          onClick = {autenticado ? onLogout : onLogin}
        >
          {autenticado ? "Sair" : "Entrar"}
          <span className = "nav-arrow">➜</span>
        </button>

      </nav>

    </header>
  );
}
