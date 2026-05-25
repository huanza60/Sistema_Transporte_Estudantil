"use client";

import { useEffect, useState } from "react";
import { Users, Car, Bus, Route, ClipboardList, FileText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { obterRelatorios } from "@/lib/actions";

function obterAdminDaSessao() {
  try {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith("sessao="));
    if (!cookie) return null;
    const base64 = cookie.split("=")[1];
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const [dados, setDados] = useState<Record<string, number>>({});
  const [adminNome, setAdminNome] = useState("");

  useEffect(() => {
    const sessao = obterAdminDaSessao();
    if (sessao) setAdminNome(sessao.nome);
  }, []);

  useEffect(() => {
    obterRelatorios().then((res) => {
      if (res.sucesso && res.dados) {
        const d = res.dados as Record<string, unknown>;
        setDados({
          totalEstudantes: Number(d.totalEstudantes),
          totalMotoristas: Number(d.totalMotoristas),
          totalVeiculos: Number(d.totalVeiculos),
          totalRotas: Number(d.totalRotas),
          totalViagens: Number(d.totalViagens),
          totalReservas: Number(d.totalReservas),
        });
      }
    });
  }, []);

  const cards = [
    { titulo: "Total Estudantes", valor: dados.totalEstudantes ?? 0, icone: <Users />, cor: "blue" },
    { titulo: "Total Motoristas", valor: dados.totalMotoristas ?? 0, icone: <Car />, cor: "green" },
    { titulo: "Total Veículos", valor: dados.totalVeiculos ?? 0, icone: <Bus />, cor: "purple" },
    { titulo: "Total Rotas", valor: dados.totalRotas ?? 0, icone: <Route />, cor: "yellow" },
    { titulo: "Total Viagens", valor: dados.totalViagens ?? 0, icone: <ClipboardList />, cor: "red" },
    { titulo: "Total Reservas", valor: dados.totalReservas ?? 0, icone: <FileText />, cor: "blue" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        Bem-vindo, {adminNome || "Administrador"}
      </h1>
      <p className="text-gray-500 mb-6">Painel de controlo do Transporte Estudantil - Tete</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card
            key={card.titulo}
            titulo={card.titulo}
            valor={card.valor}
            icone={card.icone}
            cor={card.cor}
          />
        ))}
      </div>
    </div>
  );
}
