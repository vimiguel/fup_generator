"use client";

import { useState, useTransition } from "react";
import { Botao, BotaoLink, CabecalhoPagina, Cartao, DestaqueMudou, MensagemErro, MensagemSucesso, Selo, Tabela, type Status } from "@/components/ui";
import {
  aprovar,
  concluirGeracao,
  contarAprovadas,
  desfazerAprovacao,
  fecharCiclo,
  podeFecharCiclo,
  refazer,
  type AnaliseNaTela,
  type CicloNaTela,
  type StatusAnalise,
} from "@/lib/ciclo/ciclo";
import { CICLOS_DE_EXEMPLO } from "@/lib/ciclo/exemplo";
import { temTrimestreDaData, trimestreDaData } from "@/lib/ciclo/trimestre-da-data";
import { iniciarCicloAcao } from "./acoes";

// Jornada do ciclo de FUP (SPEC-012). Novo ciclo grava no banco (SPEC-015); lista e revisão seguem com
// exemplos até a SPEC-016.
type Projeto = {
  id: string;
  nome: string;
  descricao: string;
  analista_responsavel: string;
  trimestres: { ano: number; trimestre: string }[];
  ultimo_ciclo: string | null;
};
type Tela = { tipo: "lista" } | { tipo: "novo" } | { tipo: "revisar"; cicloId: string } | { tipo: "fechado"; cicloId: string };

const TEMPO_GERANDO_MS = 2000;
const SELO: Record<StatusAnalise, Status> = { rascunho: "revisar", aprovada: "aprovada", gerando: "gerando" };

