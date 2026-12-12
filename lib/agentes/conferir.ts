// Conferência sem LLM da análise escrita (SPEC-022, RN01): citação sem fonte e seções vazias.
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Pacote } from "../notion/pacote";

export type Conferencia = {
  /** Destaque ou próximo passo que cita entrega fora do pacote. */
  citacoes_sem_fonte: { onde: string; entrega: string }[];
  /** Seções sem conteúdo. */
  secoes_vazias: string[];
};

export function conferirAnalise(analise: ConteudoAnaliseV2, pacote: Pacote): Conferencia {
  const noPacote = new Set(pacote.entregas.map((e) => e.nome));
  const citacoes_sem_fonte: Conferencia["citacoes_sem_fonte"] = [];
  analise.destaques.forEach((d, i) => {
    if (!noPacote.has(d.entrega)) citacoes_sem_fonte.push({ onde: `destaques[${i + 1}]`, entrega: d.entrega });
  });
  analise.proximos_passos.forEach((p, i) => {
    if (!noPacote.has(p.entrega)) citacoes_sem_fonte.push({ onde: `proximos_passos[${i + 1}]`, entrega: p.entrega });
  });

  const secoes_vazias: string[] = [];
  if (!analise.destaques.length) secoes_vazias.push("Destaques");
  if (!analise.outras_entregas.length) secoes_vazias.push("Outras entregas");
  if (!analise.proximos_passos.length) secoes_vazias.push("Próximos passos");
  for (const b of analise.backlog) if (!b.descricao.trim()) secoes_vazias.push(`Backlog: descrição de "${b.epico}"`);
  return { citacoes_sem_fonte, secoes_vazias };
}
