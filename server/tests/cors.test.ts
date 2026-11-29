import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("CORS", () => {
    // Cada prueba arranca sin la variable y la deja limpia al terminar
    beforeEach(() => {
        delete process.env.CORS_ORIGIN;
    });

    afterEach(() => {
        delete process.env.CORS_ORIGIN;
    });

    it("sin CORS_ORIGIN permite cualquier origen", async () => {
        const response = await request(createApp())
            .get("/api/health")
            .set("Origin", "https://cualquiera.com");

        expect(response.headers["access-control-allow-origin"]).toBeDefined();
    });

    it("con CORS_ORIGIN solo permite los orígenes indicados", async () => {
        process.env.CORS_ORIGIN = "https://balanza.vercel.app, https://otro.com";

        const app = createApp();

        const allowed = await request(app)
            .get("/api/health")
            .set("Origin", "https://balanza.vercel.app");

        const denied = await request(app)
            .get("/api/health")
            .set("Origin", "https://malo.com");

        expect(allowed.headers["access-control-allow-origin"]).toBe(
            "https://balanza.vercel.app",
        );
        expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
    });
});