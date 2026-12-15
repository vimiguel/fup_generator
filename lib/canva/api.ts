// Chamadas à API REST do Canva (Connect). Nunca registra tokens em log (SPEC-005, seção 7).
import type { Dataset, ValorCampo } from "./campos.ts";

const BASE = "https://api.canva.com/rest/v1";
// Limite da spec: 60 chamadas/min. Consultar jobs a cada 3 s mantém ~20/min.
const INTERVALO_MS = 3000;
const TEMPO_MAXIMO_MS = 3 * 60 * 1000;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function chamar<T>(token: string, caminho: string, init: RequestInit = {}): Promise<T> {
  const resposta = await fetch(`${BASE}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
  });
  const corpo = await resposta.text();
  if (!resposta.ok) {
    throw new Error(`Canva respondeu ${resposta.status} em ${caminho}: ${corpo.slice(0, 500)}`);
  }
  return JSON.parse(corpo) as T;
}

type Job<R> = { id: string; status: "in_progress" | "success" | "failed"; error?: { code: string; message: string } } & R;

async function aguardarJob<R>(token: string, caminho: string): Promise<Job<R>> {
  const inicio = Date.now();
  for (;;) {
    const { job } = await chamar<{ job: Job<R> }>(token, caminho);
    if (job.status === "success") return job;
    if (job.status === "failed") {
      throw new Error(`Job do Canva falhou (${job.error?.code ?? "sem código"}): ${job.error?.message ?? ""}`);
    }
    if (Date.now() - inicio > TEMPO_MAXIMO_MS) throw new Error(`Job do Canva não terminou em 3 min (${caminho}).`);
    await esperar(INTERVALO_MS);
  }
}

/** Campos de autofill marcados no design-modelo. */
export async function lerDataset(token: string, designId: string): Promise<Dataset> {
  const { dataset } = await chamar<{ dataset?: Dataset }>(token, `/designs/${designId}/dataset`);
  return dataset ?? {};
}

export type DesignGerado = { id: string; url: string; edit_url?: string; view_url?: string };

/** Cria um design novo a partir do modelo (o modelo não muda) e devolve o link. */
export async function criarDesign(
  token: string,
  designId: string,
  titulo: string,
  dados: Record<string, ValorCampo>,
): Promise<DesignGerado> {
  const inicio = await chamar<{ job: { id: string } }>(token, "/autofills", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "create_from_design", design_id: designId, title: titulo, data: dados }),
  });
  const job = await aguardarJob<{
    result?: { design: { id: string; url: string; urls?: { edit_url?: string; view_url?: string } } };
  }>(token, `/autofills/${inicio.job.id}`);
  const design = job.result?.design;
  if (!design) throw new Error("Job do Canva terminou sem design no resultado.");
  return { id: design.id, url: design.url, edit_url: design.urls?.edit_url, view_url: design.urls?.view_url };
}

type DesignJuntado = { id: string; url?: string; page_count?: number };
type ResultadoJuncao = { result?: { design: DesignJuntado } };

async function juntar(token: string, corpo: object): Promise<DesignJuntado> {
  const inicio = await chamar<{ job: { id: string } }>(token, "/merges", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const job = await aguardarJob<ResultadoJuncao>(token, `/merges/${inicio.job.id}`);
  if (!job.result?.design) throw new Error("Junção do Canva terminou sem design no resultado.");
  return job.result.design;
}

/**
 * Junta as páginas de vários designs num design novo, na ordem dada (SPEC-027, API "merges", em preview).
 * Uma operação por chamada (padrão do Canva): cria com o primeiro e acrescenta os demais no fim.
 */
export async function juntarDesigns(
  token: string,
  designIds: string[],
  titulo: string,
): Promise<{ id: string; url: string; paginas?: number }> {
  if (designIds.length === 0) throw new Error("Nenhum design para juntar.");
  const inserir = (designId: string) => ({ type: "insert_pages", source: { type: "design", design_id: designId } });
  let design = await juntar(token, { type: "create_new_design", title: titulo.slice(0, 255), operations: [inserir(designIds[0])] });
  for (const id of designIds.slice(1)) {
    design = await juntar(token, { type: "modify_existing_design", design_id: design.id, operations: [inserir(id)] });
  }
  // A junção pode não trazer "url" (visto na prova). O edit_url é temporário (30 dias) e leva credencial:
  // não guardar; usar o link permanente montado pelo id.
  const url = design.url ?? `https://www.canva.com/design/${design.id}/edit`;
  return { id: design.id, url, paginas: design.page_count };
}

/** Envia uma imagem (selo) como asset e devolve o asset_id. */
export async function enviarImagem(token: string, nome: string, bytes: Uint8Array): Promise<string> {
  const inicio = await chamar<{ job: { id: string } }>(token, "/asset-uploads", {
    method: "POST",
    headers: {
      "Content-Type": "application/octet-stream",
      "Asset-Upload-Metadata": JSON.stringify({ name_base64: Buffer.from(nome).toString("base64") }),
    },
    body: bytes as BodyInit,
  });
  const job = await aguardarJob<{ asset?: { id: string } }>(token, `/asset-uploads/${inicio.job.id}`);
  if (!job.asset) throw new Error("Upload do selo terminou sem asset.");
  return job.asset.id;
}
