import "dotenv/config";
import cors from "cors";
import express from "express";
import prisma from "./config/prisma.js";
import timesRoutes from "./routes/times.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";

const app = express();
const port = Number(process.env.PORT || 3000);
const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGIN || "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((origin) => origin.trim()),
);

app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  },
}));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/auth", usuariosRoutes);
app.use("/times", timesRoutes);

app.use((req, res) => res.status(404).json({ erro: "Rota não encontrada" }));
app.use((error, req, res, next) => {
  console.error("Erro na API:", error.message);
  if (error.code === "P2002") {
    return res.status(409).json({ erro: "E-mail já cadastrado" });
  }
  if (error.code === "P2025") {
    return res.status(404).json({ erro: "Registro não encontrado" });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido no corpo da requisição" });
  }
  return res.status(500).json({ erro: "Erro interno ao acessar a API ou o banco de dados" });
});

try {
  await prisma.$connect();
  app.listen(port, () => {
    console.log(`API conectada ao MySQL em http://localhost:${port}`);
    console.log("Saúde: GET /api/health | Times: /times | Usuários: /auth");
  });
} catch (error) {
  console.error("Não foi possível conectar ao MySQL. Confira o XAMPP e DATABASE_URL:", error.message);
  await prisma.$disconnect();
  process.exitCode = 1;
}
