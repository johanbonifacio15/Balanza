import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate } from "react-router";
import { AuthLayout } from "../components/AuthLayout";
import { TextField } from "../components/TextField";
import { useAuth } from "../context/authContext";
import { ApiError } from "../lib/api";
import { primaryButtonClass } from "../lib/styles";
import { hasErrors, validateLogin } from "../lib/validation";
import type { FieldErrors } from "../lib/validation";

export function LoginPage() {
    const { user, login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to="/" replace />;
    }

    function clearError(field: keyof FieldErrors) {
        setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError("");

        const errors = validateLogin(email, password);

        setFieldErrors(errors);

        if (hasErrors(errors)) {
            return;
        }

        setSubmitting(true);

        try {
            await login(email, password);
        } catch (err) {
            if (err instanceof ApiError && err.fields) {
                setFieldErrors(err.fields);
            } else {
                setFormError(
                    err instanceof Error ? err.message : "Error inesperado",
                );
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Iniciar sesión"
            subtitle="Entra a tu cuenta de Balanza."
        >
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <TextField
                    label="Correo"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        clearError("email");
                    }}
                    error={fieldErrors.email}
                />

                <TextField
                    label="Contraseña"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        clearError("password");
                    }}
                    error={fieldErrors.password}
                />

                {formError && (
                    <p role="alert" className="text-sm text-expense">
                        {formError}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className={`${primaryButtonClass} w-full`}
                >
                    {submitting ? "Entrando..." : "Entrar"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
                ¿No tienes cuenta?{" "}
                <Link
                    to="/register"
                    className="font-medium text-foreground hover:underline"
                >
                    Regístrate
                </Link>
            </p>
        </AuthLayout>
    );
}