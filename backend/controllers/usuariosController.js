import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as usuariosModel from "../src/models/usuarios.Model.js";

const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function usuarioPublico(usuario) {
    return { id: usuario.id, nome: usuario.nome, email: usuario.email };
}

export async function cadastrarUsuario(req, res, next) {
    try {
        const nome = typeof req.body.nome === "string" ? req.body.nome.trim() : "";
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const senha = req.body.senha;

        if (!nome || nome.length > 100 || !emailValido.test(email)) {
            return res.status(400).json({ erro: "Informe um nome e um e-mail válido" });
        }
        if (typeof senha !== "string" || senha.length < 8) {
            return res.status(400).json({ erro: "A senha deve ter pelo menos 8 caracteres" });
        }

        const senhaHash = await bcrypt.hash(senha, 12);
        const usuario = await usuariosModel.cadastrarUsuario({ nome, email, senhaHash });
        return res.status(201).json({ mensagem: "Usuário cadastrado com sucesso", usuario });
    } catch (error) {
        return next(error);
    }
}

export async function loginUsuario(req, res, next) {
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const senha = req.body.senha;
        const usuario = email ? await usuariosModel.buscarPorEmail(email) : null;

        if (!usuario || typeof senha !== "string" || !(await bcrypt.compare(senha, usuario.senhaHash))) {
            return res.status(401).json({ erro: "E-mail ou senha inválidos" });
        }

        const segredo = process.env.JWT_SECRET;
        if (!segredo) {
            return res.status(500).json({ erro: "JWT_SECRET não configurado no .env" });
        }

        const token = jwt.sign({}, segredo, { subject: usuario.id, expiresIn: "2h" });
        return res.status(200).json({ mensagem: "Login efetuado com sucesso", token, usuario: usuarioPublico(usuario) });
    } catch (error) {
        return next(error);
    }
}

export async function usuarioAtual(req, res, next) {
    try {
        const usuario = await usuariosModel.buscarPorId(req.usuarioId);
        if (!usuario) return res.status(404).json({ erro: "Usuário não encontrado" });
        return res.status(200).json({ usuario });
    } catch (error) {
        return next(error);
    }
}

