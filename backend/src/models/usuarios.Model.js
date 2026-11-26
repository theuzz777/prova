import prisma from "../../config/prisma.js";

const usuarioPublicoSelect = { id: true, nome: true, email: true };

export function cadastrarUsuario({ nome, email, senhaHash }) {
    return prisma.usuario.create({
        data: { nome, email, senhaHash },
        select: usuarioPublicoSelect,
    });
}

export function buscarPorEmail(email) {
    return prisma.usuario.findUnique({ where: { email } });
}

export function buscarPorId(id) {
    return prisma.usuario.findUnique({ where: { id }, select: usuarioPublicoSelect });
}