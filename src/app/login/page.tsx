"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Bus } from "lucide-react";

export default function LoginPage() {
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErro("");

    const formData = new FormData(e.currentTarget);
    const result = await loginAction(formData);

    if (!result.sucesso) {
      setErro(result.mensagem ?? "Erro desconhecido");
      setLoading(false);
      return;
    }

    const perfil = result.perfil;
    if (perfil === "administrador") router.push("/admin/dashboard");
    else if (perfil === "estudante") router.push("/estudante/dashboard");
    else if (perfil === "motorista") router.push("/motorista/dashboard");
    else router.push("/login");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Bus className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Transporte Estudantil
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Província de Tete, Moçambique
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="seu@email.com"
            required
          />
          <Input
            label="Senha"
            name="senha"
            type="password"
            placeholder="••••••"
            required
          />

          {erro && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {erro}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-xs text-gray-500">
          <p className="font-medium mb-1">Credenciais de teste:</p>
          <p>Admin: admin@transporte.tete / 123456</p>
          <p>Estudante: estudante@transporte.tete / 123456</p>
          <p>Motorista: motorista@transporte.tete / 123456</p>
        </div>
      </div>
    </div>
  );
}
