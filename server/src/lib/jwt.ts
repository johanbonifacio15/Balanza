import jwt from "jsonwebtoken";

// Lee el secreto del .env y falla con un mensaje claro si no existe
function getSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET no está definido en el .env");
    }

    return secret;
}

// Crea un token firmado que guarda el id del usuario por 7 dias

export function signToken(userId: number, tokenVersion: number) {
    return jwt.sign({ sub: String(userId), ver: tokenVersion }, getSecret(), {
        expiresIn: "7d",
    });
}

//Verifica la firma y expiracion y devuelve el userid
export function verifyToken(token: string) {
    const payload = jwt.verify(token, getSecret());

    if (typeof payload === "string" || !payload.sub) {
        throw new Error("Token inválido");
    }

    const userId = Number(payload.sub);

    if (!Number.isInteger(userId)) {
        throw new Error("Token inválido");
    }

    return {
        userId,
        // Los tokens anteriores a este cambio no traen version
        version: typeof payload.ver === "number" ? payload.ver : 0,
    };
}


