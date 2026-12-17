import { verificarUsuarioApi } from "@/lib/acesso";
// Gerar a análise de um projeto do ciclo (SPEC-023). Uma requisição por projeto; a tela dispara várias ao
// mesmo tempo no "Gerar todas" (RN31). Responde em linhas JSON: cada etapa ao começar e, no fim, ok ou erro.
// Protegida pelo login (proxy.ts e verificarUsuarioApi, D16).
import { gerarAnaliseNoCiclo, NOME_ETAPA } from "@/lib/ciclo/gerar-analise";

// D11: plano Hobby da Vercel = até 300 s por requisição.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string; projetoId: string }> }) {
  if (!(await verificarUsuarioApi())) return Response.json({ erro: "Não autorizado" }, { status: 401 });
  const { id, projetoId } = await params;
  const corpo = (await request.json().catch(() => ({}))) as { lerSeFaltar?: unknown };
  const codificar = new TextEncoder();
  const fluxo = new ReadableStream<Uint8Array>({
    async start(controle) {
      const enviar = (linha: object) => controle.enqueue(codificar.encode(JSON.stringify(linha) + "\n"));
      const r = await gerarAnaliseNoCiclo(id, projetoId, {
        lerSeFaltar: corpo.lerSeFaltar === true,
        aoEtapa: (e) => enviar({ etapa: e, nome: NOME_ETAPA[e] }),
      });
      enviar(r.ok ? { fim: "ok", ms: r.ms } : { fim: "erro", erro: r.erro });
      controle.close();
    },
  });
  return new Response(fluxo, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
