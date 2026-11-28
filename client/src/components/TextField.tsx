import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { fieldClass, fieldErrorClass } from "../lib/styles";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    error?: string;
};

export function TextField({
    label,
    error,
    type = "text",
    ...inputProps
}: TextFieldProps) {
    const id = useId();
    const errorId = `${id}-error`;

    const [visible, setVisible] = useState(false);
    const isPassword = type === "password";

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>

            <div className="relative">
                <input
                    {...inputProps}
                    id={id}
                    type={isPassword && visible ? "text" : type}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`${error ? fieldErrorClass : fieldClass} ${isPassword ? "pr-10" : ""}`}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setVisible(!visible)}
                        aria-label={
                            visible ? "Ocultar contraseña" : "Mostrar contraseña"
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition-colors hover:text-foreground"
                    >
                        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>

            {error && (
                <p id={errorId} role="alert" className="mt-1 text-sm text-expense">
                    {error}
                </p>
            )}
        </div>
    );
}