"use client";

import { useEffect, useState } from "react";
import { Bus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  listarViagensDisponiveis,
  listarAssentosDisponiveis,
  reservarAssentoAction,
  obterEstudantePorUtilizadorId,
} from "@/lib/actions";
import { obterSessaoCliente, type DadosSessao } from "@/lib/session-client";

interface Viagem {
  id: number;
  data: string;
  rota: { origem: string; destino: string };
  horario: { horaPartida: string; horaChegada?: string | null };
  veiculo: { placa: string; marca: string; modelo: string; capacidade: number };
  reservas: { status: string }[];
}

export default function ViagensPage() {
  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [sessao, setSessao] = useState<DadosSessao | null>(null);
  const [erro, setErro] = useState("");
  const [reservandoId, setReservandoId] = useState<number | null>(null);
  const [assentos, setAssentos] = useState<number[]>([]);
  const [assentoSelecionado, setAssentoSelecionado] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [msgTipo, setMsgTipo] = useState<"sucesso" | "erro">("sucesso");

  useEffect(() => {
    (async () => {
      const s = await obterSessaoCliente();
      setSessao(s);
      const res = await listarViagensDisponiveis();
      if (res.sucesso && res.dados) {
        setViagens(res.dados as unknown as Viagem[]);
      } else {
        setErro((res as { mensagem?: string }).mensagem ?? "Erro ao carregar viagens");
      }
    })();
  }, []);

  async function abrirReserva(viagemId: number) {
    setReservandoId(viagemId);
    setAssentoSelecionado("");
    setMensagem("");
    const res = await listarAssentosDisponiveis(viagemId);
    if (res.sucesso && res.dados) {
      setAssentos(res.dados as unknown as number[]);
    } else {
      setAssentos([]);
      setMensagem((res as { mensagem?: string }).mensagem ?? "Erro ao carregar assentos");
      setMsgTipo("erro");
    }
  }

  async function confirmarReserva() {
    if (!reservandoId || !assentoSelecionado || !sessao) return;

    const estudanteRes = await obterEstudantePorUtilizadorId(sessao.id);
    if (!estudanteRes.sucesso || !estudanteRes.dados) {
      setMensagem("Erro ao identificar estudante");
      setMsgTipo("erro");
      return;
    }

    const estudanteId = (estudanteRes.dados as { id: number }).id;
    const formData = new FormData();
    formData.set("viagemId", String(reservandoId));
    formData.set("assento", assentoSelecionado);
    formData.set("estudanteId", String(estudanteId));

    const res = await reservarAssentoAction(formData);
    if (res.sucesso) {
      setMensagem("Reserva confirmada com sucesso!");
      setMsgTipo("sucesso");
      setReservandoId(null);
      const refresh = await listarViagensDisponiveis();
      if (refresh.sucesso && refresh.dados) setViagens(refresh.dados as unknown as Viagem[]);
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

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Bus className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-gray-800">Viagens Disponíveis</h1>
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

      {erro && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {erro}
        </div>
      )}

      <div className="space-y-4">
        {viagens.length === 0 && !erro && (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center text-gray-500">
            Nenhuma viagem disponível no momento
          </div>
        )}

        {viagens.map((viagem) => {
          const assentosDisponiveis = viagem.veiculo.capacidade - viagem.reservas.length;
          return (
            <div key={viagem.id} className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">{formatarData(viagem.data)}</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {viagem.rota.origem} → {viagem.rota.destino}
                  </p>
                  <div className="flex gap-6 mt-2 text-sm text-gray-600">
                    <span>🕐 {viagem.horario.horaPartida}</span>
                    <span>🚌 {viagem.veiculo.marca} {viagem.veiculo.modelo} ({viagem.veiculo.placa})</span>
                    <span className={`font-medium ${assentosDisponiveis > 0 ? "text-green-600" : "text-red-600"}`}>
                      {assentosDisponiveis} assento(s) disponível(is)
                    </span>
                  </div>
                </div>
                <Button
                  variant="primary"
                  tamanho="sm"
                  onClick={() => abrirReserva(viagem.id)}
                  disabled={assentosDisponiveis === 0}
                >
                  Reservar
                </Button>
              </div>

              {reservandoId === viagem.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-700 mb-2">Seleccione o assento:</p>
                  {assentos.length === 0 ? (
                    <p className="text-sm text-red-600">Nenhum assento disponível</p>
                  ) : (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {assentos.map((a) => (
                        <button
                          key={a}
                          onClick={() => setAssentoSelecionado(String(a))}
                          className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                            assentoSelecionado === String(a)
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="success"
                      tamanho="sm"
                      onClick={confirmarReserva}
                      disabled={!assentoSelecionado}
                    >
                      Confirmar Reserva
                    </Button>
                    <Button variant="outline" tamanho="sm" onClick={() => setReservandoId(null)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
