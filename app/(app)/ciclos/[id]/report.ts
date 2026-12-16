// Chamadas do report do ciclo (SPEC-034) feitas pela tela: uma página por projeto e a junção no fim.
import type { ChamadasReport } from "@/lib/ciclo/sequencia-report";

const ERRO_TEMPO = "A geração do report passou do tempo limite. Gere de novo.";

async function postar(url: string, corpo: object) {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    if (!r.ok) return { ok: false as const, erro: r.status === 504 ? ERRO_TEMPO : "O servidor recusou o pedido. Gere de novo." };
    return (await r.json()) as { ok: true; valor: string } | { ok: false; erro: string };
  } catch {
    return { ok: false as const, erro: ERRO_TEMPO };
  }
}

export function chamadasReport(cicloId: string): ChamadasReport {
  return {
    pagina: (projetoId) => postar(`/api/ciclos/${cicloId}/report/projeto`, { projetoId }),
    juntar: (paginas) => postar(`/api/ciclos/${cicloId}/report/juntar`, { paginas }),
  };
}
