// Gerar a análise do projeto no ciclo (SPEC-023): dados estruturados (SPEC-020), sinais e redator (SPEC-021),
// revisor e conferência (SPEC-022). Grava conteúdo e revisão numa transação; falha sem texto parcial (RN01).
import { VERSAO_FORMATO_CONTEUDO, type ConteudoAnaliseV2 } from "../analise/conteudo";
import { limitesDoTrimestre, montarDadosEstruturados } from "../analise/estruturar";
import { ErroAgente, ErroConfiguracaoAgente, type ClienteModelo, type UsoDoAgente } from "../agentes/cliente";
import { comparar, entradaDoComparador, garantirReabertas, nomesCitaveis } from "../agentes/comparador";
import { escreverAnalise } from "../agentes/escrever-analise";
import { revisarAnalise } from "../agentes/revisar-analise";
import { historicoDasEntregas } from "../comparacao/comunicadas";
import { calcularDiferencas, comparacaoPrimeiraFup, VERSAO_COMPARACAO, type Comparacao } from "../comparacao/diferencas";
import { buscarFupAnterior, buscarPacotesDasFups, buscarParaGerar, gravarAnaliseGerada } from "../db";
import type { Pacote } from "../notion/pacote";
import type { LeitorNotion } from "../notion/api";
import {
  ERRO_CICLO_FINALIZADO,
  ERRO_CICLO_NAO_ENCONTRADO,
  ERRO_PROJETO_FORA_DO_CICLO,
  lerNotionNoCiclo,
  type PacoteGuardado,
} from "./ler-notion";
import { trimestreDaData } from "./trimestre-da-data";

export type EtapaGeracao = "lendo-notion" | "montando" | "sinais" | "escrevendo" | "revisando" | "comparando";
export const NOME_ETAPA: Record<EtapaGeracao, string> = {
  "lendo-notion": "Lendo o Notion",
  montando: "Montando os dados",
  sinais: "Analisando as entregas",
  escrevendo: "Escrevendo",
  revisando: "Revisando",
  // SPEC-038: com FUP anterior, revisor e comparador rodam juntos.
  comparando: "Revisando e comparando com a última FUP",
};

export const ERRO_SEM_PACOTE = "Leia o Notion do projeto antes de gerar a análise.";
export const ERRO_APROVADA = "A análise deste projeto já foi aprovada neste ciclo: ela não é gerada de novo.";
export const ERRO_PACOTE_MUDOU = "O Notion foi lido de novo durante a geração. Gere de novo.";
export const ERRO_INESPERADO = "A geração falhou por um erro inesperado. Gere de novo.";

export type Opcoes = {
  /** "Gerar todas": projeto sem o Notion lido tem o Notion lido antes (SPEC-023). */
  lerSeFaltar?: boolean;
  aoEtapa?: (e: EtapaGeracao) => void;
  cliente?: ClienteModelo;
  ler?: LeitorNotion;
  agora?: Date;
};

export type ResultadoGeracao = { ok: true; ms: number } | { ok: false; erro: string };

