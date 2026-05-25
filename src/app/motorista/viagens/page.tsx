"use client";

import React, { useState, useEffect } from "react";
import { obterSessaoCliente } from "@/lib/session-client";
import {
  obterMotoristaPorUtilizadorId,
  listarMinhasViagensCompleto,
  confirmarViagemAction,
} from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { ChevronDown, ChevronRight, CheckCircle, Users } from "lucide-react";

interface Reserva {
  id: number;
  assento: number;
  status: string;
  estudante: {
    id: number;
    matricula: string;
    curso: string;
    utilizador: { nome: string; email: string };
  };
}

interface Viagem {
  id: number;
  data: string;
  realizada: boolean;
  rota: { origem: string; destino: string };
  horario: { horaPartida: string; horaChegada: string | null; diaSemana: string };
  veiculo: { placa: string; modelo: string; capacidade: number };
  reservas: Reserva[];
}

export default function MotoristaViagensPage() {
  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandido, setExpandido] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");

  async function carregarViagens() {
    const sessao = obterSessaoCliente();
    if (!sessao) return;

    const motoristaRes = await obterMotoristaPorUtilizadorId(sessao.id);
    if (!motoristaRes.sucesso || !motoristaRes.dados) return;

    const res = await listarMinhasViagensCompleto(motoristaRes.dados.id);
    if (res.sucesso && res.dados) {
      setViagens(res.dados as unknown as Viagem[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    carregarViagens();
  }, []);

  async function handleConfirmar(id: number) {
    const formData = new FormData();
    formData.set("id", String(id));
    const res = await confirmarViagemAction(formData);
    setMensagem(res.mensagem);
    if (res.sucesso) {
      await carregarViagens();
    }
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleDateString("pt-MZ");
  }

  if (loading) {
    return <div className="text-gray-500">Carregando...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Minhas Viagens</h1>

      {mensagem && (
        <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
          {mensagem}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase" />
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rota</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horário</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Veículo</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Realizada?</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acções</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {viagens.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma viagem encontrada
                </td>
              </tr>
            ) : (
              viagens.map((viagem) => {
                const ocupados = viagem.reservas.filter((r) => r.status === "confirmada").length;
                const disponiveis = viagem.veiculo.capacidade - ocupados;
                const isExpanded = expandido === viagem.id;

                return (
                  <React.Fragment key={viagem.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => setExpandido(isExpanded ? null : viagem.id)}
                          className="text-gray-400 hover:text-gray-700"
                        >
                          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {formatarData(viagem.data)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {viagem.rota.origem} → {viagem.rota.destino}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {viagem.horario.horaPartida}
                        {viagem.horario.horaChegada && ` - ${viagem.horario.horaChegada}`}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {viagem.veiculo.placa} ({viagem.veiculo.modelo})
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {viagem.realizada ? (
                          <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-1 rounded-full text-xs font-medium">
                            <CheckCircle size={14} /> Sim
                          </span>
                        ) : (
                          <span className="text-yellow-700 bg-yellow-50 px-2 py-1 rounded-full text-xs font-medium">
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-right">
                        {!viagem.realizada && (
                          <Button
                            variant="success"
                            tamanho="sm"
                            onClick={() => handleConfirmar(viagem.id)}
                          >
                            Confirmar Realização
                          </Button>
                        )}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-gray-50">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                            <Users size={16} />
                            Reservas ({viagem.reservas.length} ocupados · {disponiveis} disponíveis)
                          </div>
                          {viagem.reservas.length === 0 ? (
                            <p className="text-sm text-gray-500">Nenhuma reserva para esta viagem.</p>
                          ) : (
                            <table className="min-w-full text-sm">
                              <thead>
                                <tr className="border-b border-gray-200">
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Estudante</th>
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Email</th>
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Matrícula</th>
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Assento</th>
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {viagem.reservas.map((reserva) => (
                                  <tr key={reserva.id} className="border-b border-gray-100">
                                    <td className="px-3 py-2 text-gray-700">{reserva.estudante.utilizador.nome}</td>
                                    <td className="px-3 py-2 text-gray-500">{reserva.estudante.utilizador.email}</td>
                                    <td className="px-3 py-2 text-gray-700">{reserva.estudante.matricula}</td>
                                    <td className="px-3 py-2 text-gray-700">{reserva.assento}</td>
                                    <td className="px-3 py-2">
                                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                        reserva.status === "confirmada"
                                          ? "bg-green-50 text-green-700"
                                          : reserva.status === "cancelada"
                                          ? "bg-red-50 text-red-700"
                                          : "bg-gray-50 text-gray-700"
                                      }`}>
                                        {reserva.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
