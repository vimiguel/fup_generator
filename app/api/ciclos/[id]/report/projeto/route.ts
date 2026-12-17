import { verificarUsuarioApi } from "@/lib/acesso";
// Report do ciclo (SPEC-034): monta a página de um projeto no Canva. Uma requisição por projeto, para caber
// no tempo máximo da Vercel (D11). Protegida pelo login (proxy.ts e verificarUsuarioApi, D16).
import { gerarPaginaDoProjeto } from "@/lib/ciclo/report";
import { depsReport } from "@/lib/ciclo/report-servidor";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verificarUsuarioApi())) return Response.json({ erro: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const corpo = (await request.json().catch(() => ({}))) as { projetoId?: unknown };
  if (typeof corpo.projetoId !== "string") return Response.json({ ok: false, erro: "Projeto não informado." }, { status: 400 });
  return Response.json(await gerarPaginaDoProjeto(id, corpo.projetoId, depsReport));
}
