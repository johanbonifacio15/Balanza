import { z } from "zod";

export const amountSchema = z
    .number()
    .positive()
    .max(9_999_999_999.99)
    .refine(
        (value) => Math.round(value * 100) / 100 === value,
        "El monto admite hasta 2 decimales",
    );