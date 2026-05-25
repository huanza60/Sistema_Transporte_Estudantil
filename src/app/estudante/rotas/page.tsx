"use client";

import { useEffect, useState } from "react";
import { Route } from "lucide-react";
import { listarRotasDisponiveis } from "@/lib/actions";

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
  const [erro, setErro] = useState("");

  useEffect(() => {
    (async () => {
      const res = await listarRotasDisponiveis();
      if (res.sucesso && res.dados) {
        setRotas(res.dados as unknown as Rota[]);
      } else {
        setErro((res as { mensagem?: string }).mensagem ?? "Erro ao carregar rotas");
      }
    })();
  }, []);

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Route className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-gray-800">Rotas Disponíveis</h1>
      </div>

      {erro && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {erro}
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-lg shadow-sm border">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Origem</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destino</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Distância (km)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horários Disponíveis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rotas.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma rota disponível
                </td>
              </tr>
            ) : (
              rotas.map((rota) => (
                <tr key={rota.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{rota.origem}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{rota.destino}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {rota.distanciaKm ? `${rota.distanciaKm} km` : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    <span className="text-gray-400 italic">Consulte a página de Viagens</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
