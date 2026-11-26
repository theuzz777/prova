import { useState } from "react";
import { api } from "../lib/api.js";

export default function CadastrarUsuario({ onLogin, onSwitchLogin }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function cadastrar(event) {
    event.preventDefault();
    setErro("");
    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);
    try {
      await api("/auth/cadastro", {
        method: "POST",
        body: JSON.stringify({ nome, email, senha }),
      });
      const resultadoLogin = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, senha }),
      });
      onLogin(resultadoLogin);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <p className="text-center text-sm font-semibold text-slate-600 mb-2">
          GERENCIADOR DE TIMES
        </p>
        <h1 className="text-3xl font-bold text-blue-600 text-center mb-2">
          Criar uma conta
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Preencha os dados para se cadastrar.
        </p>

        <form onSubmit={cadastrar} className="space-y-4">
          <div>
            <label htmlFor="nome" className="block mb-1 font-medium">
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              placeholder="Digite seu nome"
              maxLength={100}
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block mb-1 font-medium">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="senha" className="block mb-1 font-medium">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Digite uma senha"
              minLength={8}
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="confirmarSenha" className="block mb-1 font-medium">
              Confirmar senha
            </label>
            <input
              id="confirmarSenha"
              type="password"
              value={confirmarSenha}
              onChange={(evento) => setConfirmarSenha(evento.target.value)}
              placeholder="Digite a senha novamente"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {erro && (
            <p role="alert" className="text-center text-red-600" aria-live="polite">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
          >
            {carregando ? "Cadastrando…" : "Criar conta"}
          </button>
        </form>

        <p className="mt-4 text-center text-gray-500">
          Já tem uma conta?{" "}
          <button type="button" className="font-semibold text-blue-600 hover:underline" onClick={onSwitchLogin}>
            Entrar
          </button>
        </p>
      </div>
    </main>
  );
}
