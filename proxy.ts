import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, tokenValido } from "./lib/sessao";

// Verificação central da senha única (D8, SPEC-004): toda página e rota de API passa por aqui.
// Falha fechada: sem APP_PASSWORD, ninguém entra.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/entrar") return NextResponse.next();

  const logado = await tokenValido(request.cookies.get(COOKIE_SESSAO)?.value, process.env.APP_PASSWORD);
  if (logado) return NextResponse.next();

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const entrar = new URL("/entrar", request.url);
  entrar.searchParams.set("de", pathname + search);
  return NextResponse.redirect(entrar);
}

// Arquivos estáticos e favicon ficam fora da verificação (SPEC-004, casos de borda).
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
