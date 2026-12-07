import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { TEST_DOMAIN, auth, createUser } from "./helpers";

const WRONG = { email: `nadie${TEST_DOMAIN}`, password: "incorrecta" };

// Hace intentos de login fallidos
async function failLogins(
    app: ReturnType<typeof createApp>,
    times: number,
    ip?: string,
) {
    for (let i = 0; i < times; i++) {
        const test = request(app).post("/api/auth/login");

        if (ip) test.set("X-Forwarded-For", ip);

        await test.send(WRONG);
    }
}

describe("cabeceras de seguridad", () => {
    it("agrega las de helmet y oculta X-Powered-By", async () => {
        const response = await request(createApp()).get("/api/health");

        expect(response.headers["x-content-type-options"]).toBe("nosniff");
        expect(response.headers["x-powered-by"]).toBeUndefined();
    });
});

describe("límite de intentos", () => {
    afterEach(() => {
        delete process.env.TRUST_PROXY;
    });

    it("bloquea el login tras 10 intentos fallidos", async () => {
        const app = createApp();

        await failLogins(app, 10);

        const response = await request(app).post("/api/auth/login").send(WRONG);

        expect(response.status).toBe(429);
        expect(response.body.error).toContain("Demasiados intentos");
        expect(response.headers["retry-after"]).toBeDefined();
    });

    it("entrar bien no gasta el cupo de intentos", async () => {
        const app = createApp();
        const email = `limite-${Date.now()}${TEST_DOMAIN}`;

        await request(app)
            .post("/api/auth/register")
            .send({ name: "Ana", email, password: "12345678" });

        for (let i = 0; i < 12; i++) {
            const response = await request(app)
                .post("/api/auth/login")
                .send({ email, password: "12345678" });

            expect(response.status).toBe(200);
        }
    });

    it("bloquea el registro tras 10 intentos, aunque sean inválidos", async () => {
        const app = createApp();

        for (let i = 0; i < 10; i++) {
            await request(app).post("/api/auth/register").send({});
        }

        const response = await request(app).post("/api/auth/register").send({});

        expect(response.status).toBe(429);
    });

    it("sin TRUST_PROXY ignora X-Forwarded-For: nadie escapa del límite falseando su IP", async () => {
        const app = createApp();

        // Diez IPs "distintas" pero para el servidor es la misma
        for (let i = 0; i < 10; i++) {
            await failLogins(app, 1, `9.9.9.${i}`);
        }

        const response = await request(app)
            .post("/api/auth/login")
            .set("X-Forwarded-For", "8.8.8.8")
            .send(WRONG);

        expect(response.status).toBe(429);
    });

    it("con TRUST_PROXY cada IP real tiene su propio contador", async () => {
        process.env.TRUST_PROXY = "1";

        const app = createApp();

        await failLogins(app, 10, "1.1.1.1");

        const blocked = await request(app)
            .post("/api/auth/login")
            .set("X-Forwarded-For", "1.1.1.1")
            .send(WRONG);

        const other = await request(app)
            .post("/api/auth/login")
            .set("X-Forwarded-For", "2.2.2.2")
            .send(WRONG);

        expect(blocked.status).toBe(429);
        expect(other.status).toBe(401);
    });

    it("bloquea el cambio de contraseña tras 10 intentos fallidos", async () => {
        const user = await createUser();
        const app = createApp();

        const attempt = () =>
            request(app)
                .post("/api/auth/change-password")
                .set(auth(user))
                .send({ currentPassword: "incorrecta", newPassword: "nueva-12345" });

        for (let i = 0; i < 10; i++) {
            await attempt();
        }

        const response = await attempt();

        expect(response.status).toBe(429);
    }, 30_000);
});