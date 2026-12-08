import { ChevronDown, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/authContext";
import { useTheme } from "../hooks/useTheme";

const itemClass =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-border/60";

export function UserMenu() {
    const { user, logout } = useAuth();
    const { dark, toggle } = useTheme();

    const [open, setOpen] = useState(false);
    // Contiene el botón y el panel, para saber si un toque cae fuera del menú
    const containerRef = useRef<HTMLDivElement>(null);

    // Con el menú abierto, un toque fuera o la tecla Esc lo cierran
    useEffect(() => {
        if (!open) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const initial = user?.name.trim().charAt(0).toUpperCase() || "?";

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="user-menu"
                aria-label="Menú de usuario"
                className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-border/60 md:pr-2"
            >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {initial}
                </span>

                <span className="hidden max-w-32 truncate text-sm font-medium md:block">
                    {user?.name}
                </span>

                <ChevronDown
                    size={16}
                    className={`hidden text-muted transition-transform md:block ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            {open && (
                <div
                    id="user-menu"
                    className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-background p-1.5 shadow-lg"
                >
                    <div className="px-3 py-2">
                        <p className="truncate text-sm font-medium">
                            {user?.name}
                        </p>
                        <p className="truncate text-xs text-muted">
                            {user?.email}
                        </p>
                    </div>

                    <div className="my-1 border-t border-border" />

                    <Link
                        to="/account"
                        onClick={() => setOpen(false)}
                        className={itemClass}
                    >
                        <UserRound size={16} />
                        Mi cuenta
                    </Link>

                    <button type="button" onClick={toggle} className={itemClass}>
                        {dark ? <Sun size={16} /> : <Moon size={16} />}
                        {dark ? "Modo claro" : "Modo oscuro"}
                    </button>

                    <button
                        type="button"
                        onClick={logout}
                        className={`${itemClass} text-expense`}
                    >
                        <LogOut size={16} />
                        Cerrar sesión
                    </button>
                </div>
            )}
        </div>
    );
}