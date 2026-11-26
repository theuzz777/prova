import jwt from "jsonwebtoken";

export default function autenticar(req, res, next) {
  const segredo = process.env.JWT_SECRET;
  const [tipo, token] = (req.headers.authorization || "").split(" ");

  if (!segredo) {
    return res.status(500).json({ erro: "JWT_SECRET não configurado no .env" });
  }
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ erro: "Token Bearer ausente" });
  }

  try {
    const payload = jwt.verify(token, segredo);
    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({ erro: "Token inválido" });
    }
    req.usuarioId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}