export interface SessaoUtilizador {
  id: number;
  nome: string;
  email: string;
  perfil: string;
}

export interface AcaoRetorno {
  sucesso: boolean;
  mensagem: string;
  dados?: unknown;
}
