import express from "express";
import cors from "cors";
import { transactionsRouter } from "./modules/transactions/transactions.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { categoriesRouter } from "./modules/categories/categories.routes";
import { requireAuth } from "./middleware/auth";
import { budgetsRouter } from "./modules/budgets/budgets.routes";
import { statsRouter } from "./modules/stats/stats.routes";
import helmet from "helmet";
import { createAuthLimiters } from "./middleware/rate-limit";

type AppOptions = {
    // Los limitadores de intentos van activados salvo que se pida lo contrario (las pruebas)
    rateLimit?: boolean;
};

export function createApp({ rateLimit = true }: AppOptions = {}) {
    const app = express();

    const proxies = Number(process.env.TRUST_PROXY);

    if (proxies > 0) {
        app.set("trust proxy", proxies);
    }

    // Cabeceras de seguridad
    app.use(helmet());

    // Orígenes que pueden llamar a la API
    const allowedOrigins = process.env.CORS_ORIGIN?.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    app.use(cors({ origin: allowedOrigins?.length ? allowedOrigins : true }));
    app.use(express.json());

    // Endpoint para chequear el estado de la API
    app.get("/api/health", (_req, res) => {
        res.json({
            status: "ok",
            timestamp: new Date().toISOString(),
        });
    });

    if (rateLimit) {
        const limiters = createAuthLimiters();

        app.post("/api/auth/login", limiters.login);
        app.post("/api/auth/register", limiters.register);
        app.post("/api/auth/change-password", limiters.password);
    }
    // Rutas de autenticacion publicas
    app.use("/api/auth", authRouter);

    // Rutas protegidas (requieren token)
    app.use("/api/transactions", requireAuth, transactionsRouter);
    app.use("/api/categories", requireAuth, categoriesRouter);
    app.use("/api/budgets", requireAuth, budgetsRouter);
    app.use("/api/stats", requireAuth, statsRouter);

    return app;
}