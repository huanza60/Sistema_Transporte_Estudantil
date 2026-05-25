"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Car,
  Route,
  Clock,
  Bus,
  ClipboardList,
  FileText,
  LogOut,
} from "lucide-react";

const links = [
  { href: "/admin/dashboard", label: "Dashboard", icone: LayoutDashboard },
  { href: "/admin/estudantes", label: "Estudantes", icone: Users },
  { href: "/admin/motoristas", label: "Motoristas", icone: Car },
  { href: "/admin/veiculos", label: "Veículos", icone: Bus },
  { href: "/admin/rotas", label: "Rotas", icone: Route },
  { href: "/admin/horarios", label: "Horários", icone: Clock },
  { href: "/admin/viagens", label: "Viagens", icone: ClipboardList },
  { href: "/admin/reservas", label: "Reservas", icone: FileText },
  { href: "/admin/relatorios", label: "Relatórios", icone: FileText },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold">Transporte Tete</h2>
        <p className="text-sm text-gray-400">Administrador</p>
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
