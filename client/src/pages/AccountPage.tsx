import { PasswordForm } from "../components/PasswordForm";
import { ProfileForm } from "../components/ProfileForm";

export function AccountPage() {
    return (
        <div className="space-y-8 motion-safe:animate-fade-up">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Cuenta</h1>
                <p className="mt-1 text-sm text-muted">
                    Tus datos y la seguridad de tu acceso.
                </p>
            </div>

            <div className="max-w-xl space-y-6">
                <ProfileForm />
                <PasswordForm />
            </div>
        </div>
    );
}