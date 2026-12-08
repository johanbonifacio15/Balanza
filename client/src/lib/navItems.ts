import { LayoutDashboard, LayoutList, PiggyBank, Tags } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
};

export const navItems: NavItem[] = [
    { to: "/", label: "Movimientos", icon: LayoutList, end: true },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/categories", label: "Categorías", icon: Tags },
    { to: "/budgets", label: "Presupuestos", icon: PiggyBank },
];