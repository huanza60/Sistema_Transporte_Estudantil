import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const rotasProtegidas: Record<string, string[]> = {
  administrador: ["/admin"],
  estudante: ["/estudante"],
  motorista: ["/motorista"],
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/login" || pathname === "/") {
    return NextResponse.next();
  }

  const sessao = request.cookies.get("sessao");

  if (!sessao) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const dados = JSON.parse(
      Buffer.from(sessao.value, "base64").toString()
    );

    for (const [perfil, prefixos] of Object.entries(rotasProtegidas)) {
      for (const prefixo of prefixos) {
        if (pathname.startsWith(prefixo) && dados.perfil !== perfil) {
          return NextResponse.redirect(new URL("/login", request.url));
        }
      }
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/estudante/:path*", "/motorista/:path*"],
};
