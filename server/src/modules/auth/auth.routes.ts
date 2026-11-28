import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { signToken } from "../../lib/jwt";
import { getFieldErrors } from "../../lib/validation";
import { requireAuth } from "../../middleware/auth";
import { DEFAULT_CATEGORIES } from "../categories/default-categories";
import { loginSchema, registerSchema } from "./auth.schemas";

export const authRouter = Router();

const DUMMY_HASH = bcrypt.hashSync("contraseña-de-relleno", 10);

// POST /api/auth/register
authRouter.post("/register", async (req, res) => {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
        res.status(400).json({
            error: "Datos inválidos",
            fields: getFieldErrors(result.error),
        });
        return;
    }

    const { name, password } = result.data;
    const email = result.data.email.toLowerCase();

    const existing = await prisma.user.findUnique({
        where: { email },
    });

    if (existing) {
        res.status(409).json({
            error: "Ese correo ya está registrado",
            fields: { email: "Ese correo ya está registrado" },
        });
        return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
            categories: { create: DEFAULT_CATEGORIES },
        },
        select: { id: true, name: true, email: true },
    });

    res.status(201).json({ user, token: signToken(user.id) });
});

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        res.status(400).json({
            error: "Datos inválidos",
            fields: getFieldErrors(result.error),
        });
        return;
    }

    const { password } = result.data;
    const email = result.data.email.toLowerCase();

    const user = await prisma.user.findUnique({
        where: { email },
    });

    // Se compara siempre aunque el usuario no exista
    const validPassword = await bcrypt.compare(
        password,
        user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !validPassword) {
        res.status(401).json({ error: "Credenciales inválidas" });
        return;
    }

    res.json({
        user: { id: user.id, name: user.name, email: user.email },
        token: signToken(user.id),
    });
});

// GET /api/auth/me: datos del usuario que tiene la sesion
authRouter.get("/me", requireAuth, async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true },
    });

    if (!user) {
        res.status(404).json({ error: "Usuario no encontrado" });
        return;
    }

    res.json(user);
});
