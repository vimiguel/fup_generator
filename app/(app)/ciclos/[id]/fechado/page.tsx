import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BotaoLink, Cartao, Selo } from "@/components/ui";
import { dataBr } from "@/lib/ciclo/datas";
import { buscarCiclo } from "@/lib/db";
import { montarComparacao } from "@/lib/analise/comparacao";
import { OQueMudou } from "../o-que-mudou";

// Ciclo fechado (SPEC-012, SPEC-016). SPEC-035: "Abrir no Canva" abre o report do ciclo (RN34).
// SPEC-039: cada projeto mostra o que mudou desde a última FUP, só leitura (RN39: só no app).
export const metadata: Metadata = { title: "Ciclo fechado · FUP generator" };
export const dynamic = "force-dynamic";

export default async function CicloFechado({ params }: { params: Promise<{ id: string }> }) {
  await verificarUsuario();
  const { id } = await params;
  const ciclo = await buscarCiclo(id);
  if (!ciclo) redirect("/ciclos?erro=ciclo-nao-encontrado");
  if (ciclo.status !== "finalizado") redirect(`/ciclos/${ciclo.id}`);
  const projetos = ciclo.projetos.map((p) => ({
    id: p.id,
    nome: p.nome,
    comparacao: montarComparacao(p.analises.find((a) => a.status === "aprovada")?.comparacao),
  }));

  return (
    <>
      <Cartao className="vazio ciclo-fechado">
        <Selo status="ciclo-finalizado" />
        <h1>Ciclo fechado</h1>
        <p className="texto-apoio">
          Report executivo de {dataBr(ciclo.data_referencia)}, com as {ciclo.projetos.length} análises aprovadas.
        </p>
        <div className="formulario-acoes">
          {ciclo.canva_link ? (
            <a className="botao" href={ciclo.canva_link} target="_blank" rel="noopener noreferrer">
              Abrir no Canva
            </a>
          ) : (
            <span className="botao botao-secundario" aria-disabled="true">
              Report não encontrado
            </span>
          )}
          <BotaoLink href="/ciclos" variante="secundario">
            Voltar aos ciclos
          </BotaoLink>
        </div>
      </Cartao>
      <section className="ciclo-fechado-projetos" aria-label="O que mudou por projeto">
        {projetos.map((p) => (
          <Cartao key={p.id}>
            <h2>{p.nome}</h2>
            {p.comparacao ? <OQueMudou bloco={p.comparacao} /> : <p className="texto-apoio">Sem comparação para esta análise.</p>}
          </Cartao>
        ))}
      </section>
    </>
  );
}
