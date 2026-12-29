// Leitura do Notion do trimestre e montagem do pacote do período (SPEC-018). Só a aplicação lê, sem LLM (D3).
// Lê página (Direcionadores, D5), Stakeholders, Roadmap, Evoluções e Entregas (D4) e marca o que veio vazio (RN01).
import { chaveEntrega, type HistoricoEntregas } from "../comparacao/comunicadas";
import type { DadosTrimestre } from "../db";
import { criarLeitorNotion, type LeitorNotion, type RespostaNotion } from "./api";
import {
  VERSAO_PACOTE,
  type CardDoPeriodo,
  type EntregaDoPacote,
  type EpicoDoPacote,
  type Pacote,
  type Periodo,
} from "./pacote";

/** A integração não acessa algo de que o pacote precisa (página não conectada, por exemplo). */
export class ErroLeituraNotion extends Error {}

type IdsDoTrimestre = Pick<DadosTrimestre, "notion_page_id" | "stakeholders_db_id" | "roadmap_db_id"> & {
  evolucoes_db_id: string | null;
};
type Objeto = Record<string, unknown>;
type Propriedade = { type?: string; [k: string]: unknown };
type PaginaNotion = { id: string; last_edited_time?: string; properties: Record<string, Propriedade> };
type Bloco = { id: string; type: string; has_children?: boolean; [k: string]: unknown };

const comHifens = (id: string) => id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
const normalizar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

function exigir(r: RespostaNotion, oQue: string): Objeto {
  if (r.status !== 200) throw new ErroLeituraNotion(`A integração não acessa ${oQue}.`);
  return r.corpo;
}

const textoRico = (rt: unknown) =>
  Array.isArray(rt) ? rt.map((t) => (t as { plain_text?: string }).plain_text ?? "").join("").trim() : "";

const textoDoBloco = (b: Bloco) => textoRico((b[b.type] as { rich_text?: unknown } | undefined)?.rich_text);

/** Filhos de um bloco, todas as páginas. */
async function filhos(ler: LeitorNotion, id: string): Promise<Bloco[]> {
  const todos: Bloco[] = [];
  let cursor: string | undefined;
  do {
    const r = exigir(
      await ler(`/blocks/${comHifens(id)}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`),
      "a página do trimestre",
    );
    todos.push(...((r.results as Bloco[]) ?? []));
    cursor = r.has_more ? (r.next_cursor as string) : undefined;
  } while (cursor);
  return todos;
}

/** Linhas de uma fonte de dados, todas as páginas (tabela com mais de 100 linhas). */
async function consultar(ler: LeitorNotion, fonte: string, filtro?: Objeto): Promise<PaginaNotion[]> {
  const todas: PaginaNotion[] = [];
  let cursor: string | undefined;
  do {
    const r = exigir(
      await ler(`/data_sources/${fonte}/query`, {
        page_size: 100,
        ...(filtro ? { filter: filtro } : {}),
        ...(cursor ? { start_cursor: cursor } : {}),
      }),
      "uma tabela do trimestre",
    );
    todas.push(...((r.results as PaginaNotion[]) ?? []));
    cursor = r.has_more ? (r.next_cursor as string) : undefined;
  } while (cursor);
  return todas;
}

async function fonteDaTabela(ler: LeitorNotion, id: string, nome: string): Promise<string> {
  const r = exigir(await ler(`/databases/${comHifens(id)}`), `a tabela de ${nome}`);
  const fonte = (r.data_sources as { id: string }[] | undefined)?.[0]?.id;
  if (!fonte) throw new ErroLeituraNotion(`A tabela de ${nome} não tem dados.`);
  return fonte;
}

const titulo = (p: PaginaNotion) => {
  const t = Object.values(p.properties).find((x) => x.type === "title");
  return textoRico(t?.title);
};
const data = (p: Propriedade | undefined) => (p?.date as { start?: string } | null | undefined)?.start ?? null;
const dataFim = (p: Propriedade | undefined) => (p?.date as { end?: string | null } | null | undefined)?.end ?? null;
const selecao = (p: Propriedade | undefined) => (p?.select as { name?: string } | null | undefined)?.name ?? null;
const vinculos = (p: Propriedade | undefined) => ((p?.relation as { id: string }[] | undefined) ?? []).map((r) => r.id);

