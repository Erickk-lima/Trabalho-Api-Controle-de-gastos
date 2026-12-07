import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Token de autenticação ausente ou mal formatado.",
    });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      error: "Token de autenticação ausente ou mal formatado.",
    });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({
      error: "Configuração de autenticação indisponível no servidor.",
    });
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (!decoded || typeof decoded.id !== "number") {
      return res.status(401).json({
        error: "Token inválido ou expirado.",
      });
    }

    req.user = {
      id: decoded.id,
      name: decoded.name,
    };

    return next();
  } catch {
    return res.status(401).json({
      error: "Token inválido ou expirado.",
    });
  }
}