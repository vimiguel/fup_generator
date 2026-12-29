// O que as FUPs finalizadas do trimestre já comunicaram (SPEC-044, RN46, RN47). Sem LLM (D3).
// Entregas são casadas pelo nome: renomeada no Notion, é tratada como nova.
import type { Pacote } from "../notion/pacote";

export const chaveEntrega = (nome: string) => nome.trim();

export const estaEntregue = (status: string | null) =>
  (status ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim() === "entregue";

/** Nome da entrega → na última FUP finalizada em que apareceu, ela estava Entregue? */
export type HistoricoEntregas = ReadonlyMap<string, boolean>;

/** `pacotes`: análises aprovadas das FUPs finalizadas do trimestre, da mais recente para a mais antiga. */
export function historicoDasEntregas(pacotes: Pick<Pacote, "entregas">[]): HistoricoEntregas {
  const historico = new Map<string, boolean>();
  for (const p of pacotes) {
    for (const e of p.entregas) {
      const k = chaveEntrega(e.nome);
      if (!historico.has(k)) historico.set(k, estaEntregue(e.status));
    }
  }
  return historico;
}
