"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/products", label: "Products", icon: "box" },
  { href: "/orders/new", label: "Create Order", icon: "cart" },
  { href: "/orders", label: "Orders", icon: "list", exact: true },
  { href: "/users", label: "Users", icon: "users", adminOnly: true },
];

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
        <Icon name="plane" className="h-6 w-6" />
      </div>
      <div className="leading-tight">
        <p className="font-bold tracking-tight text-white">General Aeronautics</p>
        <p className="text-xs text-blue-200/70">Inventory &amp; Orders</p>
      </div>
    </div>
  );
}

export default function Sidebar({ open, onNavigate }) {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const isActive = (link) => (link.exact ? pathname === link.href : pathname.startsWith(link.href));

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-navy-900 p-5 transition-transform lg:translate-x-0
      ${open ? "translate-x-0" : "-translate-x-full"}`}
    >
      <Logo />
      <nav className="mt-10 flex flex-col gap-1">
        {links.filter((link) => !link.adminOnly || isAdmin).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition
              ${isActive(link) ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" : "text-blue-100/70 hover:bg-white/5 hover:text-white"}`}
          >
            <Icon name={link.icon} />
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
