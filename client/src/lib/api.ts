import type { FieldErrors } from "./validation";


const API_URL = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "balanza_token";

// Evento que se dispara cuando la API dice que la sesion ya no sirve
export const SESSION_EXPIRED_EVENT = "balanza:session-expired";

export class ApiError extends Error {
    fields?: FieldErrors;

    constructor(message: string, fields?: FieldErrors) {
        super(message);
        this.fields = fields;
    }
}

// El token se guarda en localStorage para mantener la sesion al recargar
export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// Envuelve fetch: agrega la URL base, el JSON, el token y maneja los errores
export async function api<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getToken();

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        if (
            response.status === 401 &&
            token &&
            !path.startsWith("/api/auth/login")
        ) {
            clearToken();
            window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
        }

        const body = await response.json().catch(() => null);

        throw new ApiError(body?.error ?? "Error en la petición", body?.fields);
    }

    // El 204 (DELETE) no trae cuerpo
    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}