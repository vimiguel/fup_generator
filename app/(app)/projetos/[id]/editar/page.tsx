import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BotaoLink, CabecalhoPagina, Cartao, MensagemErro, MensagemSucesso, Selo, Tabela } from "@/components/ui";
import { buscarCicloAbertoDoProjeto, buscarProjeto } from "@/lib/db";
import { dataBr } from "@/lib/ciclo/datas";
import { ERRO_CICLO_ABERTO } from "@/lib/projetos/editar";
import { valoresDoProjeto } from "@/lib/projetos/validar";
import { rotuloTrimestre } from "@/lib/trimestres/validar";
import { FormularioProjeto } from "../../formulario";
import { salvarEdicao } from "./acoes";

// Tela do projeto (SPEC-008, SPEC-013, SPEC-017): dados do projeto e os seus trimestres, do mais recente para o mais antigo.
export const metadata: Metadata = { title: "Projeto · FUP generator" };
export const dynamic = "force-dynamic";

export default async function EditarProjeto({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ criado?: string; trimestre?: string; erro?: string }>;
}) {
  await verificarUsuario();
  const { id } = await params;
  const { criado, trimestre, erro } = await searchParams;
  const projeto = await buscarProjeto(id);
  if (!projeto) redirect("/projetos?erro=nao-encontrado");
  // RN30: em ciclo aberto, os dados do projeto ficam só para leitura; os trimestres seguem editáveis (RN18).
  const cicloAberto = await buscarCicloAbertoDoProjeto(projeto.id);

  const adicionar = (
    <BotaoLink href={`/projetos/${projeto.id}/trimestres/novo`}>+ Adicionar trimestre</BotaoLink>
  );

  return (
    <>
      <CabecalhoPagina titulo="Projeto" subtitulo={projeto.nome} />
      {criado && <MensagemSucesso>Projeto cadastrado. Agora adicione um trimestre.</MensagemSucesso>}
      {trimestre === "criado" && <MensagemSucesso>Trimestre adicionado.</MensagemSucesso>}
      {trimestre === "atualizado" && <MensagemSucesso>Trimestre atualizado.</MensagemSucesso>}
      {erro === "trimestre-nao-encontrado" && <MensagemErro>Trimestre não encontrado.</MensagemErro>}

      {cicloAberto && (
        <MensagemErro>
          {ERRO_CICLO_ABERTO}{" "}
          <Link href={`/ciclos/${cicloAberto.id}`}>Abrir o ciclo de {dataBr(cicloAberto.data_referencia)}</Link>
        </MensagemErro>
      )}
      <Cartao>
        <FormularioProjeto
          salvar={salvarEdicao.bind(null, projeto.id)}
          valoresIniciais={valoresDoProjeto(projeto)}
          somenteLeitura={!!cicloAberto}
        />
      </Cartao>

      <CabecalhoPagina
        titulo="Trimestres"
        subtitulo="Cada trimestre guarda os 4 links do Notion daquele período."
        acao={projeto.trimestres.length > 0 ? adicionar : undefined}
      />
      {projeto.trimestres.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum trimestre</h2>
          <p className="texto-apoio">Adicione um trimestre para gerar FUPs.</p>
          {adicionar}
        </Cartao>
      ) : (
        <Tabela>
          <thead>
            <tr>
              <th>Trimestre</th>
              <th>Notion</th>
              <th className="acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {projeto.trimestres.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{rotuloTrimestre(t)}</strong>
                </td>
                <td>
                  <div className="selos">
                    {["Página", "Stakeholders", "Roadmap"].map((n) => (
                      <span key={n} className="selo selo-neutro">
                        {n}
                      </span>
                    ))}
                    {t.evolucoes_db_id ? (
                      <span className="selo selo-neutro">Evoluções</span>
                    ) : (
                      <Selo status="revisar">Evoluções pendente</Selo>
                    )}
                  </div>
                </td>
                <td className="acoes">
                  <BotaoLink
                    href={`/projetos/${projeto.id}/trimestres/${t.id}/editar`}
                    variante="secundario"
                    className="botao-pequeno"
                  >
                    Editar
                  </BotaoLink>
                </td>
              </tr>
            ))}
          </tbody>
        </Tabela>
      )}
    </>
  );
}
