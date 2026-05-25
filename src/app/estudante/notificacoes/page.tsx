"use client";

import { useEffect, useState } from "react";
import { Bell, Mail, MailOpen } from "lucide-react";
import { listarMinhasNotificacoes } from "@/lib/actions";
import { obterSessaoCliente, type DadosSessao } from "@/lib/session-client";

interface Notificacao {
  id: number;
  mensagem: string;
  lida: boolean;
  createdAt: string;
}

export default function NotificacoesPage() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    (async () => {
      const s = await obterSessaoCliente();
      if (!s?.id) {
        setErro("Sessão não encontrada");
        return;
      }
      const res = await listarMinhasNotificacoes(s.id);
      if (res.sucesso && res.dados) {
        setNotificacoes(res.dados as unknown as Notificacao[]);
      } else {
        setErro((res as { mensagem?: string }).mensagem ?? "Erro ao carregar notificações");
      }
    })();
  }, []);

  function formatarData(dataStr: string) {
    return new Date(dataStr).toLocaleDateString("pt-PT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Bell className="text-blue-600" size={24} />
        <h1 className="text-2xl font-bold text-gray-800">Notificações</h1>
      </div>

      {erro && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {erro}
        </div>
      )}

      <div className="space-y-3">
        {notificacoes.length === 0 && !erro && (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center text-gray-500">
            Nenhuma notificação
          </div>
        )}

        {notificacoes.map((notif) => (
          <div
            key={notif.id}
            className={`bg-white rounded-lg shadow-sm border p-4 flex items-start gap-3 ${
              !notif.lida ? "border-l-4 border-l-blue-500" : ""
            }`}
          >
            <div className="mt-0.5 text-gray-400">
              {notif.lida ? <MailOpen size={18} /> : <Mail size={18} className="text-blue-500" />}
            </div>
            <div className="flex-1">
              <p className={`text-sm ${notif.lida ? "text-gray-600" : "text-gray-900 font-medium"}`}>
                {notif.mensagem}
              </p>
              <p className="text-xs text-gray-400 mt-1">{formatarData(notif.createdAt)}</p>
            </div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                notif.lida ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-700"
              }`}
            >
              {notif.lida ? "Lida" : "Não lida"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
