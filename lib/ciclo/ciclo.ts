// Regras do Ciclo de FUP com dados reais (SPEC-016, D7, RN11, RN19). Sem banco: usadas pela tela e pelo servidor.
import { temTrimestreDaData, trimestreDaData } from "./trimestre-da-data";

export type StatusCiclo = "aberto" | "finalizado";
/** Status da análise de um Projeto do ciclo, na tela. */
/** "notion-lido": rascunho só com o pacote, sem o texto gerado (SPEC-019). */
export type StatusProjetoNoCiclo = "nao-gerada" | "notion-lido" | "revisar" | "aprovada";

type AnaliseLida = { status: "rascunho" | "aprovada" | "descartada"; conteudo?: unknown };

/** RN12: cada ciclo tem a sua análise do projeto. Aprovada vale primeiro; descartada não conta. */
export function statusDoProjeto(analises: AnaliseLida[]): StatusProjetoNoCiclo {
  if (analises.some((a) => a.status === "aprovada")) return "aprovada";
  const rascunho = analises.find((a) => a.status === "rascunho");
  if (rascunho) return rascunho.conteudo === null ? "notion-lido" : "revisar";
  return "nao-gerada";
}

type CicloParaFechar = { status: StatusCiclo; projetos: { status: StatusProjetoNoCiclo }[]; canva_link: string | null };

/**
 * Motivo para não fechar o ciclo, ou null se pode. D7: todos os Projetos do ciclo com Análise aprovada.
 * RN34 (SPEC-035): só com o report gerado. RN11: finalizado não muda.
 */
export function motivoParaNaoFechar(ciclo: CicloParaFechar): string | null {
  if (ciclo.status !== "aberto") return "O ciclo já está fechado.";
  if (ciclo.projetos.length === 0 || ciclo.projetos.some((p) => p.status !== "aprovada")) {
    return "O ciclo só pode ser fechado quando todos os projetos têm a análise aprovada.";
  }
  if (!ciclo.canva_link) return "Gere o report do ciclo antes de fechar.";
  return null;
}

export function podeFecharCiclo(ciclo: CicloParaFechar): boolean {
  return motivoParaNaoFechar(ciclo) === null;
}

/** RN19: rótulo do trimestre usado pelo projeto no ciclo, ou null se ele não tem mais esse trimestre. */
export function trimestreUsado(trimestres: { ano: number; trimestre: string }[], dataReferencia: string): string | null {
  const alvo = trimestreDaData(dataReferencia);
  return alvo && temTrimestreDaData(trimestres, dataReferencia) ? `${alvo.ano} ${alvo.trimestre}` : null;
}

/** RN31: "Gerar todas as análises" gera só os projetos do ciclo sem análise gerada (sem texto ou sem análise). */
export function pendentesDeGeracao<T extends { status: StatusProjetoNoCiclo }>(projetos: T[]): T[] {
  return projetos.filter((p) => p.status === "nao-gerada" || p.status === "notion-lido");
}
