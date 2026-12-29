// Ler o Notion no ciclo e guardar o pacote (SPEC-019). Só a aplicação lê, sem LLM (D3); o pacote é guardado
// antes de qualquer geração ("etapa de segurança" do Miro). Ler de novo substitui o rascunho (RN29).
import { limitesDoTrimestre } from "../analise/estruturar";
import { historicoDasEntregas } from "../comparacao/comunicadas";
import { buscarFupAnterior, buscarPacotesDasFups, buscarProjetoNoCiclo, gravarPacote } from "../db";
import { ErroConexaoNotion, ErroConfiguracaoNotion, type LeitorNotion } from "../notion/api";
import { ERRO_CONEXAO, ERRO_CONFIGURACAO } from "../notion/conferir-trimestre";
import { ErroLeituraNotion, lerPacote } from "../notion/ler-pacote";
import type { Pacote } from "../notion/pacote";
import { periodoDaAnalise } from "./periodo";
import { trimestreDaData } from "./trimestre-da-data";

export const ERRO_CICLO_NAO_ENCONTRADO = "Ciclo ou projeto não encontrado.";
export const ERRO_CICLO_FINALIZADO = "Este ciclo já foi finalizado: o Notion não é lido de novo.";
export const ERRO_PROJETO_FORA_DO_CICLO = "Este projeto não faz parte do ciclo.";
export const ERRO_JA_APROVADA = "A análise deste projeto já foi aprovada neste ciclo: o Notion não é lido de novo.";
export const ERRO_SEM_EVOLUCOES =
  "O trimestre do projeto está sem o link da tabela de Evoluções. Complete o link na tela do projeto.";
export const mensagemSemTrimestre = (rotulo: string) =>
  `O projeto não tem o trimestre ${rotulo} cadastrado (data do ciclo). Cadastre o trimestre na tela do projeto.`;

/** Pacote como fica guardado na Análise: o pacote lido e a hora da leitura. */
export type PacoteGuardado = Pacote & { lido_em: string };

export type ResultadoLeitura = { ok: true; lido_em: string; vazios: string[] } | { ok: false; erro: string };

export async function lerNotionNoCiclo(
  cicloId: string,
  projetoId: string,
  ler?: LeitorNotion,
  agora: Date = new Date(),
): Promise<ResultadoLeitura> {
  const dados = await buscarProjetoNoCiclo(cicloId, projetoId);
  if (!dados) return { ok: false, erro: ERRO_CICLO_NAO_ENCONTRADO };
  if (dados.ciclo.status !== "aberto") return { ok: false, erro: ERRO_CICLO_FINALIZADO };
  if (!dados.ciclo.temProjeto) return { ok: false, erro: ERRO_PROJETO_FORA_DO_CICLO };
  if (dados.aprovadaNoCiclo) return { ok: false, erro: ERRO_JA_APROVADA };

  // RN19: o trimestre que contém a data de referência do ciclo.
  const alvo = trimestreDaData(dados.ciclo.data_referencia)!;
  const trimestre = dados.trimestres.find((t) => t.ano === alvo.ano && t.trimestre === alvo.trimestre);
  if (!trimestre) return { ok: false, erro: mensagemSemTrimestre(`${alvo.ano} ${alvo.trimestre}`) };
  if (!trimestre.evolucoes_db_id) return { ok: false, erro: ERRO_SEM_EVOLUCOES };

  // RN41: com FUP anterior (RN37), o período começa na aprovação dela, mesmo havendo aprovação mais recente
  // em ciclo aberto. Sem FUP anterior, vale a RN03: da última análise aprovada; sem ela, a semana corrente.
  const cicloAtual = { id: cicloId, data_referencia: dados.ciclo.data_referencia };
  const limites = limitesDoTrimestre(alvo.ano, alvo.trimestre);
  const fupAnterior = await buscarFupAnterior(projetoId, cicloAtual, limites);
  // RN46, RN47: todas as FUPs finalizadas do trimestre, não só a última.
  const historico = historicoDasEntregas((await buscarPacotesDasFups(projetoId, cicloAtual, limites)) as unknown as Pacote[]);
  const periodo = periodoDaAnalise(fupAnterior ? fupAnterior.aprovada_em : dados.ultimaAprovadaEm, agora);

  let pacote: Pacote;
  try {
    pacote = await lerPacote(trimestre, periodo, ler, historico);
  } catch (e) {
    if (e instanceof ErroConfiguracaoNotion) return { ok: false, erro: ERRO_CONFIGURACAO };
    if (e instanceof ErroLeituraNotion) return { ok: false, erro: `${e.message} Confira a conexão da página no Notion.` };
    if (e instanceof ErroConexaoNotion) return { ok: false, erro: ERRO_CONEXAO };
    throw e;
  }

  const guardado: PacoteGuardado = { ...pacote, lido_em: agora.toISOString() };
  const r = await gravarPacote(cicloId, projetoId, periodo, guardado);
  if (r === "ciclo-finalizado") return { ok: false, erro: ERRO_CICLO_FINALIZADO };
  if (r === "ja-aprovada") return { ok: false, erro: ERRO_JA_APROVADA };
  return { ok: true, lido_em: guardado.lido_em, vazios: pacote.vazios };
}
