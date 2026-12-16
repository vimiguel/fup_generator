// Junta os agentes de sinais e redator (SPEC-021): a partir do pacote e da parte estruturada (SPEC-020),
// preenche destaques, outras entregas, próximos passos, descrição do backlog e alertas do conteúdo v2.
import type { ConteudoAnaliseV2 } from "../analise/conteudo";
import type { Pacote } from "../notion/pacote";
import type { ClienteModelo, UsoDoAgente } from "./cliente";
import { escreverTexto, type TextoRedator } from "./redator";
import { lerSinais, type Sinais } from "./sinais";

export type AnaliseEscrita = {
  conteudo: ConteudoAnaliseV2;
  sinais: Sinais[];
  texto: TextoRedator;
  uso: UsoDoAgente[];
};

export async function escreverAnalise(
  pacote: Pacote,
  estruturado: ConteudoAnaliseV2,
  /** RN40: data de referência do ciclo. */
  dataReferencia: string,
  cliente?: ClienteModelo,
  /** Avisa quando começa a etapa do redator (SPEC-023, progresso na tela). */
  aoEscrever?: () => void,
): Promise<AnaliseEscrita> {
  const { sinais, uso } = await lerSinais(pacote.entregas, pacote.periodo, dataReferencia, cliente);
  aoEscrever?.();
  const c = estruturado.cabecalho;
  const { texto, uso: usoRedator } = await escreverTexto(
    {
      cabecalho: { projeto: c.projeto, krs: c.krs, foco: c.foco, prioridades: c.prioridades },
      quantidade_entregas: estruturado.entregas.length,
      sinais,
      backlog: estruturado.backlog.map((b) => b.epico),
      epicos_sem_prazo: estruturado.roadmap.sem_prazo,
    },
    cliente,
  );
  const descricao = new Map(texto.backlog.map((b) => [b.epico, b.descricao]));
  const conteudo: ConteudoAnaliseV2 = {
    ...estruturado,
    destaques: texto.destaques,
    outras_entregas: texto.outras_entregas.map((o) => o.texto),
    proximos_passos: texto.proximos_passos,
    backlog: estruturado.backlog.map((b) => ({ epico: b.epico, descricao: descricao.get(b.epico) ?? "" })),
    alertas: texto.alertas,
  };
  return { conteudo, sinais, texto, uso: [...uso, ...usoRedator] };
}
