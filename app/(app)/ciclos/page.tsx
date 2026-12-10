import type { Metadata } from "next";
import { CabecalhoPagina, Cartao } from "@/components/ui";

// Ciclos de FUP: página provisória até as telas da FTE-003 (SPEC-010).
export const metadata: Metadata = { title: "Ciclos de FUP · FUP generator" };

export default function Ciclos() {
  return (
    <>
      <CabecalhoPagina titulo="Ciclos de FUP" />
      <Cartao>
        <h2>Em breve</h2>
        <p className="texto-apoio">Aqui você vai abrir ciclos de FUP, revisar as análises de cada projeto e gerar o report.</p>
      </Cartao>
    </>
  );
}
