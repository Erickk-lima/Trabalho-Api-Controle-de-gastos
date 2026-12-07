import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};

  const errors = [];
  if (typeof name !== "string" || name.trim().length === 0) {
    errors.push("O campo 'name' é obrigatório.");
  }
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.push("Informe um 'email' válido.");
  }
  if (typeof password !== "string" || password.length < 6) {
    errors.push("O campo 'password' deve ter no mínimo 6 caracteres.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Dados inválidos.", details: errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existingUser) {
    return res.status(409).json({
      error: "E-mail já cadastrado.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return res.status(201).json(user);
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return res.status(401).json({
      error: "Credenciais inválidas.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return res.status(401).json({
      error: "Credenciais inválidas.",
    });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({
      error: "Credenciais inválidas.",
    });
  }

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  if (!secret) {
    return res.status(500).json({
      error: "Configuração de autenticação indisponível no servidor.",
    });
  }

  const token = jwt.sign(
    {
      id: user.id,
      name: user.name,
    },
    secret,
    { expiresIn }
  );

  return res.status(200).json({ token });
}