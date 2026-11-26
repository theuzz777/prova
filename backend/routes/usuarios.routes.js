import { Router } from "express";
import { cadastrarUsuario, loginUsuario, usuarioAtual } from "../controllers/usuariosController.js";
import autenticar from "../middleware/auth.js";

const router = Router();

router.post("/cadastro", cadastrarUsuario);
router.post("/login", loginUsuario);
router.get("/me", autenticar, usuarioAtual);

export default router;