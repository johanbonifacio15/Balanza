import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../context/authContext";
import { ApiError } from "../lib/api";
import { primaryButtonClass } from "../lib/styles";
import { hasErrors, validateProfile } from "../lib/validation";
import type { FieldErrors } from "../lib/validation";
import { TextField } from "./TextField";

export function ProfileForm() {
    const { user, updateProfile } = useAuth();

    const [name, setName] = useState(user?.name ?? "");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState("");
    const [saved, setSaved] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError("");
        setSaved(false);

        const found = validateProfile(name);

        setErrors(found);

        if (hasErrors(found)) {
            return;
        }

        setSubmitting(true);

        try {
            await updateProfile(name.trim());
            setName(name.trim());
            setSaved(true);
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
            <h2 className="text-sm font-semibold">Perfil</h2>

            <div className="mt-4 space-y-4">
                <div>
                    <p className="text-sm font-medium">Correo</p>
                    <p className="mt-1 break-all text-sm text-muted">
                        {user?.email}
                    </p>
                </div>

                <TextField
                    label="Nombre"
                    autoComplete="name"
                    maxLength={60}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        setSaved(false);
                        setErrors({});
                    }}
                    error={errors.name}
                />
            </div>

            {formError && (
                <p role="alert" className="mt-4 text-sm text-expense">
                    {formError}
                </p>
            )}

            {saved && (
                <p role="status" className="mt-4 text-sm text-income">
                    Nombre actualizado.
                </p>
            )}

            <button
                type="submit"
                disabled={submitting}
                className={`${primaryButtonClass} mt-5`}
            >
                {submitting ? "Guardando..." : "Guardar"}
            </button>
        </form>
    );
}