// Prévia da análise no formato do report (SPEC-024). Só leitura: monta a partir do que está gravado,
// sem LLM e sem Notion (RN02). Cada texto leva o destino no modelo do Canva (nomes da SPEC-005).
import { LINHAS_ENTREGAS, nomesLongos, valoresSemSelo } from "../canva/campos";
import { ordenarBarrasRN32, type Roadmap } from "./conteudo";
import { MAX_EPICOS_POR_PAGINA } from "../canva/linha-do-tempo";

export const NOTA_SEM_LINHA = "acima de 10 entregas: o report não é gerado (RN33)";
export const DESTINO_ROADMAP = "Roadmap (campo criado no modelo na Sprint 04)";
export const NAO_VAI = "Só para conferência — não vai para o report";

/** Um texto da prévia. `vazio`: RN01, campo sem conteúdo aparece sinalizado, nunca preenchido. */
export type ItemPrevia = { rotulo: string; texto: string; destino: string | null; vazio: boolean; nota?: string };

export type LinhaEntrega = {
  destino: string | null; // E1..E5; null da 6ª em diante
  nota?: string;
  colunas: { nome: string; texto: string; vazio: boolean }[];
};

export type Previa = {
  formatoAntigo: boolean;
  /** Fica só na tela de revisão: não vai para o report. */
  conferencia: {
    alertas: { entrega: string | null; texto: string }[];
    vazios: string[];
    /** SPEC-029: valores de Prioridade/Status sem selo de cor (saem sem cor no Canva). */
    semCor: string[];
    /** SPEC-031: nomes de entrega maiores que a coluna do quadro (o analista encurta no Notion, RN02). */
    nomesLongos: string[];
    /** SPEC-032: épicos além dos 10 da linha do tempo (RN32), que não aparecem no report. */
    epicosFora: string[];
  };
  cabecalho: ItemPrevia[];
  roadmap: (Roadmap & { destino: string }) | null;
  entregas: LinhaEntrega[];
  destaques: ItemPrevia[];
  outras_entregas: ItemPrevia[];
  proximos_passos: ItemPrevia[];
  backlog: ItemPrevia[];
  links: ItemPrevia[];
};

type Bruto = Record<string, unknown>;
const txt = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const lista = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

function item(rotulo: string, texto: string, destino: string | null, nota?: string): ItemPrevia {
  const t = texto.trim();
  return { rotulo, texto: t, destino, vazio: t === "" || t === "-", ...(nota ? { nota } : {}) };
}

/** Bloco em linhas: uma por item, com "CAMPO · linha N". Bloco sem itens vira um item vazio. */
function bloco(campo: string, nome: string, textos: string[]): ItemPrevia[] {
  if (textos.length === 0) return [item(nome, "", campo)];
  return textos.map((t, i) => item(`${nome} ${i + 1}`, t, `${campo} · linha ${i + 1}`));
}

const tituloDescricao = (d: { titulo?: string; descricao?: string }) =>
  [txt(d.titulo), txt(d.descricao)].filter(Boolean).join(": ");

export function montarPrevia(conteudo: unknown, vaziosDoPacote: string[] = []): Previa {
  const c = (conteudo ?? {}) as Bruto;
  const h = (c.cabecalho ?? {}) as Bruto;
  const formatoAntigo = !("roadmap" in c) || !("alertas" in c);

  const meses = lista<string>(h.meses);
  const atualizado = txt(h.atualizado_em);
  const analista = txt(h.analista);
  const cabecalho: ItemPrevia[] = [
    item("Projeto", txt(h.projeto), "PROJETO_NOME"),
    item("Atualização", atualizado || analista ? `Atualizado em ${atualizado || "-"} por ${analista || "-"}` : "", "ATUALIZACAO"),
    item("KRs", lista<string>(h.krs).map(txt).filter(Boolean).join("\n"), "KRS"),
    item("Foco", txt(h.foco), "FOCO"),
    item("Prioridades", lista<string>(h.prioridades).map(txt).filter(Boolean).join("\n"), "PRIORIDADES"),
    item(
      "Stakeholders",
      lista<{ papel?: string; nome?: string }>(h.stakeholders)
        .map((s) => [txt(s.papel), txt(s.nome)].filter(Boolean).join(": "))
        .filter(Boolean)
        .join("\n"),
      "STAKEHOLDERS",
    ),
    ...[0, 1, 2].map((i) => item(`Mês ${i + 1}`, txt(meses[i]), `MES_${i + 1}`)),
  ];

  // RN25: o quadro vem na ordem gravada. RN33: até 10 linhas no modelo; acima disso o report não é gerado.
  const COLUNAS: [string, string][] = [
    ["Entrega", "entrega"],
    ["Prioridade", "prioridade"],
    ["Status", "status"],
    ["Prazo", "prazo"],
    ["Replanejado para", "replanejamento"],
    ["Data de entrega", "data_entrega"],
  ];
  const entregas: LinhaEntrega[] = lista<Bruto>(c.entregas).map((e, i) => ({
    destino: i < LINHAS_ENTREGAS ? `E${i + 1}` : null,
    ...(i >= LINHAS_ENTREGAS ? { nota: NOTA_SEM_LINHA } : {}),
    colunas: COLUNAS.map(([nome, chave]) => {
      const t = txt(e[chave]);
      return { nome, texto: t, vazio: t === "" || t === "-" };
    }),
  }));

  // RN32: análises gravadas antes da RN32 trazem outra ordem; a prévia mostra a ordem do report.
  const gravado = c.roadmap as Roadmap | undefined;
  const roadmap = gravado ? { ...gravado, barras: ordenarBarrasRN32(gravado.barras ?? []), destino: DESTINO_ROADMAP } : null;

  const backlog = lista<string | { epico?: string; descricao?: string }>(c.backlog).map((b) =>
    typeof b === "string" ? txt(b) : [txt(b.epico), txt(b.descricao)].filter(Boolean).join(": "),
  );

  return {
    formatoAntigo,
    conferencia: {
      alertas: lista<{ entrega: string | null; texto: string }>(c.alertas),
      vazios: vaziosDoPacote,
      epicosFora: (roadmap?.barras ?? []).slice(MAX_EPICOS_POR_PAGINA).map((b) => b.epico),
      nomesLongos: nomesLongos(lista<{ entrega?: string }>(c.entregas).map((e) => txt(e.entrega))),
      semCor: valoresSemSelo(lista<{ prioridade?: string; status?: string }>(c.entregas).map((e) => ({ prioridade: txt(e.prioridade), status: txt(e.status) }))),
    },
    cabecalho,
    roadmap,
    entregas,
    destaques: bloco("DESTAQUES", "Destaque", lista<Bruto>(c.destaques).map(tituloDescricao)),
    outras_entregas: bloco("OUTRAS_ENTREGAS", "Outra entrega", lista<string>(c.outras_entregas).map(txt)),
    proximos_passos: bloco("PROXIMOS_PASSOS", "Próximo passo", lista<Bruto>(c.proximos_passos).map(tituloDescricao)),
    backlog: bloco("BACKLOG", "Backlog", backlog),
    links: bloco(
      "LINKS",
      "Link",
      lista<{ titulo?: string; url?: string }>(c.links).map((l) => [txt(l.titulo), txt(l.url)].filter(Boolean).join(": ")),
    ),
  };
}
