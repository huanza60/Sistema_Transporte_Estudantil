import { cookies } from "next/headers";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export async function autenticar(email: string, senha: string) {
  const utilizador = await prisma.utilizador.findUnique({ where: { email } });
  if (!utilizador) return null;

  const valida = await bcrypt.compare(senha, utilizador.senha);
  if (!valida) return null;

  return {
    id: utilizador.id,
    nome: utilizador.nome,
    email: utilizador.email,
    perfil: utilizador.perfil,
  };
}

export async function criarSessao(utilizador: {
  id: number;
  nome: string;
  email: string;
  perfil: string;
}) {
  const cookieStore = await cookies();
  const dados = Buffer.from(JSON.stringify(utilizador)).toString("base64");
  cookieStore.set("sessao", dados, {
    httpOnly: false,
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function destruirSessao() {
  const cookieStore = await cookies();
  cookieStore.delete("sessao");
}

export async function obterSessao(): Promise<{
  id: number;
  nome: string;
  email: string;
  perfil: string;
} | null> {
  const cookieStore = await cookies();
  const sessao = cookieStore.get("sessao");
  if (!sessao) return null;

  try {
    const dados = JSON.parse(Buffer.from(sessao.value, "base64").toString());
    return dados;
  } catch {
    return null;
  }
}

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 10);
}
