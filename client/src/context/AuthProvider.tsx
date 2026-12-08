import {useEffect, useState} from "react";
import type {ReactNode} from "react";
import {SESSION_EXPIRED_EVENT, api, clearToken, getToken, saveToken} from "../lib/api";
import type {AuthResponse, User} from "../types";
import {AuthContext} from "./authContext";
import {useQueryClient} from "@tanstack/react-query";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    const [loading, setLoading] = useState(() => getToken() !== null);
    
    const queryClient = useQueryClient();
    
    useEffect(() => {
        if (!getToken()) {
            return;
        }

        // Consulta con la api sobre el owner del token y si no sirve es descartado
        api<User>("/api/auth/me")
            .then(setUser)
            .catch(clearToken)
            .finally(() => setLoading(false));
    }, []);


    useEffect(() => {
        function handleExpired() {
            setUser(null);
            queryClient.clear();
        }

        window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);

        return () => {
            window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
        };
    }, [queryClient]);

    async function login(email: string, password: string) {
        const data = await api<AuthResponse>("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        saveToken(data.token);
        setUser(data.user);
    }

    async function register(name: string, email: string, password: string) {
        const data = await api<AuthResponse>("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });

        saveToken(data.token);
        setUser(data.user);
    }

    function logout() {
        clearToken();
        setUser(null);
        queryClient.clear();
    }

    async function updateProfile(name: string) {
        const data = await api<User>("/api/auth/profile", {
            method: "PATCH",
            body: JSON.stringify({ name }),
        });

        setUser(data);
    }

    async function changePassword(
        currentPassword: string,
        newPassword: string,
    ) {
        const data = await api<{ token: string }>("/api/auth/change-password", {
            method: "POST",
            body: JSON.stringify({ currentPassword, newPassword }),
        });

        // El token anterior ya no sirve: se guarda el nuevo para seguir con sesión
        saveToken(data.token);
    }

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, updateProfile, changePassword }}
        >
            {children}
        </AuthContext.Provider>
    );
}