function dataBr(iso: string) {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

export function Jornada({
  projetos,
  dataInicial,
  iniciados,
}: {
  projetos: Projeto[];
  dataInicial: string;
  iniciados?: number;
}) {
  const [ciclos, setCiclos] = useState<CicloNaTela[]>(CICLOS_DE_EXEMPLO);
  const [tela, setTela] = useState<Tela>({ tipo: "lista" });

  const atualizar = (cicloId: string, mudar: (c: CicloNaTela) => CicloNaTela) =>
    setCiclos((todos) => todos.map((c) => (c.id === cicloId ? mudar(c) : c)));

  // "Gerando…" é só visual (PMO, FTE-003): depois de alguns segundos volta a "Para revisar".
  const gerar = (cicloId: string, projetoIds: string[]) =>
    setTimeout(() => atualizar(cicloId, (c) => concluirGeracao(c, projetoIds)), TEMPO_GERANDO_MS);

  const cicloDa = (id: string) => ciclos.find((c) => c.id === id);

  return (
    <>
      <p className="aviso-exemplo" role="note">
        Tela de demonstração: a lista de ciclos e as análises ainda são exemplos. O Novo ciclo já grava os ciclos de verdade.
      </p>
      {iniciados !== undefined && tela.tipo === "lista" && (
        <MensagemSucesso>Ciclo iniciado com {iniciados} {iniciados === 1 ? "projeto" : "projetos"}.</MensagemSucesso>
      )}
      {tela.tipo === "lista" && <ListaCiclos ciclos={ciclos} irPara={setTela} />}
      {tela.tipo === "novo" && (
        <NovoCiclo projetos={projetos} dataInicial={dataInicial} cancelar={() => setTela({ tipo: "lista" })} />
      )}
      {tela.tipo === "revisar" && cicloDa(tela.cicloId) && (
        <Revisar
          ciclo={cicloDa(tela.cicloId)!}
          voltar={() => setTela({ tipo: "lista" })}
          aprovar={(p) => atualizar(tela.cicloId, (c) => aprovar(c, p))}
          desfazer={(p) => atualizar(tela.cicloId, (c) => desfazerAprovacao(c, p))}
          refazer={(p) => {
            atualizar(tela.cicloId, (c) => refazer(c, p));
            gerar(tela.cicloId, [p]);
          }}
          fechar={() => {
            atualizar(tela.cicloId, fecharCiclo);
            setTela({ tipo: "fechado", cicloId: tela.cicloId });
          }}
        />
      )}
      {tela.tipo === "fechado" && cicloDa(tela.cicloId) && (
        <CicloFechado ciclo={cicloDa(tela.cicloId)!} voltar={() => setTela({ tipo: "lista" })} />
      )}
    </>
  );
}

function AbrirNoCanva() {
  return (
    <Botao type="button" variante="secundario" disabled title="Disponível quando o report for gerado no Canva">
      Abrir no Canva
    </Botao>
  );
}

function ListaCiclos({ ciclos, irPara }: { ciclos: CicloNaTela[]; irPara: (t: Tela) => void }) {
  return (
    <>
      <CabecalhoPagina
        titulo="Ciclos de FUP"
        subtitulo="Cada ciclo reúne a análise de cada projeto e termina no report executivo."
        acao={<Botao onClick={() => irPara({ tipo: "novo" })}>+ Novo ciclo</Botao>}
      />
      <div className="lista-ciclos">
        {ciclos.map((c) => (
          <Cartao key={c.id} className="cartao-ciclo">
            <div>
              <h2>FUP de {c.dataReferencia}</h2>
              <p className="texto-apoio">
                {c.analises.length} projetos · {contarAprovadas(c)} de {c.analises.length} análises aprovadas
              </p>
            </div>
            <div className="formulario-acoes">
              <Selo status={c.status === "aberto" ? "ciclo-aberto" : "ciclo-finalizado"} />
              {c.status === "finalizado" && <AbrirNoCanva />}
              <Botao variante={c.status === "aberto" ? "primario" : "secundario"} onClick={() => irPara({ tipo: "revisar", cicloId: c.id })}>
                {c.status === "aberto" ? "Abrir ciclo" : "Ver análises"}
              </Botao>
            </div>
          </Cartao>
        ))}
      </div>
    </>
  );
}

function NovoCiclo({
  projetos,
  dataInicial,
  cancelar,
}: {
  projetos: Projeto[];
  dataInicial: string;
  cancelar: () => void;
}) {
  const [data, setData] = useState(dataInicial);
  const [marcados, setMarcados] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [iniciando, comecar] = useTransition();
  const alvo = trimestreDaData(data);
  const rotulo = alvo ? `${alvo.ano} ${alvo.trimestre}` : null;
  // RN19: só entra no ciclo o projeto com o trimestre que contém a data de referência.
  const podeEntrar = (p: Projeto) => temTrimestreDaData(p.trimestres, data);
  const selecionados = projetos.filter((p) => marcados.includes(p.id) && podeEntrar(p));
  const alternar = (id: string) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const iniciar = () =>
    comecar(async () => {
      setErro(null);
      const r = await iniciarCicloAcao(data, selecionados.map((p) => p.id));
      if (r?.erro) setErro(r.erro);
    });

  return (
    <>
      <CabecalhoPagina
        titulo="Novo ciclo"
        subtitulo="Escolha os projetos: para cada um, a aplicação prepara uma análise para você revisar."
      />
      {erro && <MensagemErro>{erro}</MensagemErro>}
      <div className="campo campo-data">
        <label htmlFor="data-referencia">Data de referência da FUP</label>
        <input id="data-referencia" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </div>
      {projetos.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum projeto cadastrado</h2>
          <p className="texto-apoio">Cadastre um projeto antes de abrir um ciclo de FUP.</p>
          <BotaoLink href="/projetos/novo">+ Novo projeto</BotaoLink>
        </Cartao>
      ) : (
        <fieldset className="grade-projetos">
          <legend className="texto-apoio">Projetos do ciclo</legend>
          {projetos.map((p) => {
            const pode = podeEntrar(p);
            return (
              <label key={p.id} className={pode ? "cartao-projeto" : "cartao-projeto cartao-projeto-bloqueado"}>
                <input
                  type="checkbox"
                  checked={pode && marcados.includes(p.id)}
                  disabled={!pode}
                  onChange={() => alternar(p.id)}
                />
                <span>
                  <strong>{p.nome}</strong>
                  <span className="texto-apoio">{p.descricao}</span>
                  <span className="texto-apoio texto-pequeno">
                    Último ciclo: {p.ultimo_ciclo ? dataBr(p.ultimo_ciclo) : "Nenhum"}
                  </span>
                  {!pode && (
                    <span className="texto-pequeno aviso-trimestre">
                      Sem trimestre cadastrado para {rotulo ?? "a data informada"}.{" "}
                      <a href={`/projetos/${p.id}/editar`}>Abrir o projeto</a>
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </fieldset>
      )}
      <div className="rodape-acoes">
        <span className="texto-apoio">{selecionados.length} projetos selecionados</span>
        <Botao variante="secundario" onClick={cancelar} disabled={iniciando}>
          Cancelar
        </Botao>
        <Botao onClick={iniciar} disabled={selecionados.length === 0 || !alvo || iniciando}>
          {iniciando ? "Iniciando…" : "Iniciar ciclo"}
        </Botao>
      </div>
    </>
  );
}

function Revisar({
  ciclo,
  voltar,
  aprovar,
  desfazer,
  refazer,
  fechar,
}: {
  ciclo: CicloNaTela;
  voltar: () => void;
  aprovar: (projetoId: string) => void;
  desfazer: (projetoId: string) => void;
  refazer: (projetoId: string) => void;
  fechar: () => void;
}) {
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const aberta = ciclo.analises.find((a) => a.projetoId === abertoId);
  const aprovadas = contarAprovadas(ciclo);
  const total = ciclo.analises.length;

  return (
    <>
      <div className="cabecalho">
        <div>
          <button type="button" className="link-voltar" onClick={voltar}>
            Ciclos de FUP
          </button>
          <span className="texto-apoio"> / FUP de {ciclo.dataReferencia}</span>
          <h1>{ciclo.status === "aberto" ? "Revisar análises" : "Análises do ciclo"}</h1>
          <div className="progresso">
            <progress value={aprovadas} max={total} aria-label="Análises aprovadas" />
            <span className="texto-apoio">
              {aprovadas} de {total} aprovadas
            </span>
          </div>
        </div>
        {ciclo.status === "aberto" ? (
          <Botao onClick={fechar} disabled={!podeFecharCiclo(ciclo)}>
            Fechar ciclo e gerar report
          </Botao>
        ) : (
          <Selo status="ciclo-finalizado" />
        )}
      </div>

      <div className="revisao">
        <div className="revisao-lista">
          {ciclo.analises.map((a) => (
            <button
              key={a.projetoId}
              type="button"
              className="item-lista"
              aria-current={a.projetoId === abertoId ? "true" : undefined}
              onClick={() => setAbertoId(a.projetoId)}
            >
              <strong>{a.projeto}</strong>
              <Selo status={SELO[a.status]} />
            </button>
          ))}
        </div>
        {aberta ? (
          <Painel
            analise={aberta}
            cicloAberto={ciclo.status === "aberto"}
            fechar={() => setAbertoId(null)}
            aprovar={() => aprovar(aberta.projetoId)}
            desfazer={() => desfazer(aberta.projetoId)}
            refazer={() => refazer(aberta.projetoId)}
          />
        ) : (
          <div className="painel-vazio">Clique em um projeto da lista para ver a análise.</div>
        )}
      </div>
    </>
  );
}

function Painel({
  analise,
  cicloAberto,
  fechar,
  aprovar,
  desfazer,
  refazer,
}: {
  analise: AnaliseNaTela;
  cicloAberto: boolean;
  fechar: () => void;
  aprovar: () => void;
  desfazer: () => void;
  refazer: () => void;
}) {
  const c = analise.conteudo;
  return (
    <section className="painel" aria-label={`Análise de ${analise.projeto}`}>
      <header className="painel-topo">
        <div>
          <h2>{analise.projeto}</h2>
          <p className="texto-apoio">{analise.analista}</p>
        </div>
        <div className="formulario-acoes">
          <Selo status={SELO[analise.status]} />
          <button type="button" className="botao botao-secundario botao-pequeno" aria-label="Fechar painel" onClick={fechar}>
            ×
          </button>
        </div>
      </header>

      {analise.status === "gerando" ? (
        <div className="painel-corpo painel-gerando">
          <h3>Lendo o Notion e preparando a análise…</h3>
          <p className="texto-apoio">Isso leva alguns segundos. Você pode revisar outro projeto enquanto isso.</p>
        </div>
      ) : (
        <div className="painel-corpo">
          <DestaqueMudou>
            <ul>
              {c.o_que_mudou.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </DestaqueMudou>
          <p className="rotulo-secao">Conteúdo da próxima FUP</p>
          <div>
            <h3>Destaques</h3>
            <ul>
              {c.destaques.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Entregas do quarter</h3>
            <Tabela>
              <thead>
                <tr>
                  <th>Entrega</th>
                  <th>Status</th>
                  <th>Prazo</th>
                  <th>O que mudou</th>
                </tr>
              </thead>
              <tbody>
                {c.entregas.map((e) => (
                  <tr key={e.entrega}>
                    <td>{e.entrega}</td>
                    <td>{e.status}</td>
                    <td>{e.prazo}</td>
                    <td className="texto-alteracao">{e.mudanca}</td>
                  </tr>
                ))}
              </tbody>
            </Tabela>
          </div>
          <div className="duas-colunas">
            <div>
              <h3>Próximos passos</h3>
              <ul>
                {c.proximos_passos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Backlog</h3>
              <ul>
                {c.backlog.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <footer className="painel-rodape">
        {analise.status === "rascunho" && (
          <>
            <span className="texto-apoio">Refazer lê o Notion de novo e gera outra análise.</span>
            <Botao variante="secundario" onClick={refazer}>
              Refazer
            </Botao>
            <Botao onClick={aprovar}>Aprovar análise</Botao>
          </>
        )}
        {analise.status === "aprovada" && (
          <>
            <span className="mensagem-sucesso">Aprovada. Esta análise vai preencher a próxima FUP.</span>
            {cicloAberto && (
              <Botao variante="secundario" onClick={desfazer}>
                Desfazer aprovação
              </Botao>
            )}
          </>
        )}
      </footer>
    </section>
  );
}

function CicloFechado({ ciclo, voltar }: { ciclo: CicloNaTela; voltar: () => void }) {
  return (
    <Cartao className="vazio ciclo-fechado">
      <Selo status="ciclo-finalizado" />
      <h1>Ciclo fechado</h1>
      <p className="texto-apoio">
        As {ciclo.analises.length} análises aprovadas vão montar o report executivo de {ciclo.dataReferencia}.
      </p>
      <div className="formulario-acoes">
        <AbrirNoCanva />
        <Botao variante="secundario" onClick={voltar}>
          Voltar aos ciclos
        </Botao>
      </div>
    </Cartao>
  );
}
