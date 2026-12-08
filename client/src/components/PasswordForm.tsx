import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../context/authContext";
import { ApiError } from "../lib/api";
import { primaryButtonClass } from "../lib/styles";
import { hasErrors, validatePasswordChange } from "../lib/validation";
import type { FieldErrors } from "../lib/validation";
import { TextField } from "./TextField";

export function PasswordForm() {
    const { changePassword } = useAuth();

    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState("");
    const [changed, setChanged] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    function clearError(field: keyof FieldErrors) {
        setErrors((value) => ({ ...value, [field]: undefined }));
        setChanged(false);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError("");
        setChanged(false);

        const found = validatePasswordChange(current, next, confirm);

        setErrors(found);

        if (hasErrors(found)) {
            return;
        }

        setSubmitting(true);

        try {
            await changePassword(current, next);
            setCurrent("");
            setNext("");
            setConfirm("");
            setChanged(true);
        } catch (err) {
            if (err instanceof ApiError && err.fields) {
                setErrors(err.fields);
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
        <form onSubmit={handleSubmit} noValidate className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold">Cambiar contraseña</h2>

            <div className="mt-4 space-y-4">
                <TextField
                    label="Contraseña actual"
                    type="password"
                    autoComplete="current-password"
                    value={current}
                    onChange={(e) => {
                        setCurrent(e.target.value);
                        clearError("currentPassword");
                    }}
                    error={errors.currentPassword}
                />

                <TextField
                    label="Contraseña nueva"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={next}
                    onChange={(e) => {
                        setNext(e.target.value);
                        clearError("newPassword");
                    }}
                    error={errors.newPassword}
                />

                <TextField
                    label="Repite la contraseña nueva"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={confirm}
                    onChange={(e) => {
                        setConfirm(e.target.value);
                        clearError("confirmPassword");
                    }}
                    error={errors.confirmPassword}
                />
            </div>

            {formError && (
                <p role="alert" className="mt-4 text-sm text-expense">
                    {formError}
                </p>
            )}

            {changed && (
                <p role="status" className="mt-4 text-sm text-income">
                    Contraseña actualizada. Se cerró la sesión en tus otros
                    dispositivos.
                </p>
            )}

            <button
                type="submit"
                disabled={submitting}
                className={`${primaryButtonClass} mt-5`}
            >
                {submitting ? "Guardando..." : "Cambiar contraseña"}
            </button>
        </form>
    );
}