"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, X, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import {
  listarMotoristas,
  criarMotoristaAction,
  editarMotoristaAction,
  desactivarMotoristaAction,
} from "@/lib/actions";

interface Motorista {
  id: number;
  cartaConducao: string;
  telefone: string;
  activo: boolean;
  utilizador: { nome: string; email: string; telefone: string | null };
}

export default function MotoristasPage() {
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [filtro, setFiltro] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState({ sucesso: false, texto: "" });
  const [form, setForm] = useState({
    nome: "", email: "", senha: "", telefone: "", cartaConducao: "",
  });

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    const res = await listarMotoristas();
    if (res.sucesso) setMotoristas(res.dados as unknown as Motorista[]);
  }

  function preencherForm(m: Motorista) {
    setForm({
      nome: m.utilizador.nome,
      email: m.utilizador.email,
      senha: "",
      telefone: m.utilizador.telefone || "",
      cartaConducao: m.cartaConducao,
    });
    setEditando(m.id);
    setMostrarForm(true);
  }

  function resetForm() {
    setForm({ nome: "", email: "", senha: "", telefone: "", cartaConducao: "" });
    setEditando(null);
    setMostrarForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensagem({ sucesso: false, texto: "" });
    const fd = new FormData();
    if (editando) fd.set("id", String(editando));
    fd.set("nome", form.nome);
    fd.set("email", form.email);
    if (form.senha) fd.set("senha", form.senha);
    fd.set("telefone", form.telefone);
    fd.set("cartaConducao", form.cartaConducao);

    const res = editando ? await editarMotoristaAction(fd) : await criarMotoristaAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) { resetForm(); await carregarDados(); }
  }

  async function handleDesactivar(id: number) {
    const fd = new FormData();
    fd.set("id", String(id));
    const res = await desactivarMotoristaAction(fd);
    setMensagem({ sucesso: res.sucesso, texto: res.mensagem });
    if (res.sucesso) await carregarDados();
  }

  const filtrados = motoristas.filter((m) =>
    [m.utilizador.nome, m.utilizador.email, m.cartaConducao]
      .some((v) => v?.toLowerCase().includes(filtro.toLowerCase()))
  );

  const colunas = [
    { key: "nome", header: "Nome", render: (item: Record<string, unknown>) => <span>{(item.utilizador as Record<string, unknown>).nome as string}</span> },
    { key: "email", header: "Email", render: (item: Record<string, unknown>) => <span>{(item.utilizador as Record<string, unknown>).email as string}</span> },
    { key: "cartaConducao", header: "Carta Condução" },
    {
      key: "telefone", header: "Telefone",
      render: (item: Record<string, unknown>) => <span>{(item.utilizador as Record<string, unknown>).telefone as string || "-"}</span>,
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
        <h1 className="text-2xl font-bold text-gray-800">Motoristas</h1>
        <Button onClick={() => { resetForm(); setMostrarForm(!mostrarForm); }}>
          {mostrarForm ? <X size={16} className="mr-1" /> : <Plus size={16} className="mr-1" />}
          {mostrarForm ? "Cancelar" : "Novo Motorista"}
        </Button>
      </div>

      {mensagem.texto && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${mensagem.sucesso ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {mensagem.texto}
        </div>
      )}

      {mostrarForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          <Input label="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Senha" type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} placeholder={editando ? "Deixar vazio para manter" : ""} required={!editando} />
          <Input label="Telefone" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
          <Input label="Carta de Condução" value={form.cartaConducao} onChange={(e) => setForm({ ...form, cartaConducao: e.target.value })} required />
          <div className="md:col-span-2 lg:col-span-3 flex gap-2 mt-2">
            <Button type="submit">{editando ? "Actualizar" : "Criar"}</Button>
            <Button type="button" variant="outline" onClick={resetForm}>Limpar</Button>
          </div>
        </form>
      )}

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
        <input type="text" placeholder="Pesquisar motoristas..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      <div className="bg-white rounded-lg border">
        <Table colunas={colunas} dados={filtrados as unknown as Record<string, unknown>[]}
          acoes={(item) => (
            <div className="flex gap-2 justify-end">
              <Button variant="outline" tamanho="sm" onClick={() => preencherForm(item as unknown as Motorista)}><Pencil size={14} className="mr-1" /> Editar</Button>
              <Button variant="danger" tamanho="sm" onClick={() => handleDesactivar(item.id as number)}>Desactivar</Button>
            </div>
          )}
        />
      </div>
    </div>
  );
}
