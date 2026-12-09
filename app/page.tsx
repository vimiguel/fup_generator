import { contarProjetos } from "@/lib/db";

// Lê do banco a cada acesso.
export const dynamic = "force-dynamic";

export default async function Home() {
  const total = await contarProjetos();
  return (
    <main>
      <h1>Gerador de report executivo</h1>
      <p>Projetos cadastrados: {total}</p>
      <form method="post" action="/sair">
        <button type="submit">Sair</button>
      </form>
    </main>
  );
}
