import type { ZodError } from "zod";

export function getFieldErrors(error: ZodError) {
    const fields: Record<string, string> = {};

    for (const issue of error.issues) {
        const field = String(issue.path[0] ?? "form");

        fields[field] ??= issue.message;
    }

    return fields;
}