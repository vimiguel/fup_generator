// Report do ciclo (SPEC-034, RN34, D15 etapa 3). Regras e passos sem banco nem Canva: tudo o que fala com
// o mundo chega em `deps` (no app, por lib/ciclo/report-servidor.ts; nos testes, falsos).
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import { ErroCanvaDesconectado } from "../canva/conexao";
import { dataBr } from "./datas";

type ProjetoLido = { id: string; nome: string; analises: { status: string; conteudo?: unknown }[] };
export type CicloLido = { id: string; data_referencia: string; status: "aberto" | "finalizado"; projetos: ProjetoLido[] };

export type DepsReport = {
  buscarCiclo(id: string): Promise<CicloLido | null>;
  conectado(): Promise<boolean>;
  token(): Promise<string>;
  /** Monta a página do projeto no Canva (SPEC-031 a SPEC-033) e devolve o id do design. */
  montarPagina(conteudo: ConteudoAnaliseV2, token: string): Promise<string>;
  /** Junta os designs, na ordem dada, num design novo com o título; devolve o link permanente. */
  juntar(token: string, designIds: string[], titulo: string): Promise<string>;
  /** Salva o link no ciclo só se ele continua aberto e com tudo aprovado (RN34). */
  salvarLink(cicloId: string, link: string): Promise<boolean>;
};

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };

const ID_DESIGN = /^[A-Za-z0-9_-]{5,40}$/;

/** RN34: motivo para o botão "Gerar report do ciclo" ficar desativado, ou null se pode gerar. */
export function motivoParaNaoGerar(c: { aberto: boolean; conectado: boolean; projetos: { aprovada: boolean }[] }): string | null {
  if (!c.aberto) return "O ciclo está fechado.";
  if (c.projetos.length === 0) return "O ciclo não tem projetos.";
  if (!c.conectado) return "Conecte o Canva para gerar o report.";
  const faltam = c.projetos.filter((p) => !p.aprovada).length;
  if (faltam) return `Aprove todas as análises para gerar o report (${faltam} sem aprovação).`;
  return null;
}

/** Título do design do ciclo: "FUP · dd/mm/aaaa" com a data de referência (FTE-012). */
export function tituloDoReport(dataReferencia: string): string {
  return `FUP · ${dataBr(dataReferencia)}`;
}

const aprovada = (p: ProjetoLido) => p.analises.find((a) => a.status === "aprovada");

async function cicloProntoParaGerar(cicloId: string, deps: DepsReport): Promise<Resultado<CicloLido>> {
  const ciclo = await deps.buscarCiclo(cicloId);
  if (!ciclo) return { ok: false, erro: "Ciclo não encontrado." };
  const motivo = motivoParaNaoGerar({
    aberto: ciclo.status === "aberto",
    conectado: await deps.conectado(),
    projetos: ciclo.projetos.map((p) => ({ aprovada: Boolean(aprovada(p)) })),
  });
  return motivo ? { ok: false, erro: motivo } : { ok: true, valor: ciclo };
}

function mensagem(erro: unknown): string {
  if (erro instanceof ErroCanvaDesconectado) return "A conexão com o Canva caiu. Conecte o Canva de novo e gere outra vez.";
  return erro instanceof Error ? erro.message : "Falha inesperada.";
}

/** Uma chamada por projeto (D11): monta a página do projeto a partir da análise aprovada. */
export async function gerarPaginaDoProjeto(cicloId: string, projetoId: string, deps: DepsReport): Promise<Resultado<string>> {
  const pronto = await cicloProntoParaGerar(cicloId, deps);
  if (!pronto.ok) return pronto;
  const projeto = pronto.valor.projetos.find((p) => p.id === projetoId);
  if (!projeto) return { ok: false, erro: "Projeto não está neste ciclo." };
  try {
    const id = await deps.montarPagina(aprovada(projeto)!.conteudo as ConteudoAnaliseV2, await deps.token());
    return { ok: true, valor: id };
  } catch (erro) {
    return { ok: false, erro: `${projeto.nome}: ${mensagem(erro)}` };
  }
}

/** Etapa final: junta as páginas na ordem do ciclo e salva só o link permanente (RN34). */
export async function juntarReportDoCiclo(
  cicloId: string,
  paginas: Record<string, string>,
  deps: DepsReport,
): Promise<Resultado<string>> {
  const pronto = await cicloProntoParaGerar(cicloId, deps);
  if (!pronto.ok) return pronto;
  const ids = pronto.valor.projetos.map((p) => paginas[p.id]);
  if (ids.some((id) => !id || !ID_DESIGN.test(id))) return { ok: false, erro: "Faltam páginas de projetos. Gere o report de novo." };
  try {
    const link = await deps.juntar(await deps.token(), ids, tituloDoReport(pronto.valor.data_referencia));
    if (!(await deps.salvarLink(cicloId, link))) {
      return { ok: false, erro: "Uma análise deixou de estar aprovada durante a geração. Gere o report de novo." };
    }
    return { ok: true, valor: link };
  } catch (erro) {
    return { ok: false, erro: `Junção das páginas: ${mensagem(erro)}` };
  }
}
