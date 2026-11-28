// Errores por campo: la clave es el campo y el valor, su mensaje
export type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

// Distingue "vacío" de "mal escrito", igual que el servidor
function checkEmail(email: string) {
    const value = email.trim();

    if (!value) {
        return "Escribe tu correo";
    }

    // Revisión básica de forma; la definitiva la hace el servidor
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Escribe un correo válido";
    }

    return undefined;
}

export function validateLogin(email: string, password: string): FieldErrors {
    const errors: FieldErrors = {};

    const emailError = checkEmail(email);

    if (emailError) {
        errors.email = emailError;
    }

    if (!password) {
        errors.password = "Escribe tu contraseña";
    }

    return errors;
}

export function validateRegister(
    name: string,
    email: string,
    password: string,
): FieldErrors {
    const errors: FieldErrors = {};

    if (!name.trim()) {
        errors.name = "Escribe tu nombre";
    }

    const emailError = checkEmail(email);

    if (emailError) {
        errors.email = emailError;
    }

    if (!password) {
        errors.password = "Escribe una contraseña";
    } else if (password.length < 8) {
        errors.password = "La contraseña debe tener al menos 8 caracteres";
    }

    return errors;
}

export function hasErrors(errors: FieldErrors) {
    return Object.keys(errors).length > 0;
}