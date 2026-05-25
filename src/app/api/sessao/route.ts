import { obterSessao } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const sessao = await obterSessao();
  if (!sessao) return NextResponse.json(null, { status: 401 });
  return NextResponse.json(sessao);
}
