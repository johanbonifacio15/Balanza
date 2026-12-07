import { z } from "zod";

const emailSchema = z
    .string({ error: "Escribe tu correo" })
    .trim()
    .min(1, "Escribe tu correo")
    .pipe(z.email("Escribe un correo válido"));

export const registerSchema = z.object({
    name: z
        .string({ error: "Escribe tu nombre" })
        .trim()
        .min(1, "Escribe tu nombre")
        .max(60, "El nombre no puede tener más de 60 caracteres"),
    email: emailSchema,
    password: z
        .string({ error: "Escribe una contraseña" })
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .max(72, "La contraseña no puede tener más de 72 caracteres"),
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string({ error: "Escribe tu contraseña" })
        .min(1, "Escribe tu contraseña"),
});

export const updateProfileSchema = z.object({
    name: registerSchema.shape.name,
});

export const changePasswordSchema = z.object({
    currentPassword: z
        .string({ error: "Escribe tu contraseña actual" })
        .min(1, "Escribe tu contraseña actual"),
    newPassword: registerSchema.shape.password,
});