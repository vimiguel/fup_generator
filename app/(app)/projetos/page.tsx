import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { BotaoLink, CabecalhoPagina, Cartao, MensagemErro, MensagemSucesso, Tabela } from "@/components/ui";
import { listarProjetos } from "@/lib/db";
import { rotuloTrimestre } from "@/lib/trimestres/validar";

// Lista de Projetos (SPEC-007), no padrão visual da SPEC-011, com os trimestres (SPEC-013).
export const metadata: Metadata = { title: "Projetos · FUP generator" };
export const dynamic = "force-dynamic";

export default async function Projetos({
  searchParams,
}: {
  searchParams: Promise<{ criado?: string; atualizado?: string; excluido?: string; erro?: string }>;
}) {
  await verificarUsuario();
  const { criado, atualizado, excluido, erro } = await searchParams;
  const projetos = await listarProjetos();
  const novoProjeto = <BotaoLink href="/projetos/novo">+ Novo projeto</BotaoLink>;

  return (
    <>
      <CabecalhoPagina
        titulo="Projetos"
        subtitulo="Projetos cadastrados. Os links do Notion ficam em cada trimestre do projeto."
        acao={projetos.length > 0 ? novoProjeto : undefined}
      />
      {criado && <MensagemSucesso>Projeto cadastrado.</MensagemSucesso>}
      {atualizado && <MensagemSucesso>Projeto atualizado.</MensagemSucesso>}
      {excluido && <MensagemSucesso>Projeto excluído.</MensagemSucesso>}
      {erro === "nao-encontrado" && <MensagemErro>Projeto não encontrado.</MensagemErro>}

      {projetos.length === 0 ? (
        <Cartao className="vazio">
          <h2>Nenhum projeto cadastrado</h2>
          <p className="texto-apoio">Cadastre um projeto e os seus trimestres para usá-lo nos ciclos de FUP.</p>
          {novoProjeto}
        </Cartao>
      ) : (
        <Tabela>
          <thead>
            <tr>
              <th>Projeto</th>
              <th>Analista</th>
              <th>Trimestres</th>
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
                  {p.trimestres.length > 0 ? (
                    p.trimestres.map(rotuloTrimestre).join(", ")
                  ) : (
                    <span className="texto-apoio">Nenhum trimestre</span>
                  )}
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
