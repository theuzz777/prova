import { useCallback, useState } from "react";
import CadastrarUsuario from "./pages/CadastrarUsuario.jsx";
import Login from "./pages/Login.jsx";
import TimesDashboard from "./pages/TimesDashboard.jsx";
import "./App.css";

function App() {
  const [sessao, setSessao] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sessao")) || null;
    } catch {
      return null;
    }
  });
  const [pagina, setPagina] = useState("cadastro");
  const [feedback, setFeedback] = useState("");

  function iniciarSessao(resultado) {
    const novaSessao = { token: resultado.token, usuario: resultado.usuario };
    localStorage.setItem("sessao", JSON.stringify(novaSessao));
    setSessao(novaSessao);
    setFeedback("");
  }

  const encerrarSessao = useCallback((mensagem = "") => {
    localStorage.removeItem("sessao");
    setSessao(null);
    setPagina("login");
    setFeedback(mensagem);
  }, []);

  return (
    <div className="app-shell">
      {sessao ? (
        <TimesDashboard token={sessao.token} usuario={sessao.usuario} onLogout={encerrarSessao} />
      ) : pagina === "cadastro" ? (
        <CadastrarUsuario onLogin={iniciarSessao} onSwitchLogin={() => setPagina("login")} />
      ) : (
        <Login
          onLogin={iniciarSessao}
          onRegister={() => { setFeedback(""); setPagina("cadastro"); }}
          feedback={feedback}
        />
      )}
    </div>
  );
}

export default App;