/** Nome de páginas vinculadas (Status, Prioridade, Épico), com cache: cada página é lida uma vez. */
function criarNomes(ler: LeitorNotion) {
  const cache = new Map<string, Promise<string | null>>();
  return (id: string | undefined) => {
    if (!id) return Promise.resolve(null);
    if (!cache.has(id)) {
      cache.set(
        id,
        ler(`/pages/${id}`).then((r) => (r.status === 200 ? titulo(r.corpo as unknown as PaginaNotion) || null : null)),
      );
    }
    return cache.get(id)!;
  };
}

/** D5: KRs, Foco e Prioridades da seção Direcionadores (título com esse nome; conteúdo direto ou num toggle). */
export async function lerCabecalho(ler: LeitorNotion, paginaId: string): Promise<Pacote["cabecalho"]> {
  const vazio = { key_results: null, foco: null, prioridades: null };
  const topo = await filhos(ler, paginaId);
  const i = topo.findIndex((b) => b.type.startsWith("heading") && normalizar(textoDoBloco(b)).includes("direcionadores"));
  if (i < 0) return vazio;

  // A seção vai até o próximo título da página.
  const secao: Bloco[] = [];
  for (const b of topo.slice(i + 1)) {
    if (b.type.startsWith("heading")) break;
    secao.push(b);
  }
  // O conteúdo pode estar no próprio título (recolhível), num toggle logo abaixo
  // e, dentro dele, em títulos recolhíveis (KRs, Foco, Prioridades).
  const blocos: Bloco[] = [];
  const abrir = async (lista: Bloco[]) => {
    for (const b of lista) {
      if (b.type === "toggle" && b.has_children) await abrir(await filhos(ler, b.id));
      else if (b.type.startsWith("heading") && b.has_children) {
        blocos.push(b);
        await abrir(await filhos(ler, b.id));
      } else blocos.push(b);
    }
  };
  if (topo[i].has_children) await abrir(await filhos(ler, topo[i].id));
  await abrir(secao);

  const partes: Record<string, string[]> = {};
  let atual: string | null = null;
  for (const b of blocos) {
    const t = textoDoBloco(b);
    if (b.type.startsWith("heading")) {
      const n = normalizar(t);
      atual = n.includes("key result") || /\bkrs?\b/.test(n) ? "kr" : n.includes("foco") ? "foco" : n.includes("prioridade") ? "prioridades" : null;
    } else if (b.type === "divider") {
      atual = null;
    } else if (atual && t) {
      (partes[atual] ??= []).push(t);
    }
  }
  return {
    key_results: partes.kr?.length ? partes.kr : null,
    foco: partes.foco?.length ? partes.foco.join("\n") : null,
    prioridades: partes.prioridades?.length ? partes.prioridades : null,
  };
}

/** Texto do card: parágrafos depois de "Evolução" e de "Visão de futuro". */
async function lerTextoDoCard(ler: LeitorNotion, cardId: string) {
  const partes: Record<"evolucao" | "visao", string[]> = { evolucao: [], visao: [] };
  let atual: "evolucao" | "visao" | null = null;
  for (const b of await filhos(ler, cardId)) {
    const t = textoDoBloco(b);
    const n = normalizar(t);
    if (n === "evolucao") atual = "evolucao";
    else if (n === "visao de futuro") atual = "visao";
    else if (atual && t) partes[atual].push(t);
  }
  return {
    evolucao: partes.evolucao.join("\n") || null,
    visao_de_futuro: partes.visao.join("\n") || null,
  };
}

/** Início e fim do período em horário de Brasília, para comparar com a data de edição do Notion (RN21). */
const limites = (p: Periodo) => ({
  de: new Date(`${p.inicio}T00:00:00-03:00`).getTime(),
  ate: new Date(`${p.fim}T23:59:59.999-03:00`).getTime(),
});

const avisoSemEvolucao = (tituloDoCard: string) => `Card ${tituloDoCard || "sem título"}: Evolução`;

