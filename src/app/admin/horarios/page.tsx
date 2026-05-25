"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, X, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  listarHorarios,
  listarRotas,
  criarHorarioAction,
  editarHorarioAction,
  desactivarHorarioAction,
} from "@/lib/actions";

interface Horario {
  id: number;
  horaPartida: string;
  horaChegada: string | null;
  diaSemana: string;
  activo: boolean;
  rotaId: number;
  rota: { origem: string; destino: string };
}

interface Rota {
  id: number;
  origem: string;
  destino: string;
}

const diasSemana = [
  { value: "Segunda-Sexta", label: "Segunda-Sexta" },
  { value: "Sábado", label: "Sábado" },
  { value: "Domingo", label: "Domingo" },
];

export default function HorariosPage() {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState({ sucesso: false, texto: "" });
  const [form, setForm] = useState({
    horaPartida: "", horaChegada: "", diaSemana: "", rotaId: "",
  });

  useEffect(() => {
    carregarDados();
    listarRotas().then((res) => { if (res.sucesso) setRotas(res.dados as unknown as Rota[]); });
  }, []);

  async function carregarDados() {
    const res = await listarHorarios();
    if (res.sucesso) setHorarios(res.dados as unknown as Horario[]);
  }

  function preencherForm(h: Horario) {
    setForm({
      horaPartida: h.horaPartida,
      horaChegada: h.horaChegada || "",
      diaSemana: h.diaSemana,
      rotaId: String(h.rotaId),
    });
    setEditando(h.id);
    setMostrarForm(true);
  }

  function resetForm() {
    setForm({ horaPartida: "", horaChegada: "", diaSemana: "", rotaId: "" });
    setEditando(null);
    setMostrarForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensagem({ sucesso: false, texto: "" });
    const fd = new FormData();
    if (editando) fd.set("id", String(editando));
    fd.set("horaPartida", form.horaPartida);
    fd.set("horaChegada", form.horaChegada);
    fd.set("diaSemana", form.diaSemana);
    fd.set("rotaId", form.rotaId);

    const res = editando ? await editarHorarioAction(fd) : await criarHorarioAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) { resetForm(); await carregarDados(); }
  }

  async function handleDesactivar(id: number) {
    const fd = new FormData();
    fd.set("id", String(id));
    const res = await desactivarHorarioAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) await carregarDados();
  }

  const filtrados = horarios.filter((h) =>
    `${h.rota.origem} ${h.rota.destino} ${h.diaSemana}`.toLowerCase().includes(filtro.toLowerCase())
  );

  const opcoesRotas = rotas.map((r) => ({
    value: r.id,
    label: `${r.origem} → ${r.destino}`,
  }));

  const colunas = [
    { key: "horaPartida", header: "Hora Partida" },
    { key: "horaChegada", header: "Hora Chegada", render: (item: Record<string, unknown>) => <span>{String(item.horaChegada ?? "-")}</span> },
    { key: "diaSemana", header: "Dia Semana" },
    {
      key: "rota", header: "Rota",
      render: (item: Record<string, unknown>) => {
        const r = item.rota as Record<string, string>;
        return <span>{r.origem} → {r.destino}</span>;
      },
    },
    {
      key: "activo", header: "Activo",
      render: (item: Record<string, unknown>) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.activo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {item.activo ? "Sim" : "Não"}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Horários</h1>
        <Button onClick={() => { resetForm(); setMostrarForm(!mostrarForm); }}>
          {mostrarForm ? <X size={16} className="mr-1" /> : <Plus size={16} className="mr-1" />}
          {mostrarForm ? "Cancelar" : "Novo Horário"}
        </Button>
      </div>

      {mensagem.texto && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${mensagem.sucesso ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {mensagem.texto}
        </div>
      )}

      {mostrarForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          <Input label="Hora Partida" type="time" value={form.horaPartida} onChange={(e) => setForm({ ...form, horaPartida: e.target.value })} required />
          <Input label="Hora Chegada" type="time" value={form.horaChegada} onChange={(e) => setForm({ ...form, horaChegada: e.target.value })} />
          <Select label="Dia Semana" opcoes={diasSemana} value={form.diaSemana} onChange={(e) => setForm({ ...form, diaSemana: e.target.value })} required />
          <Select label="Rota" opcoes={opcoesRotas} value={form.rotaId} onChange={(e) => setForm({ ...form, rotaId: e.target.value })} required />
          <div className="md:col-span-2 lg:col-span-3 flex gap-2 mt-2">
            <Button type="submit">{editando ? "Actualizar" : "Criar"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Limpar</Button>
          </div>
        </form>
      )}

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        <input type="text" placeholder="Pesquisar horários..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]}
          acoes={(item) => (
            <div className="flex gap-2 justify-end">
              <Button variant="outline" tamanho="sm" onClick={() => preencherForm(item as unknown as Horario)}><Pencil size={14} className="mr-1" /> Editar</Button>
              <Button variant="danger" tamanho="sm" onClick={() => handleDesactivar(item.id as number)}>Desactivar</Button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
