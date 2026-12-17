import { verificarUsuarioApi } from "@/lib/acesso";
// Report do ciclo (SPEC-034, D15 etapa 3): junta as páginas dos projetos na ordem do ciclo e salva o link.
// Protegida pelo login (proxy.ts e verificarUsuarioApi, D16).
import { juntarReportDoCiclo } from "@/lib/ciclo/report";
import { depsReport } from "@/lib/ciclo/report-servidor";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verificarUsuarioApi())) return Response.json({ erro: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const corpo = (await request.json().catch(() => ({}))) as { paginas?: unknown };
  const paginas = corpo.paginas && typeof corpo.paginas === "object" ? (corpo.paginas as Record<string, string>) : {};
  return Response.json(await juntarReportDoCiclo(id, paginas, depsReport));
}