export async function lerPacote(
  trimestre: IdsDoTrimestre,
  periodo: Periodo,
  ler: LeitorNotion = criarLeitorNotion(),
  /** RN46, RN47: o que as FUPs finalizadas do trimestre já mostraram; vazio na primeira FUP. */
  historico: HistoricoEntregas = new Map(),
): Promise<Pacote> {
  const vazios: string[] = [];
  const nome = criarNomes(ler);

  // Cabeçalho (D5).
  const cabecalho = await lerCabecalho(ler, trimestre.notion_page_id);
  if (!cabecalho.key_results) vazios.push("Cabeçalho: Key results (seção Direcionadores)");
  if (!cabecalho.foco) vazios.push("Cabeçalho: Foco (seção Direcionadores)");
  if (!cabecalho.prioridades) vazios.push("Cabeçalho: Prioridades (seção Direcionadores)");

  // Stakeholders: papel no título, nome no campo de texto.
  const linhasStake = await consultar(ler, await fonteDaTabela(ler, trimestre.stakeholders_db_id, "Stakeholders"));
  const stakeholders = linhasStake.map((p) => {
    const texto = Object.values(p.properties).find((x) => x.type === "rich_text");
    const n = textoRico(texto?.rich_text) || null;
    if (!n) vazios.push(`Stakeholder ${titulo(p) || "sem papel"}: nome`);
    return { papel: titulo(p), nome: n };
  });

  // Evoluções e Entregas (D4): a tabela de Entregas é encontrada pelo vínculo "Entrega".
  if (!trimestre.evolucoes_db_id) throw new ErroLeituraNotion("O trimestre não tem o link da tabela de Evoluções.");
  const fonteEvolucoes = await fonteDaTabela(ler, trimestre.evolucoes_db_id, "Evoluções");
  const esquemaEvolucoes = exigir(await ler(`/data_sources/${fonteEvolucoes}`), "a tabela de Evoluções");
  const fonteEntregas = ((esquemaEvolucoes.properties as Record<string, Propriedade>)?.Entrega?.relation as
    | { data_source_id?: string }
    | undefined)?.data_source_id;
  if (!fonteEntregas) throw new ErroLeituraNotion("A tabela de Evoluções não tem o vínculo Entrega.");

  // RN21: só cards editados no período, pela data de edição do Notion; consulta direta à tabela.
  const { de, ate } = limites(periodo);
  const cardsLidos = await consultar(ler, fonteEvolucoes, {
    timestamp: "last_edited_time",
    last_edited_time: { on_or_after: new Date(de).toISOString() },
  });
  const doPeriodo = cardsLidos.filter((c) => {
    const t = new Date(c.last_edited_time ?? 0).getTime();
    return t >= de && t <= ate;
  });

  // O texto de cada card é lido em paralelo; o leitor espaça as chamadas (limite do Notion).
  const textos = await Promise.all(doPeriodo.map((c) => lerTextoDoCard(ler, c.id)));
  const cardsPorEntrega = new Map<string, CardDoPeriodo[]>();
  const cards_sem_entrega: CardDoPeriodo[] = [];
  doPeriodo.forEach((c, i) => {
    const card: CardDoPeriodo = {
      titulo: titulo(c),
      semana: selecao(c.properties.Semana),
      mes: selecao(c.properties["Mês"]),
      editado_em: c.last_edited_time ?? "",
      ...textos[i],
    };
    if (!card.evolucao) vazios.push(avisoSemEvolucao(card.titulo));
    const entrega = vinculos(c.properties.Entrega)[0];
    if (entrega) cardsPorEntrega.set(entrega, [...(cardsPorEntrega.get(entrega) ?? []), card]);
    else {
      cards_sem_entrega.push(card);
      vazios.push(`Card ${card.titulo || "sem título"}: Entrega`);
    }
  });

  // Entregas: toda entrega não entregue entra, mesmo sem card (RN21). Entregue: fica fora se já foi comunicada
  // (RN46); entra se a última FUP a mostrou com outro status (RN47); se nunca apareceu, só com card no período.
  const esquemaEntregas = exigir(await ler(`/data_sources/${fonteEntregas}`), "a tabela de Entregas");
  const linhasEntregas = await consultar(ler, fonteEntregas);
  const resolvidas = await Promise.all(
    linhasEntregas.map(async (e) => {
      const p = e.properties;
      const [status, epico, prioridade] = await Promise.all([
        nome(vinculos(p.Status)[0]),
        nome(vinculos(p["Épico"])[0]),
        nome(vinculos(p.Prioridade)[0]),
      ]);
      return { e, status, epico, prioridade };
    }),
  );
  const entregas: EntregaDoPacote[] = [];
  const ja_comunicadas: { nome: string; cards: number }[] = [];
  for (const { e, status, epico, prioridade } of resolvidas) {
    const p = e.properties;
    const cards = cardsPorEntrega.get(e.id) ?? [];
    const entregue = status !== null && normalizar(status) === "entregue";
    const comunicada = historico.get(chaveEntrega(titulo(e)));
    if (entregue && comunicada) {
      ja_comunicadas.push({ nome: titulo(e), cards: cards.length });
      // O que ficou fora não gera aviso de campo vazio.
      for (const c of cards) if (!c.evolucao) vazios.splice(vazios.indexOf(avisoSemEvolucao(c.titulo)), 1);
      continue;
    }
    if (entregue && cards.length === 0 && comunicada === undefined) continue;
    const entrega: EntregaDoPacote = {
      nome: titulo(e),
      epico,
      status,
      prioridade,
      prazo: data(p.Prazo),
      replanejado_para: data(p["Replanejado para"]),
      data_de_entrega: data(p["Data de entrega"]),
      cards,
    };
    const rotulo = `Entrega ${entrega.nome || "sem nome"}`;
    if (!entrega.epico) vazios.push(`${rotulo}: Épico`);
    if (!entrega.status) vazios.push(`${rotulo}: Status`);
    if (!entrega.prioridade) vazios.push(`${rotulo}: Prioridade`);
    if (!entrega.prazo) vazios.push(`${rotulo}: Prazo`);
    if (entregue && !entrega.data_de_entrega) vazios.push(`${rotulo}: Data de entrega`);
    entregas.push(entrega);
  }

  // Épicos: a fonte do Roadmap vem do vínculo "Épico" das Entregas; sem ele, a primeira fonte da tabela.
  const fonteRoadmap =
    ((esquemaEntregas.properties as Record<string, Propriedade>)?.["Épico"]?.relation as
      | { data_source_id?: string }
      | undefined)?.data_source_id ?? (await fonteDaTabela(ler, trimestre.roadmap_db_id, "Roadmap"));
  const linhasRoadmap = await consultar(ler, fonteRoadmap);
  const [prioridadesEpicos, statusEpicos] = await Promise.all([
    Promise.all(linhasRoadmap.map((r) => nome(vinculos(r.properties.Prioridade)[0]))),
    Promise.all(linhasRoadmap.map((r) => nome(vinculos(r.properties.Status)[0]))),
  ]);
  const epicos: EpicoDoPacote[] = linhasRoadmap.map((r, i) => {
    const p = r.properties;
    // RN20: o status do épico não entra no pacote; só a marca de backlog (RN27).
    const epico: EpicoDoPacote = {
      nome: titulo(r),
      prazo_inicio: data(p.Prazo),
      prazo_fim: dataFim(p.Prazo),
      prioridade: prioridadesEpicos[i],
      replanejamento: data(p.Replanejamento),
      data_de_entrega: data(p["Data de entrega"]),
      no_backlog: statusEpicos[i] !== null && normalizar(statusEpicos[i]!) === "backlog",
    };
    const rotulo = `Épico ${epico.nome || "sem nome"}`;
    if (!epico.prazo_inicio) vazios.push(`${rotulo}: Prazo (início)`);
    if (!epico.prazo_fim) vazios.push(`${rotulo}: Prazo (fim)`);
    if (!epico.prioridade) vazios.push(`${rotulo}: Prioridade`);
    return epico;
  });

  return { versao: VERSAO_PACOTE, periodo, cabecalho, stakeholders, epicos, entregas, ja_comunicadas, cards_sem_entrega, vazios };
}
