// O que mudou desde a FUP anterior (SPEC-037, D3): calculado pela aplicação, sem LLM, comparando o pacote
// guardado na FUP anterior (RN37) com o pacote atual. Entregas e épicos são casados pelo nome.
import type { EntregaDoPacote, Pacote } from "../notion/pacote";
import { chaveEntrega as chave, estaEntregue as entregue, type HistoricoEntregas } from "./comunicadas";

export const VERSAO_COMPARACAO = 1;

export type Diferencas = {
  entregas_novas: string[];
  entregas_que_sairam: string[];
  mudancas_de_status: { entrega: string; de: string | null; para: string | null }[];
  /** Prazo vigente = replanejado, se houver; senão o prazo (RN22). */
  mudancas_de_prazo: { entrega: string; antes: string | null; agora: string | null; replanejou_de_novo: boolean }[];
  epicos: {
    novos: string[];
    que_sairam: string[];
    prazo_alterado: { epico: string; antes: { inicio: string | null; fim: string | null }; agora: { inicio: string | null; fim: string | null } }[];
  };
  /** Entregas não entregues sem nenhum card no período (o período começa na FUP anterior, RN41). */
  entregas_sem_card: string[];
  /** RN46: fora da análise atual por já terem sido comunicadas como Entregue (SPEC-044). */
  entregas_ja_comunicadas: string[];
  /** RN48: já comunicadas como Entregue e agora com outro status (SPEC-045). */
  entregas_reabertas: { entrega: string; status_atual: string | null }[];
  /** Nenhum card no período e nenhuma diferença nas entregas e épicos. */
  sem_atualizacao_no_notion: boolean;
};

/** Campo `comparacao` da Análise (Entidades). `texto` é preenchido pelo agente comparador (SPEC-038). */
export type Comparacao = {
  versao: typeof VERSAO_COMPARACAO;
  primeira_fup: boolean;
  fup_anterior: { analise_id: string; ciclo_fup_id: string; data_referencia: string } | null;
  diferencas: Diferencas | null;
  texto: null | Record<string, unknown>;
};

const vigente = (e: EntregaDoPacote) => e.replanejado_para ?? e.prazo;

/** `historico`: o que as FUPs finalizadas do trimestre já comunicaram, não só a anterior (RN46, RN48). */
export function calcularDiferencas(anterior: Pacote, atual: Pacote, historico: HistoricoEntregas = new Map()): Diferencas {
  const antes = new Map(anterior.entregas.map((e) => [chave(e.nome), e]));
  const agora = new Map(atual.entregas.map((e) => [chave(e.nome), e]));

  // RN48: a reaberta não é nova, mesmo que não estivesse na última FUP.
  const reaberta = (e: EntregaDoPacote) => historico.get(chave(e.nome)) === true && !entregue(e.status);
  const entregas_reabertas = atual.entregas.filter(reaberta).map((e) => ({ entrega: e.nome, status_atual: e.status }));
  const entregas_novas = atual.entregas.filter((e) => !antes.has(chave(e.nome)) && !reaberta(e)).map((e) => e.nome);
  // RN46: a que ficou fora por já ter sido comunicada como Entregue não "saiu" do projeto.
  const jaComunicadas = atual.ja_comunicadas ?? [];
  const comunicadas = new Set(jaComunicadas.map((e) => chave(e.nome)));
  const entregas_que_sairam = anterior.entregas
    .filter((e) => !agora.has(chave(e.nome)) && !comunicadas.has(chave(e.nome)))
    .map((e) => e.nome);

  const mudancas_de_status: Diferencas["mudancas_de_status"] = [];
  const mudancas_de_prazo: Diferencas["mudancas_de_prazo"] = [];
  for (const e of atual.entregas) {
    const a = antes.get(chave(e.nome));
    if (!a) continue;
    if ((a.status ?? null) !== (e.status ?? null)) mudancas_de_status.push({ entrega: e.nome, de: a.status, para: e.status });
    if (vigente(a) !== vigente(e)) {
      mudancas_de_prazo.push({
        entrega: e.nome,
        antes: vigente(a),
        agora: vigente(e),
        // Já estava replanejada na FUP anterior e a data mudou outra vez.
        replanejou_de_novo: a.replanejado_para !== null && e.replanejado_para !== null,
      });
    }
  }

  const epAntes = new Map(anterior.epicos.map((e) => [chave(e.nome), e]));
  const epAgora = new Map(atual.epicos.map((e) => [chave(e.nome), e]));
  const epicos: Diferencas["epicos"] = {
    novos: atual.epicos.filter((e) => !epAntes.has(chave(e.nome))).map((e) => e.nome),
    que_sairam: anterior.epicos.filter((e) => !epAgora.has(chave(e.nome))).map((e) => e.nome),
    prazo_alterado: atual.epicos.flatMap((e) => {
      const a = epAntes.get(chave(e.nome));
      if (!a || (a.prazo_inicio === e.prazo_inicio && a.prazo_fim === e.prazo_fim)) return [];
      return [{ epico: e.nome, antes: { inicio: a.prazo_inicio, fim: a.prazo_fim }, agora: { inicio: e.prazo_inicio, fim: e.prazo_fim } }];
    }),
  };

  const entregas_sem_card = atual.entregas.filter((e) => !entregue(e.status) && e.cards.length === 0).map((e) => e.nome);

  const temCard =
    atual.entregas.some((e) => e.cards.length > 0) ||
    atual.cards_sem_entrega.length > 0 ||
    jaComunicadas.some((e) => e.cards > 0); // SPEC-044: houve edição no Notion, mesmo que a entrega fique fora
  const temDiferenca =
    entregas_novas.length > 0 ||
    entregas_que_sairam.length > 0 ||
    entregas_reabertas.length > 0 ||
    mudancas_de_status.length > 0 ||
    mudancas_de_prazo.length > 0 ||
    epicos.novos.length > 0 ||
    epicos.que_sairam.length > 0 ||
    epicos.prazo_alterado.length > 0;

  return {
    entregas_novas,
    entregas_que_sairam,
    mudancas_de_status,
    mudancas_de_prazo,
    epicos,
    entregas_sem_card,
    entregas_ja_comunicadas: jaComunicadas.map((e) => e.nome),
    entregas_reabertas,
    sem_atualizacao_no_notion: !temCard && !temDiferenca,
  };
}

/** Primeira FUP do projeto no trimestre (RN37, RN38): sem comparação. */
export const comparacaoPrimeiraFup = (): Comparacao => ({
  versao: VERSAO_COMPARACAO,
  primeira_fup: true,
  fup_anterior: null,
  diferencas: null,
  texto: null,
});
