import { NavLink } from "react-router";
import { navItems } from "../lib/navItems";

export function BottomNav() {
    return (
        <nav
            aria-label="Secciones"
            className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
        >
            <ul className="mx-auto grid max-w-4xl grid-cols-4">
                {navItems.map(({ to, label, icon: Icon, end }) => (
                    <li key={to}>
                        <NavLink
                            to={to}
                            end={end}
                            className={({ isActive }) =>
                                `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                                    isActive ? "text-primary" : "text-muted"
                                }`
                            }
                        >
                            <Icon size={20} />
                            {label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}