export async function gerarAnaliseNoCiclo(cicloId: string, projetoId: string, o: Opcoes = {}): Promise<ResultadoGeracao> {
  const inicio = Date.now();
  const agora = o.agora ?? new Date();
  const etapas: { etapa: EtapaGeracao; ms: number }[] = [];
  let marca = inicio;
  const entrar = (e: EtapaGeracao) => {
    const t = Date.now();
    if (etapas.length) etapas[etapas.length - 1].ms = t - marca;
    marca = t;
    etapas.push({ etapa: e, ms: 0 });
    o.aoEtapa?.(e);
  };

  let dados = await buscarParaGerar(cicloId, projetoId);
  if (!dados) return { ok: false, erro: ERRO_CICLO_NAO_ENCONTRADO };
  if (dados.ciclo.status !== "aberto") return { ok: false, erro: ERRO_CICLO_FINALIZADO };
  if (!dados.ciclo.temProjeto) return { ok: false, erro: ERRO_PROJETO_FORA_DO_CICLO };
  if (dados.aprovadaNoCiclo) return { ok: false, erro: ERRO_APROVADA };

  if (!dados.pacote) {
    if (!o.lerSeFaltar) return { ok: false, erro: ERRO_SEM_PACOTE };
    entrar("lendo-notion");
    const lido = await lerNotionNoCiclo(cicloId, projetoId, o.ler, agora);
    if (!lido.ok) return { ok: false, erro: lido.erro };
    dados = await buscarParaGerar(cicloId, projetoId);
    if (!dados?.pacote) return { ok: false, erro: ERRO_SEM_PACOTE };
  }
  const pacote = dados.pacote as unknown as PacoteGuardado;

  // RN19: o trimestre do ciclo (o mesmo usado na leitura do pacote).
  const alvo = trimestreDaData(dados.ciclo.data_referencia)!;
  const trimestre = dados.trimestres.find((t) => t.ano === alvo.ano && t.trimestre === alvo.trimestre);
  if (!trimestre) return { ok: false, erro: ERRO_SEM_PACOTE };

  // SPEC-037 (RN37, RN38): FUP anterior e o que mudou desde ela, sem LLM (D3). Sem FUP anterior: primeira FUP.
  const cicloAtual = { id: cicloId, data_referencia: dados.ciclo.data_referencia };
  const limites = limitesDoTrimestre(alvo.ano, alvo.trimestre);
  const fupAnterior = await buscarFupAnterior(projetoId, cicloAtual, limites);
  // SPEC-045 (RN48): reaberta = já comunicada em qualquer FUP finalizada do trimestre, não só na anterior.
  const historico = historicoDasEntregas((await buscarPacotesDasFups(projetoId, cicloAtual, limites)) as unknown as Pacote[]);
  const comparacao: Comparacao = fupAnterior
    ? {
        versao: VERSAO_COMPARACAO,
        primeira_fup: false,
        fup_anterior: {
          analise_id: fupAnterior.id,
          ciclo_fup_id: fupAnterior.ciclo_fup_id,
          data_referencia: fupAnterior.data_referencia,
        },
        diferencas: fupAnterior.pacote ? calcularDiferencas(fupAnterior.pacote as unknown as Pacote, pacote, historico) : null,
        texto: null,
      }
    : comparacaoPrimeiraFup();

  try {
    entrar("montando");
    const { conteudo } = montarDadosEstruturados({ pacote, projeto: dados.projeto, trimestre, geradoEm: agora });
    // RN40: os agentes julgam prazo e atraso pela data de referência do ciclo, não pelo dia da geração.
    // A marca da linha do tempo (RN32) e o "Atualizado em" seguem com o dia da geração (SPEC-036).
    const dataReferencia = dados.ciclo.data_referencia;
    entrar("sinais");
    const escrita = await escreverAnalise(pacote, conteudo, dataReferencia, o.cliente, () => entrar("escrevendo"));
    // SPEC-038: com FUP anterior, o comparador roda em paralelo com o revisor (D11). Se um falhar, nada é
    // gravado (RN01): a análise não fica sem comparação.
    const anterior = fupAnterior?.conteudo && comparacao.diferencas ? fupAnterior : null;
    entrar(anterior ? "comparando" : "revisando");
    const [revisao, comparada] = await Promise.all([
      revisarAnalise(escrita.conteudo, pacote, dataReferencia, o.cliente),
      anterior
        ? comparar(
            entradaDoComparador(
              dataReferencia,
              { data_referencia: anterior.data_referencia, conteudo: anterior.conteudo as unknown as ConteudoAnaliseV2 },
              escrita.conteudo,
              comparacao.diferencas!,
            ),
            nomesCitaveis(anterior.pacote as unknown as Pacote, pacote),
            o.cliente,
          )
        : Promise.resolve(null),
    ]);
    if (comparada) comparacao.texto = garantirReabertas(comparada.texto, comparacao.diferencas!.entregas_reabertas);
    const t = Date.now();
    etapas[etapas.length - 1].ms = t - marca;
    const uso: UsoDoAgente[] = [...escrita.uso, ...revisao.uso, ...(comparada ? [comparada.uso] : [])];
    const custo = {
      tempo_total_ms: t - inicio,
      etapas,
      agentes: uso,
      tokens: {
        entrada: uso.reduce((s, u) => s + u.entrada, 0),
        saida: uso.reduce((s, u) => s + u.saida, 0),
        cache_lido: uso.reduce((s, u) => s + u.cache_lido, 0),
      },
    };
    const { uso: _uso, ...semUso } = revisao;
    void _uso;
    const r = await gravarAnaliseGerada(
      cicloId,
      projetoId,
      pacote.lido_em,
      escrita.conteudo,
      { ...semUso, custo },
      VERSAO_FORMATO_CONTEUDO,
      { valor: comparacao, analiseAnteriorId: fupAnterior?.id ?? null },
    );
    if (r === "ciclo-finalizado") return { ok: false, erro: ERRO_CICLO_FINALIZADO };
    if (r === "ja-aprovada") return { ok: false, erro: ERRO_APROVADA };
    if (r === "pacote-mudou") return { ok: false, erro: ERRO_PACOTE_MUDOU };
    return { ok: true, ms: t - inicio };
  } catch (e) {
    if (e instanceof ErroAgente || e instanceof ErroConfiguracaoAgente) return { ok: false, erro: e.message };
    console.error("SPEC-023: falha na geração", e instanceof Error ? e.message : e);
    return { ok: false, erro: ERRO_INESPERADO };
  }
}
