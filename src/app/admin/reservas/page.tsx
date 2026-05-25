"use client";

import { useEffect, useState } from "react";
import { Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import { listarReservas } from "@/lib/actions";

interface Reserva {
  id: number;
  assento: number;
  status: string;
  createdAt: string;
  estudante: { utilizador: { nome: string } };
  viagem: {
    data: string;
    rota: { origem: string; destino: string };
    horario: { horaPartida: string };
  };
}

const statusOpcoes = [
  { value: "", label: "Todos" },
  { value: "confirmada", label: "Confirmada" },
  { value: "cancelada", label: "Cancelada" },
];

export default function ReservasPage() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [filtro, setFiltro] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("");

  useEffect(() => {
    listarReservas().then((res) => {
      if (res.sucesso) setReservas(res.dados as unknown as Reserva[]);
    });
  }, []);

  const filtrados = reservas.filter((r) => {
    const texto = `${r.estudante.utilizador.nome} ${r.viagem.rota.origem} ${r.viagem.rota.destino}`.toLowerCase();
    const matchTexto = texto.includes(filtro.toLowerCase());
    const matchStatus = !statusFiltro || r.status === statusFiltro;
    return matchTexto && matchStatus;
  });

  const colunas = [
    {
      key: "estudante", header: "Estudante",
      render: (item: Record<string, unknown>) => {
        const e = item.estudante as Record<string, { nome: string }>;
        return <span>{e.utilizador.nome}</span>;
      },
    },
    {
      key: "viagem", header: "Viagem",
      render: (item: Record<string, unknown>) => {
        const v = item.viagem as Record<string, unknown>;
        const data = new Date(String(v.data)).toLocaleDateString("pt-PT");
        return <span>{data}</span>;
      },
    },
    {
      key: "rota", header: "Rota",
      render: (item: Record<string, unknown>) => {
        const v = item.viagem as Record<string, { origem: string; destino: string }>;
        return <span>{v.rota.origem} → {v.rota.destino}</span>;
      },
    },
    {
      key: "veiculo", header: "Veículo",
      render: () => <span>-</span>,
    },
    { key: "assento", header: "Assento" },
    {
      key: "status", header: "Status",
      render: (item: Record<string, unknown>) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          item.status === "confirmada" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {item.status === "confirmada" ? "Confirmada" : "Cancelada"}
        </span>
      ),
    },
    {
      key: "createdAt", header: "Data Reserva",
      render: (item: Record<string, unknown>) => <span>{new Date(String(item.createdAt)).toLocaleDateString("pt-PT")}</span>,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reservas</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Pesquisar reservas..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <select
            value={statusFiltro}
            onChange={(e) => setStatusFiltro(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statusOpcoes.map((op) => (
              <option key={op.value} value={op.value}>{op.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]} />
      </div>
    </div>
  );
}
