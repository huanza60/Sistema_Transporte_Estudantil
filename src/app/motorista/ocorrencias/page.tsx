"use client";

import { useState, useEffect } from "react";
import { obterSessaoCliente } from "@/lib/session-client";
import {
  obterMotoristaPorUtilizadorId,
  listarMinhasViagens,
  listarMinhasOcorrencias,
  registrarOcorrenciaAction,
} from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { AlertTriangle, CheckCircle } from "lucide-react";

interface Viagem {
  id: number;
  data: string;
  rota: { origem: string; destino: string };
  horario: { horaPartida: string };
}

interface Ocorrencia {
  id: number;
  tipo: string;
  descricao: string;
  resolvida: boolean;
  createdAt: string;
  viagem: {
    data: string;
    rota: { origem: string; destino: string };
    horario: { horaPartida: string };
  };
}

export default function MotoristaOcorrenciasPage() {
  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [viagemId, setViagemId] = useState("");
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  async function carregarDados() {
    const sessao = obterSessaoCliente();
    if (!sessao) return;

    const motoristaRes = await obterMotoristaPorUtilizadorId(sessao.id);
    if (!motoristaRes.sucesso || !motoristaRes.dados) return;

    const motoristaId = motoristaRes.dados.id;

    const [viagensRes, ocorrenciasRes] = await Promise.all([
      listarMinhasViagens(motoristaId),
      listarMinhasOcorrencias(motoristaId),
    ]);

    if (viagensRes.sucesso && viagensRes.dados) {
      setViagens(viagensRes.dados as unknown as Viagem[]);
    }
    if (ocorrenciasRes.sucesso && ocorrenciasRes.dados) {
      setOcorrencias(ocorrenciasRes.dados as unknown as Ocorrencia[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function formatarData(data: string) {
    return new Date(data).toLocaleDateString("pt-MZ");
  }

  function formatarDataHora(data: string) {
    return new Date(data).toLocaleString("pt-MZ");
  }

  async function handleRegistrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    const formData = new FormData();
    formData.set("viagemId", viagemId);
    formData.set("tipo", tipo);
    formData.set("descricao", descricao);

    const res = await registrarOcorrenciaAction(formData);
    if (res.sucesso) {
      setMensagem(res.mensagem);
      setViagemId("");
      setTipo("");
      setDescricao("");
      await carregarDados();
    } else {
      setErro(res.mensagem);
    }
  }

  if (loading) {
    return <div className="text-gray-500">Carregando...</div>;
  }

  const opcoesViagem = viagens.map((v) => ({
    value: v.id,
    label: `${formatarData(v.data)} - ${v.rota.origem} → ${v.rota.destino} (${v.horario.horaPartida})`,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Ocorrências</h1>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Registar Nova Ocorrência</h2>

        <form onSubmit={handleRegistrar}>
          <Select
            label="Viagem"
            value={viagemId}
            onChange={(e) => setViagemId(e.target.value)}
            opcoes={opcoesViagem}
            required
          />
          <Input
            label="Tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            placeholder="Ex: Atraso, Avaria, Acidente..."
            required
          />
          <div className="mb-4">
            <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              id="descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Descreva a ocorrência..."
              required
            />
          </div>

          {erro && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{erro}</div>
          )}
          {mensagem && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{mensagem}</div>
          )}

          <Button type="submit">Registar Ocorrência</Button>
        </form>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Ocorrências Registadas</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Viagem</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descrição</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resolvida</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {ocorrencias.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma ocorrência registada
                  </td>
                </tr>
              ) : (
                ocorrencias.map((oc) => (
                  <tr key={oc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {formatarData(oc.viagem.data)} - {oc.viagem.rota.origem} → {oc.viagem.rota.destino}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2 py-1 rounded-full text-xs font-medium">
                        <AlertTriangle size={12} />
                        {oc.tipo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">
                      {oc.descricao}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {oc.resolvida ? (
                        <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-1 rounded-full text-xs font-medium">
                          <CheckCircle size={14} /> Sim
                        </span>
                      ) : (
                        <span className="text-yellow-700 bg-yellow-50 px-2 py-1 rounded-full text-xs font-medium">
                          Pendente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatarDataHora(oc.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
