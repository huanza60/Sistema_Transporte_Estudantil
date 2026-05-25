"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Route,
  Bus,
  Ticket,
  Bell,
  LogOut,
} from "lucide-react";

const links = [
  { href: "/estudante/dashboard", label: "Dashboard", icone: LayoutDashboard },
  { href: "/estudante/rotas", label: "Rotas", icone: Route },
  { href: "/estudante/viagens", label: "Viagens", icone: Bus },
  { href: "/estudante/reservas", label: "Minhas Reservas", icone: Ticket },
  { href: "/estudante/notificacoes", label: "Notificações", icone: Bell },
];

export function EstudanteSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold">Transporte Tete</h2>
        <p className="text-sm text-gray-400">Estudante</p>
      </div>
      <nav className="p-2">
        {links.map((link) => {
          const Icone = link.icone;
          const activo = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-1 transition-colors ${
                activo
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <Icone size={18} />
              {link.label}
            </Link>
          );
        })}
        <Link
          href="/login"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 mt-4"
        >
          <LogOut size={18} />
          Sair
        </Link>
      </nav>
    </aside>
  );
}
