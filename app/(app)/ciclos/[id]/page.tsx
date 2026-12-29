import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { motivoParaNaoFechar, statusDoProjeto, trimestreUsado } from "@/lib/ciclo/ciclo";
import { dataBr } from "@/lib/ciclo/datas";
import { buscarCiclo } from "@/lib/db";
import type { PacoteGuardado } from "@/lib/ciclo/ler-notion";
import { montarPrevia } from "@/lib/analise/previa";
import { montarRevisao } from "@/lib/analise/revisao";
import { montarComparacao } from "@/lib/analise/comparacao";
import { canvaConectado } from "@/lib/canva/conectar";
import { motivoParaNaoGerar } from "@/lib/ciclo/report";
import { TelaCiclo, type CanvaNaTela, type ProjetoNaTela } from "./tela-ciclo";

// Tela do ciclo (SPEC-016).
export const metadata: Metadata = { title: "Ciclo de FUP · FUP generator" };
export const dynamic = "force-dynamic";

/** SPEC-019: leitura do Notion guardada no rascunho do projeto neste ciclo. */
function leituraGuardada(analises: { status: string; pacote: unknown }[]) {
  const p = analises.find((a) => a.status === "rascunho")?.pacote as PacoteGuardado | null | undefined;
  if (!p?.lido_em) return null;
  const lidoEm = new Date(p.lido_em).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
  return { lidoEm, vazios: p.vazios ?? [] };
}

/** SPEC-024: a análise gerada (aprovada ou rascunho com texto) no formato do report. */
/** SPEC-026: data e hora da aprovação da análise do projeto no ciclo. */
function aprovadaEm(analises: { status: string; aprovada_em?: Date | null }[]) {
  const d = analises.find((a) => a.status === "aprovada")?.aprovada_em;
  return d ? d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : null;
}

function previaDaAnalise(analises: { status: string; conteudo: unknown; pacote: unknown; revisao?: unknown; comparacao?: unknown }[]) {
  const a = analises.find((x) => x.status === "aprovada") ?? analises.find((x) => x.status === "rascunho" && x.conteudo);
  if (!a?.conteudo) return { previa: null, meses: [], revisao: null, comparacao: null };
  const vazios = (a.pacote as PacoteGuardado | null)?.vazios ?? [];
  const meses = ((a.conteudo as { cabecalho?: { meses?: string[] } }).cabecalho?.meses ?? []).slice(0, 3);
  // SPEC-025: revisão do agente da mesma análise.
  // SPEC-039: o que mudou desde a última FUP, da mesma análise (RN39: só no app).
  return { previa: montarPrevia(a.conteudo, vazios), meses, revisao: montarRevisao(a.revisao), comparacao: montarComparacao(a.comparacao, a.pacote) };
}

// SPEC-028: resultados possíveis do retorno do login do Canva (?canva=).
const RESULTADOS_CANVA: NonNullable<CanvaNaTela["resultado"]>[] = ["conectado", "cancelado", "erro", "erro-configuracao"];

export default async function Ciclo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ iniciado?: string; canva?: string }>;
}) {
  await verificarUsuario();
  const { id } = await params;
  const { iniciado, canva } = await searchParams;
  const ciclo = await buscarCiclo(id);
  if (!ciclo) redirect("/ciclos?erro=ciclo-nao-encontrado");
  // SPEC-043: ciclo finalizado não reabre (RN11); links antigos vão para a tela de ciclo fechado.
  if (ciclo.status === "finalizado") redirect(`/ciclos/${ciclo.id}/fechado`);

  const projetos: ProjetoNaTela[] = ciclo.projetos.map((p) => ({
    id: p.id,
    nome: p.nome,
    analista: p.analista_responsavel,
    trimestre: trimestreUsado(p.trimestres, ciclo.data_referencia),
    status: statusDoProjeto(p.analises),
    leitura: leituraGuardada(p.analises),
    ...previaDaAnalise(p.analises),
    aprovadaEm: aprovadaEm(p.analises),
  }));

  const conectado = await canvaConectado();
  // SPEC-034 (RN34): motivo para não gerar o report e o link já salvo.
  const report = {
    motivo: motivoParaNaoGerar({ aberto: ciclo.status === "aberto", conectado, projetos: projetos.map((p) => ({ aprovada: p.status === "aprovada" })) }),
    link: ciclo.canva_link,
  };

  return (
    <TelaCiclo
      cicloId={ciclo.id}
      data={dataBr(ciclo.data_referencia)}
      aberto={ciclo.status === "aberto"}
      motivoNaoFechar={motivoParaNaoFechar({ status: ciclo.status, projetos, canva_link: ciclo.canva_link })}
      projetos={projetos}
      iniciados={iniciado && /^\d+$/.test(iniciado) ? Number(iniciado) : undefined}
      report={report}
      canva={{ conectado, resultado: RESULTADOS_CANVA.find((r) => r === canva) }}
    />
  );
}
