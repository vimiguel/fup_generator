// Ações de cada ciclo na lista de Ciclos de FUP (SPEC-043).
// RN34: o ciclo finalizado tem um único report no Canva; RN11: ciclo finalizado não reabre, só é consultado.

export const DICA_CANVA = "Abre o report no Canva, em nova aba";
export const SEM_REPORT = "Report não encontrado";

export type CanvaNaLista = { link: string } | { motivo: string };

export type AcoesDoCiclo = {
  /** Botão "Abrir no Canva": só em ciclo finalizado; sem link, desligado com o motivo. */
  canva: CanvaNaLista | null;
  destino: { rotulo: string; href: string };
};

export function canvaDoCiclo(canva_link: string | null | undefined): CanvaNaLista {
  return canva_link ? { link: canva_link } : { motivo: SEM_REPORT };
}

export function acoesDoCicloNaLista(c: { id: string; status: string; canva_link: string | null }): AcoesDoCiclo {
  if (c.status !== "finalizado") return { canva: null, destino: { rotulo: "Abrir ciclo", href: `/ciclos/${c.id}` } };
  return { canva: canvaDoCiclo(c.canva_link), destino: { rotulo: "Ver análises", href: `/ciclos/${c.id}/fechado` } };
}
