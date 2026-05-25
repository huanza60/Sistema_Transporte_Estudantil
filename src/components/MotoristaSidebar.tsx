"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bus,
  AlertTriangle,
  LogOut,
} from "lucide-react";

const links = [
  { href: "/motorista/dashboard", label: "Dashboard", icone: LayoutDashboard },
  { href: "/motorista/viagens", label: "Minhas Viagens", icone: Bus },
  { href: "/motorista/ocorrencias", label: "Ocorrências", icone: AlertTriangle },
];

export function MotoristaSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold">Transporte Tete</h2>
        <p className="text-sm text-gray-400">Motorista</p>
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
