import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { signToken } from "../../lib/jwt";
import { getFieldErrors } from "../../lib/validation";
import { requireAuth } from "../../middleware/auth";
import { DEFAULT_CATEGORIES } from "../categories/default-categories";
import {
    changePasswordSchema,
    loginSchema,
    registerSchema,
    updateProfileSchema,
} from "./auth.schemas";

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
        select: { id: true, name: true, email: true, tokenVersion: true },
    });

    res.status(201).json({
        user: { id: user.id, name: user.name, email: user.email },
        token: signToken(user.id, user.tokenVersion),
    });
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
        token: signToken(user.id, user.tokenVersion),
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

// PATCH /api/auth/profile: cambia el nombre
authRouter.patch("/profile", requireAuth, async (req, res) => {
    const result = updateProfileSchema.safeParse(req.body);

    if (!result.success) {
        res.status(400).json({
            error: "Datos inválidos",
            fields: getFieldErrors(result.error),
        });
        return;
    }

    const user = await prisma.user.update({
        where: { id: req.userId },
        data: { name: result.data.name },
        select: { id: true, name: true, email: true },
    });

    res.json(user);
});

// POST /api/auth/change-password: cambia la contraseña estando con sesion
authRouter.post("/change-password", requireAuth, async (req, res) => {
    const result = changePasswordSchema.safeParse(req.body);

    if (!result.success) {
        res.status(400).json({
            error: "Datos inválidos",
            fields: getFieldErrors(result.error),
        });
        return;
    }

    const { currentPassword, newPassword } = result.data;

    const user = await prisma.user.findUnique({
        where: { id: req.userId },
    });

    if (!user) {
        res.status(404).json({ error: "Usuario no encontrado" });
        return;
    }

    const validPassword = await bcrypt.compare(
        currentPassword,
        user.passwordHash,
    );

    if (!validPassword) {
        res.status(400).json({
            error: "La contraseña actual no es correcta",
            fields: { currentPassword: "La contraseña actual no es correcta" },
        });
        return;
    }

    if (newPassword === currentPassword) {
        res.status(400).json({
            error: "La nueva contraseña debe ser distinta de la actual",
            fields: {
                newPassword: "La nueva contraseña debe ser distinta de la actual",
            },
        });
        return;
    }

    const updated = await prisma.user.update({
        where: { id: user.id },
        data: {
            passwordHash: await bcrypt.hash(newPassword, 10),
            tokenVersion: { increment: 1 },
        },
        select: { tokenVersion: true },
    });

    res.json({ token: signToken(user.id, updated.tokenVersion) });
});
