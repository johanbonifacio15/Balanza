import { dangerButtonClass, secondaryButtonClass } from "../lib/styles";
import { Modal } from "./Modal";

type ConfirmDialogProps = {
    title: string;
    message: string;
    confirmLabel?: string;
    pending?: boolean;
    error?: string;
    onConfirm: () => void;
    onCancel: () => void;
};

export function ConfirmDialog({
    title,
    message,
    confirmLabel = "Eliminar",
    pending = false,
    error,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Modal title={title} onClose={onCancel}>
            <p className="break-words text-sm text-muted">{message}</p>

            {error && (
                <p role="alert" className="mt-3 text-sm text-expense">
                    {error}
                </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={pending}
                    className={secondaryButtonClass}
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={pending}
                    className={dangerButtonClass}
                >
                    {pending ? "Eliminando..." : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}