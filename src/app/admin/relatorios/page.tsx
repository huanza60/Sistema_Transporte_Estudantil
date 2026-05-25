"use client";

import { useEffect, useState } from "react";
import { Users, Car, Bus, Route, ClipboardList, FileText, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { obterRelatorios } from "@/lib/actions";

interface RelatorioDados {
  totalEstudantes: number;
  totalMotoristas: number;
  totalVeiculos: number;
  totalRotas: number;
  totalViagens: number;
  totalReservas: number;
  viagensMaisOcupacao: Array<Record<string, unknown>>;
  rotasMaisUsadas: Array<Record<string, unknown>>;
}

export default function RelatoriosPage() {
  const [dados, setDados] = useState<RelatorioDados | null>(null);

  useEffect(() => {
    obterRelatorios().then((res) => {
      if (res.sucesso) setDados(res.dados as RelatorioDados);
    });
  }, []);

  const cards = [
    { titulo: "Total Estudantes", valor: dados?.totalEstudantes ?? 0, icone: <Users />, cor: "blue" },
    { titulo: "Total Motoristas", valor: dados?.totalMotoristas ?? 0, icone: <Car />, cor: "green" },
    { titulo: "Total Veículos", valor: dados?.totalVeiculos ?? 0, icone: <Bus />, cor: "purple" },
    { titulo: "Total Rotas", valor: dados?.totalRotas ?? 0, icone: <Route />, cor: "yellow" },
    { titulo: "Total Viagens", valor: dados?.totalViagens ?? 0, icone: <ClipboardList />, cor: "red" },
    { titulo: "Total Reservas", valor: dados?.totalReservas ?? 0, icone: <FileText />, cor: "blue" },
  ];

  const colunasOcupacao = [
    {
      key: "viagem", header: "Viagem",
      render: (item: Record<string, unknown>) => `#${item.id}`,
    },
    {
      key: "rota", header: "Rota",
      render: (item: Record<string, unknown>) => {
        const r = (item.rota as Record<string, string>) || {};
        return `${r.origem || "?"} → ${r.destino || "?"}`;
      },
    },
    {
      key: "data", header: "Data",
      render: (item: Record<string, unknown>) => new Date(String(item.data)).toLocaleDateString("pt-PT"),
    },
    {
      key: "totalReservas", header: "Ocupação",
      render: (item: Record<string, unknown>) => `${item.totalReservas} reservas`,
    },
  ];

  const colunasRotas = [
    { key: "origem", header: "Origem" },
    { key: "destino", header: "Destino" },
    { key: "totalViagens", header: "Total Viagens" },
  ];

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="text-gray-700" size={24} />
        <h1 className="text-2xl font-bold text-gray-800">Relatórios</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <Card key={card.titulo} titulo={card.titulo} valor={card.valor} icone={card.icone} cor={card.cor} />
        ))}
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Viagens com Maior Ocupação</h2>
        <div className="bg-white rounded-lg border">
          <Table
            colunas={colunasOcupacao}
            dados={(dados?.viagensMaisOcupacao ?? []) as unknown as Record<string, unknown>[]}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Rotas mais Usadas</h2>
        <div className="bg-white rounded-lg border">
          <Table
            colunas={colunasRotas}
            dados={(dados?.rotasMaisUsadas ?? []) as unknown as Record<string, unknown>[]}
          />
        </div>
      </div>
    </div>
  );
}
