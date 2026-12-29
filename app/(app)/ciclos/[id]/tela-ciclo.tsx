"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Botao, MensagemErro, MensagemSucesso, Selo, type Status } from "@/components/ui";
import { pendentesDeGeracao, type StatusProjetoNoCiclo } from "@/lib/ciclo/ciclo";
import { aprovarAcao, desfazerAprovacaoAcao, fecharCicloAcao, lerNotionAcao } from "../acoes";
import { gerarProjeto, type Andamento } from "./gerar";
import { chamadasReport } from "./report";
import { gerarReportDoCiclo, type ProgressoReport } from "@/lib/ciclo/sequencia-report";
import type { Previa } from "@/lib/analise/previa";
import { avisoAntesDeAprovar, type BlocoRevisao } from "@/lib/analise/revisao";
import { PreviaAnalise } from "./previa-analise";
import { OQueMudou } from "./o-que-mudou";
import { etiquetaDoCiclo, type BlocoComparacao } from "@/lib/analise/comparacao";

// Tela do ciclo (SPEC-012, SPEC-016): só os Projetos do ciclo, com o status da análise de cada um.
// SPEC-023: "Gerar análise" por projeto e "Gerar todas as análises" no ciclo, com as etapas de cada projeto.
export type ProjetoNaTela = {
  id: string;
  nome: string;
  analista: string;
  trimestre: string | null;
  status: StatusProjetoNoCiclo;
  /** Leitura do Notion guardada (SPEC-019): data já formatada e o que veio vazio. */
  leitura: { lidoEm: string; vazios: string[] } | null;
  /** SPEC-024: a análise gerada no formato do report (Para revisar ou Aprovada). */
  previa: Previa | null;
  /** SPEC-025: revisão do agente da mesma análise. */
  revisao: BlocoRevisao | null;
  /** SPEC-026: data e hora da aprovação, já formatada. */
  aprovadaEm: string | null;
  meses: string[];
  /** SPEC-039: o que mudou desde a última FUP (null em análise antiga ou sem análise). */
  comparacao: BlocoComparacao | null;
};

const SELO: Record<StatusProjetoNoCiclo, Status> = {
  "nao-gerada": "nao-gerada",
  "notion-lido": "notion-lido",
  revisar: "revisar",
  aprovada: "aprovada",
};

/** SPEC-028: conexão do Canva (D14) e o resultado do último login, vindo do retorno (?canva=). */
export type CanvaNaTela = { conectado: boolean; resultado?: "conectado" | "cancelado" | "erro" | "erro-configuracao" };

const MENSAGEM_CANVA: Record<NonNullable<CanvaNaTela["resultado"]>, string> = {
  conectado: "Canva conectado.",
  cancelado: "Login no Canva cancelado. Nada foi gravado.",
  erro: "Não foi possível conectar o Canva. Tente de novo.",
  "erro-configuracao": "Não foi possível conectar o Canva: falta configuração no servidor (chave de criptografia ou credenciais do Canva).",
};

/** SPEC-040: etiqueta curta do que mudou desde a última FUP, na lista de projetos. */
function EtiquetaMudou({ bloco }: { bloco: BlocoComparacao | null }) {
  const e = etiquetaDoCiclo(bloco);
  return e ? <span className={`etiqueta-mudou etiqueta-mudou-${e.tipo}`}>{e.texto}</span> : null;
}

