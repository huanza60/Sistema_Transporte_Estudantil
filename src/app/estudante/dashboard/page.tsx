"use client";

import { useEffect, useState } from "react";
import { Route, Bus, Ticket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { obterSessaoCliente, type DadosSessao } from "@/lib/session-client";
import {
  listarRotasDisponiveis,
  listarViagensDisponiveis,
  listarMinhasReservas,
  obterEstudantePorUtilizadorId,
} from "@/lib/actions";

export default function DashboardPage() {
  const [sessao, setSessao] = useState<DadosSessao | null>(null);
  const [totalRotas, setTotalRotas] = useState(0);
  const [totalViagens, setTotalViagens] = useState(0);
  const [totalReservas, setTotalReservas] = useState(0);

  useEffect(() => {
    (async () => {
      const s = await obterSessaoCliente();
      setSessao(s);

      const [rotas, viagens] = await Promise.all([
        listarRotasDisponiveis(),
        listarViagensDisponiveis(),
      ]);

      if (rotas.sucesso && rotas.dados) setTotalRotas((rotas.dados as []).length);
      if (viagens.sucesso && viagens.dados) setTotalViagens((viagens.dados as []).length);

      if (s?.id) {
        const estudanteRes = await obterEstudantePorUtilizadorId(s.id);
        if (estudanteRes.sucesso && estudanteRes.dados) {
          const minhasReservas = await listarMinhasReservas((estudanteRes.dados as { id: number }).id);
          if (minhasReservas.sucesso && minhasReservas.dados) {
            setTotalReservas((minhasReservas.dados as []).length);
          }
        }
      }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        Bem-vindo, {sessao?.nome ?? "Estudante"}
      </h1>
      <p className="text-gray-500 mb-6">Painel do Estudante - Transporte Tete</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card
          titulo="Total de Rotas Disponíveis"
          valor={totalRotas}
          icone={<Route size={28} />}
          cor="blue"
        />
        <Card
          titulo="Próximas Viagens"
          valor={totalViagens}
          icone={<Bus size={28} />}
          cor="green"
        />
        <Card
          titulo="Minhas Reservas"
          valor={totalReservas}
          icone={<Ticket size={28} />}
          cor="purple"
        />
      </div>
    </div>
  );
}
