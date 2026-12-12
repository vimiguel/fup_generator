"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Botao, MensagemErro, MensagemSucesso, Selo, type Status } from "@/components/ui";
import type { StatusProjetoNoCiclo } from "@/lib/ciclo/ciclo";
import { fecharCicloAcao, lerNotionAcao } from "../acoes";

// Tela do ciclo (SPEC-012, SPEC-016): só os Projetos do ciclo, com o status da análise de cada um.
export type ProjetoNaTela = {
  id: string;
  nome: string;
  analista: string;
  trimestre: string | null;
  status: StatusProjetoNoCiclo;
  /** Leitura do Notion guardada (SPEC-019): data já formatada e o que veio vazio. */
  leitura: { lidoEm: string; vazios: string[] } | null;
};

const SELO: Record<StatusProjetoNoCiclo, Status> = {
  "nao-gerada": "nao-gerada",
  "notion-lido": "notion-lido",
  revisar: "revisar",
  aprovada: "aprovada",
};

export function TelaCiclo({
  cicloId,
  data,
  aberto,
  podeFechar,
  projetos,
  iniciados,
}: {
  cicloId: string;
  data: string;
  aberto: boolean;
  podeFechar: boolean;
  projetos: ProjetoNaTela[];
  iniciados?: number;
}) {
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [fechando, comecar] = useTransition();
  const [lendo, comecarLeitura] = useTransition();
  const [erroLeitura, setErroLeitura] = useState<string | null>(null);
  const aberta = projetos.find((p) => p.id === abertoId);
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
          <Botao onClick={fechar} disabled={!podeFechar || fechando}>
            {fechando ? "Fechando…" : "Fechar ciclo e gerar report"}
          </Botao>
        ) : (
          <Selo status="ciclo-finalizado" />
        )}
      </div>
      {iniciados !== undefined && (
        <MensagemSucesso>
          Ciclo iniciado com {iniciados} {iniciados === 1 ? "projeto" : "projetos"}.
        </MensagemSucesso>
      )}
      {erro && <MensagemErro>{erro}</MensagemErro>}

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
              <div className="painel-corpo painel-gerando">
                {aberta.status === "aprovada" ? (
                  <>
                    <h3>Análise aprovada</h3>
                    <p className="texto-apoio">O conteúdo aparece aqui quando a geração estiver pronta.</p>
                  </>
                ) : (
                  <>
                    {aberta.leitura ? (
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
                    {aberto && (
                      <div className="formulario-acoes">
                        <Botao onClick={() => lerNotion(aberta.id)} disabled={lendo}>
                          {lendo ? "Lendo o Notion…" : aberta.leitura ? "Ler o Notion de novo" : "Ler o Notion"}
                        </Botao>
                      </div>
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
