import { NavLink } from "react-router";
import { navItems } from "../lib/navItems";
import { Logo } from "./Logo";
import { UserMenu } from "./UserMenu";

function linkClass({ isActive }: { isActive: boolean }) {
    return `flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
        isActive
            ? "bg-primary/10 text-foreground"
            : "text-muted hover:text-foreground"
    }`;
}

export function Navbar() {
    return (
        <header className="sticky top-0 z-10 border-b border-border bg-surface backdrop-blur-xl">
            <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4">
                <Logo />
                <nav
                    aria-label="Secciones"
                    className="hidden items-center gap-1 md:flex"
                >
                    {navItems.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            className={linkClass}
                        >
                            <Icon size={18} />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <UserMenu />
            </div>
        </header>
    );
}