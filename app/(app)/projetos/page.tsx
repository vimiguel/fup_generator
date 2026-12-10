import type { Metadata } from "next";
import { BotaoLink, CabecalhoPagina, Cartao, MensagemErro, MensagemSucesso, Tabela } from "@/components/ui";
import { listarProjetos } from "@/lib/db";

// Lista de Projetos (SPEC-007), no padrão visual da SPEC-011.
export const metadata: Metadata = { title: "Projetos · FUP generator" };
export const dynamic = "force-dynamic";

const NOTION = ["Página", "Stakeholders", "Roadmap"];

export default async function Projetos({
  searchParams,
}: {
  searchParams: Promise<{ criado?: string; atualizado?: string; excluido?: string; erro?: string }>;
}) {
  const { criado, atualizado, excluido, erro } = await searchParams;
  const projetos = await listarProjetos();
  const novoProjeto = <BotaoLink href="/projetos/novo">+ Novo projeto</BotaoLink>;

  return (
    <>
      <CabecalhoPagina
        titulo="Projetos"
        subtitulo="Projetos cadastrados com os links do Notion. A aplicação guarda só os IDs."
        acao={projetos.length > 0 ? novoProjeto : undefined}
      />
      {criado && <MensagemSucesso>Projeto cadastrado.</MensagemSucesso>}
      {atualizado && <MensagemSucesso>Projeto atualizado.</MensagemSucesso>}
      {excluido && <MensagemSucesso>Projeto excluído.</MensagemSucesso>}
      {erro === "nao-encontrado" && <MensagemErro>Projeto não encontrado.</MensagemErro>}

      {projetos.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum projeto cadastrado</h2>
          <p className="texto-apoio">Cadastre um projeto com os links do Notion para usá-lo nos ciclos de FUP.</p>
          {novoProjeto}
        </Cartao>
      ) : (
        <Tabela>
          <thead>
            <tr>
              <th>Projeto</th>
              <th>Analista</th>
              <th>Notion</th>
              <th className="acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {projetos.map((p) => (
              <tr key={p.id}>
                <td className="coluna-projeto">
                  <strong>{p.nome}</strong>
                  <div className="texto-apoio">{p.descricao}</div>
                </td>
                <td>{p.analista_responsavel}</td>
                <td>
                  <div className="selos">
                    {NOTION.map((n) => (
                      <span key={n} className="selo selo-neutro">
                        {n}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="acoes">
                  <div className="acoes-linha">
                    <BotaoLink href={`/projetos/${p.id}/editar`} variante="secundario" className="botao-pequeno">
                      Editar
                    </BotaoLink>
                    <BotaoLink href={`/projetos/${p.id}/excluir`} variante="contorno-destrutivo" className="botao-pequeno">
                      Excluir
                    </BotaoLink>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Tabela>
      )}
    </>
  );
}
