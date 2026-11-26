import { Router } from "express";
import { atualizar, buscarPorId, criar, excluir, listarTodos } from "../controllers/timescontroller.js";
import autenticar from "../middleware/auth.js";

const router = Router();

router.get("/", listarTodos);
router.get("/:id", buscarPorId);
router.post("/", autenticar, criar);
router.put("/:id", autenticar, atualizar);
router.delete("/:id", autenticar, excluir);

export default router;