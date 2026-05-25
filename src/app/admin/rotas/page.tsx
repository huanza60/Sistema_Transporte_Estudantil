"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, X, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  listarRotas,
  criarRotaAction,
  editarRotaAction,
  desactivarRotaAction,
} from "@/lib/actions";

interface Rota {
  id: number;
  origem: string;
  destino: string;
  provincia: string;
  distanciaKm: number | null;
  activa: boolean;
}

export default function RotasPage() {
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState({ sucesso: false, texto: "" });
  const [form, setForm] = useState({
    origem: "", destino: "", provincia: "Tete", distanciaKm: "",
  });

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    const res = await listarRotas();
    if (res.sucesso) setRotas(res.dados as unknown as Rota[]);
  }

  function preencherForm(r: Rota) {
    setForm({ origem: r.origem, destino: r.destino, provincia: r.provincia, distanciaKm: r.distanciaKm ? String(r.distanciaKm) : "" });
    setEditando(r.id);
    setMostrarForm(true);
  }

  function resetForm() {
    setForm({ origem: "", destino: "", provincia: "Tete", distanciaKm: "" });
    setEditando(null);
    setMostrarForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensagem({ sucesso: false, texto: "" });
    const fd = new FormData();
    if (editando) fd.set("id", String(editando));
    fd.set("origem", form.origem);
    fd.set("destino", form.destino);
    fd.set("provincia", form.provincia);
    if (form.distanciaKm) fd.set("distanciaKm", form.distanciaKm);

    const res = editando ? await editarRotaAction(fd) : await criarRotaAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) { resetForm(); await carregarDados(); }
  }

  async function handleDesactivar(id: number) {
    const fd = new FormData();
    fd.set("id", String(id));
    const res = await desactivarRotaAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) await carregarDados();
  }

  const filtrados = rotas.filter((r) =>
    [r.origem, r.destino, r.provincia].some((s) => s?.toLowerCase().includes(filtro.toLowerCase()))
  );

  const colunas = [
    { key: "origem", header: "Origem" },
    { key: "destino", header: "Destino" },
    { key: "provincia", header: "Província" },
    {
      key: "distanciaKm", header: "Distância (km)",
      render: (item: Record<string, unknown>) => <span>{item.distanciaKm ? `${item.distanciaKm} km` : "-"}</span>,
    },
    {
      key: "activa", header: "Activa",
      render: (item: Record<string, unknown>) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.activa ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {item.activa ? "Sim" : "Não"}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Rotas</h1>
        <Button onClick={() => { resetForm(); setMostrarForm(!mostrarForm); }}>
          {mostrarForm ? <X size={16} className="mr-1" /> : <Plus size={16} className="mr-1" />}
          {mostrarForm ? "Cancelar" : "Nova Rota"}
        </Button>
      </div>

      {mensagem.texto && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${mensagem.sucesso ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {mensagem.texto}
        </div>
      )}

      {mostrarForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          <Input label="Origem" value={form.origem} onChange={(e) => setForm({ ...form, origem: e.target.value })} required />
          <Input label="Destino" value={form.destino} onChange={(e) => setForm({ ...form, destino: e.target.value })} required />
          <Input label="Província" value={form.provincia} disabled />
          <Input label="Distância (km)" type="number" value={form.distanciaKm} onChange={(e) => setForm({ ...form, distanciaKm: e.target.value })} />
          <div className="md:col-span-2 lg:col-span-3 flex gap-2 mt-2">
            <Button type="submit">{editando ? "Actualizar" : "Criar"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Limpar</Button>
          </div>
        </form>
      )}

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        <input type="text" placeholder="Pesquisar rotas..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]}
          acoes={(item) => (
            <div className="flex gap-2 justify-end">
              <Button variant="outline" tamanho="sm" onClick={() => preencherForm(item as unknown as Rota)}><Pencil size={14} className="mr-1" /> Editar</Button>
              <Button variant="danger" tamanho="sm" onClick={() => handleDesactivar(item.id as number)}>Desactivar</Button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
