"use client";

import { useEffect, useState } from "react";
import { Ticket, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  listarMinhasReservas,
  cancelarReservaAction,
  obterEstudantePorUtilizadorId,
} from "@/lib/actions";
import { obterSessaoCliente, type DadosSessao } from "@/lib/session-client";

interface Reserva {
  id: number;
  assento: number;
  status: string;
  createdAt: string;
  viagem: {
    data: string;
    rota: { origem: string; destino: string };
    horario: { horaPartida: string };
  };
}

export default function ReservasPage() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [msgTipo, setMsgTipo] = useState<"sucesso" | "erro">("sucesso");

  useEffect(() => {
    carregarReservas();
  }, []);

  async function carregarReservas() {
    const s = await obterSessaoCliente();
    if (!s?.id) return;

    const estudanteRes = await obterEstudantePorUtilizadorId(s.id);
    if (!estudanteRes.sucesso || !estudanteRes.dados) return;

    const res = await listarMinhasReservas((estudanteRes.dados as { id: number }).id);
    if (res.sucesso && res.dados) {
      setReservas(res.dados as unknown as Reserva[]);
    }
  }

  async function cancelar(reservaId: number) {
    const formData = new FormData();
    formData.set("id", String(reservaId));
    const res = await cancelarReservaAction(formData);
    if (res.sucesso) {
      setMensagem("Reserva cancelada com sucesso");
      setMsgTipo("sucesso");
      await carregarReservas();
    } else {
      setMensagem(res.mensagem);
      setMsgTipo("erro");
    }
  }

  function formatarData(dataStr: string) {
    return new Date(dataStr).toLocaleDateString("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  function statusBadge(status: string) {
    const cores: Record<string, string> = {
      confirmada: "bg-green-100 text-green-800",
      cancelada: "bg-red-100 text-red-800",
      pendente: "bg-yellow-100 text-yellow-800",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${cores[status] ?? "bg-gray-100 text-gray-800"}`}>
        {status}
      </span>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Ticket className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-gray-800">Minhas Reservas</h1>
      </div>

      {mensagem && (
        <div
          className={`px-4 py-3 rounded-lg mb-4 flex items-center justify-between ${
            msgTipo === "sucesso"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          <span>{mensagem}</span>
          <button onClick={() => setMensagem("")} className="text-current opacity-70 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Viagem (Data)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rota</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horário</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assento</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Reserva</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {reservas.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma reserva encontrada
                </td>
              </tr>
            ) : (
              reservas.map((reserva) => (
                <tr key={reserva.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700">{formatarData(reserva.viagem.data)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {reserva.viagem.rota.origem} → {reserva.viagem.rota.destino}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{reserva.viagem.horario.horaPartida}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">Assento {reserva.assento}</td>
                  <td className="px-4 py-3">{statusBadge(reserva.status)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{formatarData(reserva.createdAt)}</td>
                  <td className="px-4 py-3 text-sm text-right">
                    {reserva.status === "confirmada" && (
                      <Button variant="danger" tamanho="sm" onClick={() => cancelar(reserva.id)}>
                        Cancelar
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
