import { verificarUsuario } from "@/lib/acesso";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CabecalhoPagina, Cartao } from "@/components/ui";
import { buscarTrimestre } from "@/lib/db";
import { rotuloTrimestre, valoresDoTrimestre } from "@/lib/trimestres/validar";
import { FormularioTrimestre } from "../../formulario";
import { salvarEdicaoTrimestre } from "./acoes";

// Editar trimestre do projeto (SPEC-013).
export const metadata: Metadata = { title: "Editar trimestre · FUP generator" };
export const dynamic = "force-dynamic";

export default async function EditarTrimestre({
  params,
}: {
  params: Promise<{ id: string; trimestreId: string }>;
}) {
  await verificarUsuario();
  const { id, trimestreId } = await params;
  const trimestre = await buscarTrimestre(id, trimestreId);
  if (!trimestre) redirect(`/projetos/${id}/editar?erro=trimestre-nao-encontrado`);

  return (
    <>
      <CabecalhoPagina titulo={`Editar trimestre ${rotuloTrimestre(trimestre)}`} subtitulo={trimestre.projeto.nome} />
      <Cartao>
        <FormularioTrimestre
          salvar={salvarEdicaoTrimestre.bind(null, id, trimestre.id)}
          voltar={`/projetos/${id}/editar`}
          valoresIniciais={valoresDoTrimestre(trimestre)}
        />
      </Cartao>
    </>
  );
}
