import { Outlet } from "react-router";
import { BottomNav } from "./BottomNav";
import { Navbar } from "./Navbar";

export function AppLayout() {
    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-4xl px-4 pt-8 pb-[calc(6rem_+_env(safe-area-inset-bottom))] md:pb-8">
                <Outlet />
            </main>

            <BottomNav />
        </div>
    );
}