"use client";

import { useState, useEffect } from "react";
import { obterSessaoCliente } from "@/lib/session-client";
import { obterMotoristaPorUtilizadorId, listarMinhasViagens } from "@/lib/actions";
import { Card } from "@/components/ui/Card";
import { Bus, CheckCircle, Clock } from "lucide-react";

export default function MotoristaDashboardPage() {
  const [nome, setNome] = useState("");
  const [totalAtribuidas, setTotalAtribuidas] = useState(0);
  const [totalRealizadas, setTotalRealizadas] = useState(0);
  const [totalPendentes, setTotalPendentes] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregar() {
      const sessao = obterSessaoCliente();
      if (!sessao) return;

      const motoristaRes = await obterMotoristaPorUtilizadorId(sessao.id);
      if (!motoristaRes.sucesso || !motoristaRes.dados) return;

      setNome(motoristaRes.dados.utilizador.nome);

      const viagensRes = await listarMinhasViagens(motoristaRes.dados.id);
      if (!viagensRes.sucesso || !viagensRes.dados) return;

      const viagens = viagensRes.dados as { realizada: boolean }[];
      setTotalAtribuidas(viagens.length);
      setTotalRealizadas(viagens.filter((v) => v.realizada).length);
      setTotalPendentes(viagens.filter((v) => !v.realizada).length);
      setLoading(false);
    }
    carregar();
  }, []);

  if (loading) {
    return <div className="text-gray-500">Carregando...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Bem-vindo, {nome}!</h1>
      <p className="text-gray-500 mb-6">Painel do Motorista</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card
          titulo="Total Viagens Atribuídas"
          valor={totalAtribuidas}
          icone={<Bus />}
          cor="blue"
        />
        <Card
          titulo="Viagens Realizadas"
          valor={totalRealizadas}
          icone={<CheckCircle />}
          cor="green"
        />
        <Card
          titulo="Viagens Pendentes"
          valor={totalPendentes}
          icone={<Clock />}
          cor="yellow"
        />
      </div>
    </div>
  );
}
