import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { BotaoLink, CabecalhoPagina, Cartao, MensagemErro, Selo } from "@/components/ui";
import { dataBr } from "@/lib/ciclo/datas";
import { listarCiclos } from "@/lib/db";
import { acoesDoCicloNaLista } from "@/lib/ciclo/lista";
import { AbrirNoCanva } from "./abrir-no-canva";

// Ciclos de FUP lidos do banco (SPEC-016): abertos primeiro, depois finalizados, dos mais recentes aos mais antigos.
// SPEC-043: ciclo finalizado abre o report no Canva (RN34) e "Ver análises" leva à tela de ciclo fechado (RN11).
export const metadata: Metadata = { title: "Ciclos de FUP · FUP generator" };
export const dynamic = "force-dynamic";

export default async function Ciclos({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await verificarUsuario();
  const { erro } = await searchParams;
  const ciclos = await listarCiclos();
  const novo = <BotaoLink href="/ciclos/novo">+ Novo ciclo</BotaoLink>;

  return (
    <>
      <CabecalhoPagina
        titulo="Ciclos de FUP"
        subtitulo="Cada ciclo reúne a análise de cada projeto e termina no report executivo."
        acao={ciclos.length > 0 ? novo : undefined}
      />
      {erro === "ciclo-nao-encontrado" && <MensagemErro>Ciclo não encontrado.</MensagemErro>}
      {ciclos.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum ciclo de FUP</h2>
          <p className="texto-apoio">Abra um ciclo e escolha os projetos que entram na rodada de reports.</p>
          {novo}
        </Cartao>
      ) : (
        <div className="lista-ciclos">
          {ciclos.map((c) => {
            const acoes = acoesDoCicloNaLista(c);
            return (
              <Cartao key={c.id} className="cartao-ciclo">
                <div>
                  <h2>FUP de {dataBr(c.data_referencia)}</h2>
                  <p className="texto-apoio">
                    {c.projetos} {c.projetos === 1 ? "projeto" : "projetos"} · {c.aprovadas} de {c.projetos} análises aprovadas
                  </p>
                </div>
                <div className="formulario-acoes">
                  <Selo status={c.status === "aberto" ? "ciclo-aberto" : "ciclo-finalizado"} />
                  {acoes.canva && <AbrirNoCanva canva={acoes.canva} />}
                  <BotaoLink href={acoes.destino.href} variante={c.status === "aberto" ? "primario" : "secundario"}>
                    {acoes.destino.rotulo}
                  </BotaoLink>
                </div>
              </Cartao>
            );
          })}
        </div>
      )}
    </>
  );
}
