// Junta o agente revisor e a conferência sem LLM no formato do campo `revisao` da Análise (SPEC-022, D13).
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Pacote } from "../notion/pacote";
import type { ClienteModelo, UsoDoAgente } from "./cliente";
import { conferirAnalise, type Conferencia } from "./conferir";
import { revisar, type Revisao } from "./revisor";

export const VERSAO_REVISAO = 1;

export type RevisaoDaAnalise = Revisao & {
  versao: typeof VERSAO_REVISAO;
  /** O que o revisor disse, antes da conferência. */
  pronta_segundo_revisor: boolean;
  conferencia: Conferencia;
  uso: UsoDoAgente[];
};

export async function revisarAnalise(
  analise: ConteudoAnaliseV2,
  pacote: Pacote,
  /** RN40: data de referência do ciclo. */
  dataReferencia: string,
  cliente?: ClienteModelo,
): Promise<RevisaoDaAnalise> {
  const { revisao, uso } = await revisar(analise, pacote, dataReferencia, cliente);
  const conferencia = conferirAnalise(analise, pacote);
  return {
    versao: VERSAO_REVISAO,
    ...revisao,
    pronta_segundo_revisor: revisao.pronta_para_enviar,
    // A conferência prevalece: citação sem fonte = não está pronta (RN01).
    pronta_para_enviar: revisao.pronta_para_enviar && conferencia.citacoes_sem_fonte.length === 0,
    conferencia,
    uso: [uso],
  };
}
