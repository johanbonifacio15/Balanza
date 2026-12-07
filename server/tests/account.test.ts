import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app, auth, cleanTestData, createUser } from "./helpers";
import type { TestUser } from "./helpers";

beforeAll(async () => {
    await cleanTestData();
});

afterAll(async () => {
    await cleanTestData();
});

// La contraseña con la que createUser registra a todos los usuarios de prueba
const PASSWORD = "12345678";

describe("cuenta", () => {
    let ana: TestUser;
    let email: string;

    beforeEach(async () => {
        ana = await createUser("Ana");

        const me = await request(app).get("/api/auth/me").set(auth(ana));

        email = me.body.email;
    });

    function changePassword(body: Record<string, unknown>) {
        return request(app)
            .post("/api/auth/change-password")
            .set(auth(ana))
            .send(body);
    }

    function login(password: string) {
        return request(app).post("/api/auth/login").send({ email, password });
    }

    it("pide el token", async () => {
        const profile = await request(app)
            .patch("/api/auth/profile")
            .send({ name: "Nuevo" });
        const password = await request(app)
            .post("/api/auth/change-password")
            .send({ currentPassword: PASSWORD, newPassword: "nueva-12345" });

        expect(profile.status).toBe(401);
        expect(password.status).toBe(401);
    });

    it("cambia el nombre", async () => {
        const response = await request(app)
            .patch("/api/auth/profile")
            .set(auth(ana))
            .send({ name: "  Ana María  " });

        expect(response.status).toBe(200);
        expect(response.body.name).toBe("Ana María");
        expect(response.body.email).toBe(email);

        const me = await request(app).get("/api/auth/me").set(auth(ana));

        expect(me.body.name).toBe("Ana María");
    });

    it("rechaza un nombre vacío", async () => {
        const response = await request(app)
            .patch("/api/auth/profile")
            .set(auth(ana))
            .send({ name: "   " });

        expect(response.status).toBe(400);
        expect(response.body.fields.name).toBe("Escribe tu nombre");
    });

    it.each([
        [
            "la contraseña actual es incorrecta",
            { currentPassword: "incorrecta", newPassword: "nueva-12345" },
            "currentPassword",
            "La contraseña actual no es correcta",
        ],
        [
            "la nueva es igual a la actual",
            { currentPassword: PASSWORD, newPassword: PASSWORD },
            "newPassword",
            "La nueva contraseña debe ser distinta de la actual",
        ],
        [
            "la nueva es corta",
            { currentPassword: PASSWORD, newPassword: "123" },
            "newPassword",
            "La contraseña debe tener al menos 8 caracteres",
        ],
        [
            "falta la actual",
            { newPassword: "nueva-12345" },
            "currentPassword",
            "Escribe tu contraseña actual",
        ],
    ])("rechaza el cambio si %s", async (_label, body, field, message) => {
        const response = await changePassword(body);

        expect(response.status).toBe(400);
        expect(response.body.fields[field]).toBe(message);

        expect((await login(PASSWORD)).status).toBe(200);
    });

    it("cambia la contraseña: la vieja deja de servir y la nueva entra", async () => {
        const response = await changePassword({
            currentPassword: PASSWORD,
            newPassword: "nueva-12345",
        });

        expect(response.status).toBe(200);
        expect(response.body.token).toBeDefined();

        expect((await login(PASSWORD)).status).toBe(401);
        expect((await login("nueva-12345")).status).toBe(200);
    });

    it("al cambiarla, los tokens anteriores dejan de servir y el nuevo sí", async () => {
        const response = await changePassword({
            currentPassword: PASSWORD,
            newPassword: "nueva-12345",
        });

        const oldToken = await request(app).get("/api/auth/me").set(auth(ana));
        const newToken = await request(app)
            .get("/api/auth/me")
            .set({ Authorization: `Bearer ${response.body.token}` });

        expect(oldToken.status).toBe(401);
        expect(newToken.status).toBe(200);
    });

    it("sigue aceptando tokens anteriores a las versiones (sin 'ver')", async () => {
        const legacy = jwt.sign(
            { sub: String(ana.id) },
            process.env.JWT_SECRET!,
            { expiresIn: "1h" },
        );

        const response = await request(app)
            .get("/api/auth/me")
            .set({ Authorization: `Bearer ${legacy}` });

        expect(response.status).toBe(200);
    });
});