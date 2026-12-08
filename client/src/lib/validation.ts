import { validateAmount } from "./amount";

// Errores por campo
export type FieldErrors = Partial<
    Record<
        | "name"
        | "email"
        | "password"
        | "amount"
        | "description"
        | "date"
        | "categoryId"
        | "currentPassword"
        | "newPassword"
        | "confirmPassword",
        string
    >
>;

// Distingue "vacio" de "mal escrito" igual que el servidor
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

export function validateTransaction(
    amount: string,
    description: string,
    date: string,
): FieldErrors {
    const errors: FieldErrors = {};

    const amountError = validateAmount(amount);

    if (amountError) {
        errors.amount = amountError;
    }

    if (!description.trim()) {
        errors.description = "Escribe una descripción";
    }

    if (!date) {
        errors.date = "Elige una fecha";
    }

    return errors;
}

export function validateBudget(categoryId: string, amount: string): FieldErrors {
    const errors: FieldErrors = {};

    if (!categoryId) {
        errors.categoryId = "Elige una categoría";
    }

    const amountError = validateAmount(amount);

    if (amountError) {
        errors.amount = amountError;
    }

    return errors;
}

export function validateProfile(name: string): FieldErrors {
    const errors: FieldErrors = {};

    if (!name.trim()) {
        errors.name = "Escribe tu nombre";
    }

    return errors;
}

export function validatePasswordChange(
    current: string,
    next: string,
    confirm: string,
): FieldErrors {
    const errors: FieldErrors = {};

    if (!current) {
        errors.currentPassword = "Escribe tu contraseña actual";
    }

    if (!next) {
        errors.newPassword = "Escribe la nueva contraseña";
    } else if (next.length < 8) {
        errors.newPassword = "La contraseña debe tener al menos 8 caracteres";
    } else if (next === current) {
        errors.newPassword = "La nueva contraseña debe ser distinta de la actual";
    }

    if (!confirm) {
        errors.confirmPassword = "Repite la nueva contraseña";
    } else if (confirm !== next) {
        errors.confirmPassword = "Las contraseñas no coinciden";
    }

    return errors;
}