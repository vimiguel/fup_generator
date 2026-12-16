// Limites do texto escrito pelo redator no modelo FUP v2 (SPEC-033, RN36). Medidos nas caixas do modelo
// (fonte 8, ~11 px por linha) e conferidos na página real do Antifraude. Sem LLM: a aplicação confere.

/** Caracteres por campo de cada item e máximo de itens por bloco (RN36). */
export const LIMITES = {
  destaques: { itens: 3, titulo: 50, descricao: 140 },
  outras_entregas: { itens: 4, texto: 75 },
  proximos_passos: { itens: 4, titulo: 30, descricao: 60 },
  backlog: { descricao: 60 },
} as const;

/** Nome de cada bloco e campo na mensagem ao analista. */
const NOME_BLOCO: Record<keyof typeof LIMITES, string> = {
  destaques: "Destaque",
  outras_entregas: "Outra entrega",
  proximos_passos: "Próximo passo",
  backlog: "Backlog",
};
const NOME_CAMPO: Record<string, string> = { titulo: "título", descricao: "descrição", texto: "texto" };

/** Texto do redator na forma conferida (os mesmos blocos do agente). */
export type TextoConferido = {
  destaques: { titulo: string; descricao: string }[];
  outras_entregas: { texto: string }[];
  proximos_passos: { titulo: string; descricao: string }[];
  backlog: { epico: string; descricao: string }[];
};

export type Excesso = {
  bloco: keyof typeof LIMITES;
  /** Posição do item no bloco (0 = primeiro); null quando o bloco tem itens demais. */
  item: number | null;
  campo: string | null;
  tamanho: number;
  limite: number;
};

/** RN36: aponta cada campo acima do limite e cada bloco com itens demais. */
export function conferirLimites(t: TextoConferido): Excesso[] {
  const excessos: Excesso[] = [];
  for (const bloco of Object.keys(LIMITES) as (keyof typeof LIMITES)[]) {
    const limites = LIMITES[bloco] as Record<string, number>;
    const itens = t[bloco] as Record<string, string>[];
    if (limites.itens !== undefined && itens.length > limites.itens) {
      excessos.push({ bloco, item: null, campo: null, tamanho: itens.length, limite: limites.itens });
    }
    itens.forEach((it, i) => {
      for (const [campo, limite] of Object.entries(limites)) {
        if (campo === "itens") continue;
        const tamanho = (it[campo] ?? "").trim().length;
        if (tamanho > limite) excessos.push({ bloco, item: i, campo, tamanho, limite });
      }
    });
  }
  return excessos;
}

/** Ex.: "Destaque 2, descrição: 260 de 140 caracteres" ou "Destaques: 5 itens, máximo 3". */
export function descreverExcesso(e: Excesso, epico?: string): string {
  if (e.item === null) return `${NOME_BLOCO[e.bloco]}: ${e.tamanho} itens, máximo ${e.limite}`;
  const qual = e.bloco === "backlog" && epico ? `Backlog "${epico}"` : `${NOME_BLOCO[e.bloco]} ${e.item + 1}`;
  return `${qual}, ${NOME_CAMPO[e.campo!] ?? e.campo}: ${e.tamanho} de ${e.limite} caracteres`;
}
