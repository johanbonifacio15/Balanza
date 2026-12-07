import { rateLimit } from "express-rate-limit";

const message = {
    error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
};

// Cada llamada crea limitadores nuevos 
export function createAuthLimiters() {
    return {
        // Solo cuentan los intentos fallidos
        login: rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 10,
            skipSuccessfulRequests: true,
            standardHeaders: "draft-7",
            legacyHeaders: false,
            message,
        }),
        // Aqui cuenta todo intento de registro
        register: rateLimit({
            windowMs: 60 * 60 * 1000,
            limit: 10,
            standardHeaders: "draft-7",
            legacyHeaders: false,
            message,
        }),
        // Contraseña actual equivocada al cambiarla, solo cuentan los intentos fallidos
        password: rateLimit({
            windowMs: 15 * 60 * 1000,
            limit: 10,
            skipSuccessfulRequests: true,
            standardHeaders: "draft-7",
            legacyHeaders: false,
            message,
        }),
    };
}