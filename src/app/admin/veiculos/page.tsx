"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, X, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  listarVeiculos,
  criarVeiculoAction,
  editarVeiculoAction,
  desactivarVeiculoAction,
} from "@/lib/actions";

interface Veiculo {
  id: number;
  placa: string;
  marca: string;
  modelo: string;
  ano: number;
  capacidade: number;
  activo: boolean;
}

export default function VeiculosPage() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState({ sucesso: false, texto: "" });
  const [form, setForm] = useState({
    placa: "", marca: "", modelo: "", ano: "", capacidade: "",
  });

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    const res = await listarVeiculos();
    if (res.sucesso) setVeiculos(res.dados as unknown as Veiculo[]);
  }

  function preencherForm(v: Veiculo) {
    setForm({ placa: v.placa, marca: v.marca, modelo: v.modelo, ano: String(v.ano), capacidade: String(v.capacidade) });
    setEditando(v.id);
    setMostrarForm(true);
  }

  function resetForm() {
    setForm({ placa: "", marca: "", modelo: "", ano: "", capacidade: "" });
    setEditando(null);
    setMostrarForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensagem({ sucesso: false, texto: "" });
    const fd = new FormData();
    if (editando) fd.set("id", String(editando));
    fd.set("placa", form.placa);
    fd.set("marca", form.marca);
    fd.set("modelo", form.modelo);
    fd.set("ano", form.ano);
    fd.set("capacidade", form.capacidade);

    const res = editando ? await editarVeiculoAction(fd) : await criarVeiculoAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) { resetForm(); await carregarDados(); }
  }

  async function handleDesactivar(id: number) {
    const fd = new FormData();
    fd.set("id", String(id));
    const res = await desactivarVeiculoAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) await carregarDados();
  }

  const filtrados = veiculos.filter((v) =>
    [v.placa, v.marca, v.modelo].some((s) => s?.toLowerCase().includes(filtro.toLowerCase()))
  );

  const colunas = [
    { key: "placa", header: "Placa" },
    { key: "marca", header: "Marca" },
    { key: "modelo", header: "Modelo" },
    { key: "ano", header: "Ano" },
    { key: "capacidade", header: "Capacidade" },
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
        <h1 className="text-2xl font-bold text-gray-800">Veículos</h1>
        <Button onClick={() => { resetForm(); setMostrarForm(!mostrarForm); }}>
          {mostrarForm ? <X size={16} className="mr-1" /> : <Plus size={16} className="mr-1" />}
          {mostrarForm ? "Cancelar" : "Novo Veículo"}
        </Button>
      </div>

      {mensagem.texto && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${mensagem.sucesso ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {mensagem.texto}
        </div>
      )}

      {mostrarForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          <Input label="Placa" value={form.placa} onChange={(e) => setForm({ ...form, placa: e.target.value })} required />
          <Input label="Marca" value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} required />
          <Input label="Modelo" value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} required />
          <Input label="Ano" type="number" value={form.ano} onChange={(e) => setForm({ ...form, ano: e.target.value })} required />
          <Input label="Capacidade" type="number" value={form.capacidade} onChange={(e) => setForm({ ...form, capacidade: e.target.value })} required />
          <div className="md:col-span-2 lg:col-span-3 flex gap-2 mt-2">
            <Button type="submit">{editando ? "Actualizar" : "Criar"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Limpar</Button>
          </div>
        </form>
      )}

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        <input type="text" placeholder="Pesquisar veículos..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]}
          acoes={(item) => (
            <div className="flex gap-2 justify-end">
              <Button variant="outline" tamanho="sm" onClick={() => preencherForm(item as unknown as Veiculo)}><Pencil size={14} className="mr-1" /> Editar</Button>
              <Button variant="danger" tamanho="sm" onClick={() => handleDesactivar(item.id as number)}>Desactivar</Button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
