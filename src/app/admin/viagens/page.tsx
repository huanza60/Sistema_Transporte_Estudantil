"use client";

import { useEffect, useState } from "react";
import { Plus, X, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  listarViagens,
  listarRotas,
  listarHorarios,
  listarVeiculos,
  listarMotoristas,
  criarViagemAction,
} from "@/lib/actions";

interface Viagem {
  id: number;
  data: string;
  realizada: boolean;
  rota: { origem: string; destino: string };
  horario: { horaPartida: string; horaChegada: string | null };
  veiculo: { placa: string };
  motorista: { utilizador: { nome: string } };
}

interface Rota { id: number; origem: string; destino: string; activa: boolean }
interface Horario { id: number; horaPartida: string; rotaId: number }
interface Veiculo { id: number; placa: string; activo: boolean }
interface Motorista { id: number; utilizador: { nome: string }; activo: boolean }

export default function ViagensPage() {
  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mensagem, setMensagem] = useState({ sucesso: false, texto: "" });
  const [form, setForm] = useState({
    data: "", rotaId: "", horarioId: "", veiculoId: "", motoristaId: "",
  });

  useEffect(() => {
    carregarDados();
    Promise.all([
      listarRotas(),
      listarHorarios(),
      listarVeiculos(),
      listarMotoristas(),
    ]).then(([r, h, v, m]) => {
      if (r.sucesso) setRotas((r.dados as unknown as Rota[]).filter((ro) => ro.activa));
      if (h.sucesso) setHorarios(h.dados as unknown as Horario[]);
      if (v.sucesso) setVeiculos((v.dados as unknown as Veiculo[]).filter((ve) => ve.activo));
      if (m.sucesso) setMotoristas((m.dados as unknown as Motorista[]).filter((mo) => mo.activo));
    });
  }, []);

  async function carregarDados() {
    const res = await listarViagens();
    if (res.sucesso) setViagens(res.dados as unknown as Viagem[]);
  }

  function resetForm() {
    setForm({ data: "", rotaId: "", horarioId: "", veiculoId: "", motoristaId: "" });
    setMostrarForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensagem({ sucesso: false, texto: "" });
    const fd = new FormData();
    fd.set("data", form.data);
    fd.set("rotaId", form.rotaId);
    fd.set("horarioId", form.horarioId);
    fd.set("veiculoId", form.veiculoId);
    fd.set("motoristaId", form.motoristaId);

    const res = await criarViagemAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) { resetForm(); await carregarDados(); }
  }

  const filtrados = viagens.filter((v) => {
    const busca = `${v.rota.origem} ${v.rota.destino} ${v.veiculo.placa} ${v.motorista.utilizador.nome}`.toLowerCase();
    return busca.includes(filtro.toLowerCase());
  });

  const opcoesRotas = rotas.map((r) => ({ value: r.id, label: `${r.origem} → ${r.destino}` }));
  const opcoesHorarios = horarios.map((h) => ({ value: h.id, label: h.horaPartida }));
  const opcoesVeiculos = veiculos.map((v) => ({ value: v.id, label: `${v.placa}` }));
  const opcoesMotoristas = motoristas.map((m) => ({ value: m.id, label: m.utilizador.nome }));

  const colunas = [
    {
      key: "data", header: "Data",
      render: (item: Record<string, unknown>) => <span>{new Date(String(item.data)).toLocaleDateString("pt-PT")}</span>,
    },
    {
      key: "rota", header: "Rota",
      render: (item: Record<string, unknown>) => {
        const r = item.rota as Record<string, string>;
        return <span>{r.origem} → {r.destino}</span>;
      },
    },
    {
      key: "horario", header: "Horário",
      render: (item: Record<string, unknown>) => {
        const h = item.horario as Record<string, string>;
        return <span>{h.horaPartida}</span>;
      },
    },
    {
      key: "veiculo", header: "Veículo",
      render: (item: Record<string, unknown>) => {
        const v = item.veiculo as Record<string, string>;
        return <span>{v.placa}</span>;
      },
    },
    {
      key: "motorista", header: "Motorista",
      render: (item: Record<string, unknown>) => {
        const m = item.motorista as Record<string, { nome: string }>;
        return <span>{m.utilizador.nome}</span>;
      },
    },
    {
      key: "realizada", header: "Realizada?",
      render: (item: Record<string, unknown>) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.realizada ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
          {item.realizada ? "Sim" : "Não"}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Viagens</h1>
        <Button onClick={() => { resetForm(); setMostrarForm(!mostrarForm); }}>
          {mostrarForm ? <X size={16} className="mr-1" /> : <Plus size={16} className="mr-1" />}
          {mostrarForm ? "Cancelar" : "Nova Viagem"}
        </Button>
      </div>

      {mensagem.texto && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${mensagem.sucesso ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {mensagem.texto}
        </div>
      )}

      {mostrarForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          <Input label="Data" type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} required />
          <Select label="Rota" opcoes={opcoesRotas} value={form.rotaId} onChange={(e) => setForm({ ...form, rotaId: e.target.value })} required />
          <Select label="Horário" opcoes={opcoesHorarios} value={form.horarioId} onChange={(e) => setForm({ ...form, horarioId: e.target.value })} required />
          <Select label="Veículo" opcoes={opcoesVeiculos} value={form.veiculoId} onChange={(e) => setForm({ ...form, veiculoId: e.target.value })} required />
          <Select label="Motorista" opcoes={opcoesMotoristas} value={form.motoristaId} onChange={(e) => setForm({ ...form, motoristaId: e.target.value })} required />
          <div className="md:col-span-2 lg:col-span-3 flex gap-2 mt-2">
            <Button type="submit">Criar</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Limpar</Button>
          </div>
        </form>
      )}

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        <input type="text" placeholder="Pesquisar viagens..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]} />
      </div>
    </div>
  );
}
