import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";

const formularioInicial = { nome: "", serie: "" };

export default function TimesDashboard({ token, usuario, onLogout }) {
  const [times, setTimes] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const carregarTimes = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const registros = await api("/times");
      setTimes(registros);
    } catch (error) {
      if (error.status === 401) {
        onLogout("Sua sessão expirou. Entre novamente.");
        return;
      }
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }, [onLogout]);

  useEffect(() => {
    Promise.resolve().then(carregarTimes);
  }, [carregarTimes]);

  function atualizarCampo(event) {
    setFormulario((atual) => ({ ...atual, [event.target.name]: event.target.value }));
  }

  async function salvarTime(event) {
    event.preventDefault();
    setErro("");
    setMensagem("");
    setSalvando(true);
    try {
      const editando = editandoId !== null;
      await api(editando ? `/times/${editandoId}` : "/times", {
        method: editando ? "PUT" : "POST",
        token,
        body: JSON.stringify(formulario),
      });
      setMensagem(editando ? "Time atualizado com sucesso." : "Time cadastrado com sucesso.");
      setFormulario(formularioInicial);
      setEditandoId(null);
      await carregarTimes();
    } catch (error) {
      if (error.status === 401) return onLogout("Sua sessão expirou. Entre novamente.");
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  function iniciarEdicao(time) {
    setEditandoId(time.id);
    setFormulario({ nome: time.nome, serie: time.serie });
    setMensagem("");
    setErro("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removerTime(id) {
    if (!window.confirm("Deseja realmente excluir este time?")) return;
    setErro("");
    setMensagem("");
    try {
      await api(`/times/${id}`, { method: "DELETE", token });
      setMensagem("Time excluído com sucesso.");
      await carregarTimes();
    } catch (error) {
      if (error.status === 401) return onLogout("Sua sessão expirou. Entre novamente.");
      setErro(error.message);
    }
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setFormulario(formularioInicial);
  }

  return (
    <main className="dashboard-page">
      <header className="topbar">
        <div><p className="eyebrow">GERENCIADOR DE TIMES</p><h1>Seus times</h1></div>
        <div className="user-area"><span>Olá, {usuario.nome}</span><button className="button secondary" onClick={() => onLogout()}>Sair</button></div>
      </header>
      <div className="dashboard-grid">
        <section className="panel form-panel">
          <h2>{editandoId ? "Editar time" : "Cadastrar time"}</h2>
          <p className="muted">Os dados são salvos no MySQL através da API.</p>
          <form className="form-stack" onSubmit={salvarTime}>
            <label>Nome do time
              <input name="nome" value={formulario.nome} onChange={atualizarCampo} maxLength={100} required placeholder="Ex.: Corinthians" />
            </label>
            <label>Série
              <input name="serie" value={formulario.serie} onChange={atualizarCampo} maxLength={20} required placeholder="Ex.: A" />
            </label>
            <button className="button primary" type="submit" disabled={salvando}>{salvando ? "Salvando…" : editandoId ? "Salvar alterações" : "Adicionar time"}</button>
            {editandoId && <button className="button secondary" type="button" onClick={cancelarEdicao}>Cancelar edição</button>}
          </form>
        </section>
        <section className="panel list-panel">
          <div className="list-heading"><div><h2>Times cadastrados</h2><p className="muted">{times.length} registro(s)</p></div><button className="button secondary" type="button" onClick={carregarTimes} disabled={carregando}>Atualizar</button></div>
          {mensagem && <p className="notice success" role="status">{mensagem}</p>}
          {erro && <p className="notice error" role="alert">{erro}</p>}
          {carregando ? <p className="empty-state">Carregando times…</p> : times.length === 0 ? <p className="empty-state">Nenhum time cadastrado ainda.</p> : (
            <ul className="team-list">
              {times.map((time) => <li className="team-item" key={time.id}>
                <div><strong>{time.nome}</strong><span>Série {time.serie}</span></div>
                <div className="item-actions"><button className="link-button" type="button" onClick={() => iniciarEdicao(time)}>Editar</button><button className="link-button danger-link" type="button" onClick={() => removerTime(time.id)}>Excluir</button></div>
              </li>)}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