export function TelaCiclo({
  cicloId,
  data,
  aberto,
  motivoNaoFechar,
  projetos,
  iniciados,
  canva,
  report,
}: {
  cicloId: string;
  data: string;
  aberto: boolean;
  /** SPEC-035: motivo para "Fechar ciclo" ficar desativado (RN34), ou null. */
  motivoNaoFechar: string | null;
  projetos: ProjetoNaTela[];
  iniciados?: number;
  canva: CanvaNaTela;
  /** SPEC-034: motivo para não gerar o report (ou null) e o link salvo no ciclo. */
  report: { motivo: string | null; link: string | null };
}) {
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [fechando, comecar] = useTransition();
  const [lendo, comecarLeitura] = useTransition();
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const router = useRouter();
  const [andamento, setAndamento] = useState<Record<string, Andamento>>({});
  const [avisoTodas, setAvisoTodas] = useState<string | null>(null);
  const gerando = Object.values(andamento).some((a) => a.rodando);
  const aberta = projetos.find((p) => p.id === abertoId);
  const gerar = (projetoId: string, lerSeFaltar: boolean) =>
    gerarProjeto(cicloId, projetoId, lerSeFaltar, (a) => setAndamento((atual) => ({ ...atual, [projetoId]: a })));
  const gerarUm = async (projetoId: string) => {
    await gerar(projetoId, false);
    router.refresh();
  };
  // RN31: só os projetos sem análise gerada; ao mesmo tempo, uma requisição por projeto.
  const gerarTodas = async () => {
    setAvisoTodas(null);
    const pendentes = pendentesDeGeracao(projetos);
    if (!pendentes.length) {
      setAvisoTodas("Todos os projetos já têm análise gerada.");
      return;
    }
    await Promise.all(pendentes.map((p) => gerar(p.id, true)));
    router.refresh();
  };
  // SPEC-026: aprovar (com aviso quando a análise não está pronta) e desfazer (RN11).
  const [gravando, comecarGravacao] = useTransition();
  const [erroAprovacao, setErroAprovacao] = useState<string | null>(null);
  const aprovar = (p: ProjetoNaTela) => {
    const aviso = avisoAntesDeAprovar(p.revisao);
    if (aviso && !window.confirm(aviso)) return;
    setErroAprovacao(null);
    comecarGravacao(async () => {
      const r = await aprovarAcao(cicloId, p.id);
      if (r.erro) setErroAprovacao(r.erro);
      router.refresh();
    });
  };
  const desfazer = (projetoId: string) => {
    setErroAprovacao(null);
    comecarGravacao(async () => {
      const r = await desfazerAprovacaoAcao(cicloId, projetoId);
      if (r.erro) setErroAprovacao(r.erro);
      router.refresh();
    });
  };
  // SPEC-034: report do ciclo, um projeto por vez, com o progresso na tela.
  const [progresso, setProgresso] = useState<ProgressoReport | null>(null);
  const gerandoReport = progresso?.rodando === true;
  const gerarReport = async () => {
    const link = await gerarReportDoCiclo(projetos, chamadasReport(cicloId), setProgresso);
    if (link) router.refresh();
  };
  const aprovadas = projetos.filter((p) => p.status === "aprovada").length;
  const total = projetos.length;
  const fechar = () =>
    comecar(async () => {
      setErro(null);
      const r = await fecharCicloAcao(cicloId);
      if (r?.erro) setErro(r.erro);
    });
  const lerNotion = (projetoId: string) =>
    comecarLeitura(async () => {
      setErroLeitura(null);
      const r = await lerNotionAcao(cicloId, projetoId);
      if (r.erro) setErroLeitura(r.erro);
    });

  return (
    <>
      <div className="cabecalho">
        <div>
          <Link href="/ciclos" className="link-voltar">
            Ciclos de FUP
          </Link>
          <span className="texto-apoio"> / FUP de {data}</span>
          <h1>{aberto ? "Revisar análises" : "Análises do ciclo"}</h1>
          <div className="progresso">
            <progress value={aprovadas} max={Math.max(total, 1)} aria-label="Análises aprovadas" />
            <span className="texto-apoio">
              {aprovadas} de {total} aprovadas
            </span>
          </div>
        </div>
        {aberto ? (
          <div className="formulario-acoes">
            {/* SPEC-028: só aparece com o Canva desconectado. Link comum (sem pré-carregar): o clique leva ao login. */}
            {canva.conectado ? (
              <span className="texto-apoio texto-pequeno">Canva conectado</span>
            ) : (
              <a className="botao botao-secundario" href={`/api/canva/conectar?voltar=${encodeURIComponent(`/ciclos/${cicloId}`)}`}>
                Conectar Canva
              </a>
            )}
            <Botao variante="secundario" onClick={gerarTodas} disabled={gerando || total === 0}>
              {gerando ? "Gerando…" : "Gerar todas as análises"}
            </Botao>
            {report.link && (
              <a className="botao botao-secundario" href={report.link} target="_blank" rel="noopener noreferrer">
                Abrir no Canva
              </a>
            )}
            <Botao onClick={gerarReport} disabled={report.motivo !== null || gerandoReport || gerando}>
              {gerandoReport ? "Gerando report…" : "Gerar report do ciclo"}
            </Botao>
            <Botao onClick={fechar} disabled={motivoNaoFechar !== null || fechando || gerando || gerandoReport}>
              {fechando ? "Fechando…" : "Fechar ciclo"}
            </Botao>
          </div>
        ) : (
          <Selo status="ciclo-finalizado" />
        )}
      </div>
      {iniciados !== undefined && (
        <MensagemSucesso>
          Ciclo iniciado com {iniciados} {iniciados === 1 ? "projeto" : "projetos"}.
        </MensagemSucesso>
      )}
      {canva.resultado === "conectado" && <MensagemSucesso>{MENSAGEM_CANVA.conectado}</MensagemSucesso>}
      {canva.resultado && canva.resultado !== "conectado" && <MensagemErro>{MENSAGEM_CANVA[canva.resultado]}</MensagemErro>}
      {erro && <MensagemErro>{erro}</MensagemErro>}
      {aberto && report.motivo && !progresso && <p className="texto-apoio texto-pequeno">Report do ciclo: {report.motivo}</p>}
      {aberto && !report.motivo && motivoNaoFechar && !progresso && <p className="texto-apoio texto-pequeno">Fechar ciclo: {motivoNaoFechar}</p>}
      {progresso?.rodando && (
        <p className="texto-apoio" role="status">
          {progresso.atual
            ? `Gerando ${progresso.atual.n} de ${progresso.atual.total}: ${progresso.atual.nome}`
            : "Juntando as páginas num documento só"}
          {progresso.prontos.length > 0 &&
            ` · ✓ ${projetos.filter((p) => progresso.prontos.includes(p.id)).map((p) => p.nome).join(", ")}`}
        </p>
      )}
      {progresso && !progresso.rodando && !progresso.erro && <MensagemSucesso>Report gerado.</MensagemSucesso>}
      {progresso?.erro && <MensagemErro>Report não gerado. {progresso.erro}</MensagemErro>}
      {avisoTodas && <MensagemSucesso>{avisoTodas}</MensagemSucesso>}

      {total === 0 ? (
        <div className="painel-vazio">Este ciclo ficou sem projetos.</div>
      ) : (
        <div className="revisao">
          <div className="revisao-lista">
            {projetos.map((p) => (
              <button
                key={p.id}
                type="button"
                className="item-lista"
                aria-current={p.id === abertoId ? "true" : undefined}
                onClick={() => {
                  setAbertoId(p.id);
                  setErroLeitura(null);
                }}
              >
                <strong>{p.nome}</strong>
                <span className="texto-apoio texto-pequeno">
                  {p.trimestre ?? <span className="aviso-trimestre">Sem trimestre para a data do ciclo</span>}
                </span>
                <Selo status={SELO[p.status]} />
                <EtiquetaMudou bloco={p.comparacao} />
                {andamento[p.id]?.rodando && <span className="texto-apoio texto-pequeno etapa-geracao">{andamento[p.id].etapa}…</span>}
                {andamento[p.id]?.erro && <span className="aviso-trimestre texto-pequeno">Falhou: veja o painel</span>}
              </button>
            ))}
          </div>
          {aberta ? (
            <section className="painel" aria-label={`Análise de ${aberta.nome}`}>
              <header className="painel-topo">
                <div>
                  <h2>{aberta.nome}</h2>
                  <p className="texto-apoio">{aberta.analista}</p>
                </div>
                <div className="formulario-acoes">
                  <Selo status={SELO[aberta.status]} />
                  <button
                    type="button"
                    className="botao botao-secundario botao-pequeno"
                    aria-label="Fechar painel"
                    onClick={() => setAbertoId(null)}
                  >
                    ×
                  </button>
                </div>
              </header>
              <div className={aberta.previa ? "painel-corpo" : "painel-corpo painel-gerando"}>
                {aberta.status === "aprovada" ? (
                  <>
                    <h3>{aberta.aprovadaEm ? `Aprovada em ${aberta.aprovadaEm}` : "Análise aprovada"}</h3>
                    {erroAprovacao && <MensagemErro>{erroAprovacao}</MensagemErro>}
                    {aberto && (
                      <div className="formulario-acoes">
                        <Botao variante="secundario" onClick={() => desfazer(aberta.id)} disabled={gravando}>
                          {gravando ? "Desfazendo…" : "Desfazer aprovação"}
                        </Botao>
                      </div>
                    )}
                    {aberta.comparacao && <OQueMudou bloco={aberta.comparacao} />}
                    {aberta.previa && <PreviaAnalise previa={aberta.previa} meses={aberta.meses} revisao={aberta.revisao} />}
                  </>
                ) : (
                  <>
                    {aberta.status === "revisar" && <h3>Análise gerada, pronta para revisar</h3>}
                    {aberta.status === "revisar" && aberta.comparacao && <OQueMudou bloco={aberta.comparacao} />}
                    {aberta.status === "revisar" ? null : aberta.leitura ? (
                      <>
                        <h3>Notion lido em {aberta.leitura.lidoEm}</h3>
                        {aberta.leitura.vazios.length === 0 ? (
                          <p className="texto-apoio">Nada vazio.</p>
                        ) : (
                          <>
                            <p className="texto-apoio">
                              Veio vazio do Notion ({aberta.leitura.vazios.length}). Corrija no Notion e leia de novo:
                            </p>
                            <ul className="lista-vazios">
                              {aberta.leitura.vazios.map((v) => (
                                <li key={v}>{v}</li>
                              ))}
                            </ul>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <h3>Análise ainda não gerada</h3>
                        <p className="texto-apoio">Leia o Notion do projeto para guardar as informações do período.</p>
                      </>
                    )}
                    {erroLeitura && <MensagemErro>{erroLeitura}</MensagemErro>}
                    {andamento[aberta.id]?.rodando && (
                      <p className="etapa-geracao" role="status">
                        {andamento[aberta.id].etapa}…
                      </p>
                    )}
                    {andamento[aberta.id]?.erro && <MensagemErro>{andamento[aberta.id].erro}</MensagemErro>}
                    {erroAprovacao && <MensagemErro>{erroAprovacao}</MensagemErro>}
                    {aberto && (
                      <div className="formulario-acoes">
                        <Botao
                          variante={aberta.leitura ? "secundario" : undefined}
                          onClick={() => lerNotion(aberta.id)}
                          disabled={lendo || !!andamento[aberta.id]?.rodando}
                        >
                          {lendo ? "Lendo o Notion…" : aberta.leitura ? "Ler o Notion de novo" : "Ler o Notion"}
                        </Botao>
                        {aberta.status === "revisar" && (
                          <Botao onClick={() => aprovar(aberta)} disabled={gravando || lendo || !!andamento[aberta.id]?.rodando}>
                            {gravando ? "Aprovando…" : "Aprovar análise"}
                          </Botao>
                        )}
                        {aberta.leitura && (
                          <Botao
                            variante={aberta.status === "revisar" ? "secundario" : undefined}
                            onClick={() => gerarUm(aberta.id)}
                            disabled={gravando || lendo || !!andamento[aberta.id]?.rodando}
                          >
                            {andamento[aberta.id]?.rodando
                              ? "Gerando…"
                              : aberta.status === "revisar"
                                ? "Gerar de novo"
                                : "Gerar análise"}
                          </Botao>
                        )}
                      </div>
                    )}
                    {aberta.status === "revisar" && aberta.previa && (
                      <PreviaAnalise previa={aberta.previa} meses={aberta.meses} revisao={aberta.revisao} />
                    )}
                  </>
                )}
              </div>
            </section>
          ) : (
            <div className="painel-vazio">Clique em um projeto da lista para ver a análise.</div>
          )}
        </div>
      )}
    </>
  );
}
