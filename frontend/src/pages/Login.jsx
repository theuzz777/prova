import { useState } from "react";
import { api } from "../lib/api.js";

export default function Login({ onLogin, onRegister, initialEmail = "", feedback = "" }) {
  const [email, setEmail] = useState(initialEmail);
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(event) {
    event.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      const resultado = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, senha }),
      });
      onLogin(resultado);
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
          Entrar
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Acesse sua conta para administrar os times.
        </p>
        {feedback && (
          <p className="mb-4 text-center text-green-600" role="status">
            {feedback}
          </p>
        )}
        <form onSubmit={entrar} className="space-y-4">
          <div>
            <label htmlFor="email" className="block mb-1 font-medium">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="senha" className="block mb-1 font-medium">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {erro && <p className="text-center text-red-600" role="alert">{erro}</p>}
          <button
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            type="submit"
            disabled={carregando}
          >
            {carregando ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="mt-4 text-center text-gray-500">
          Ainda não tem conta?{" "}
          <button className="font-semibold text-blue-600 hover:underline" type="button" onClick={onRegister}>
            Criar cadastro
          </button>
        </p>
      </div>
    </main>
  );
}
