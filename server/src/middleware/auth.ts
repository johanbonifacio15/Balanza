import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

// Revisa el token del encabezado Authorization y deja el id en req.userId y comprueba en la base de datos que el token siga vigente, al cambiar la contraseña, los tokens anteriores dejan de servir
export async function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        res.status(401).json({ error: "Falta el token de autenticación" });
        return;
    }

    const token = header.slice("Bearer ".length);

    let payload: ReturnType<typeof verifyToken>;

    try {
        payload = verifyToken(token);
    } catch {
        res.status(401).json({ error: "Token inválido o expirado" });
        return;
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { tokenVersion: true },
        });

        if (!user || user.tokenVersion !== payload.version) {
            res.status(401).json({ error: "Token inválido o expirado" });
            return;
        }

        req.userId = payload.userId;
        next();
    } catch (error) {
        next(error);
    }
}