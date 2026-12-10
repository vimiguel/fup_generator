import type { Metadata } from "next";
import { Botao, Campo, MensagemErro } from "@/components/ui";
import { entrar } from "./acoes";

export const metadata: Metadata = { title: "Entrar · FUP generator" };

// Tela de entrada (D8, SPEC-004) no padrão visual da SPEC-010, sem o menu.
export default async function Entrar({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; de?: string }>;
}) {
  const { erro, de } = await searchParams;
  return (
    <main className="entrada">
      <form action={entrar} className="cartao">
        <h1>FUP generator</h1>
        <input type="hidden" name="de" value={de ?? "/"} />
        <Campo id="senha" rotulo="Senha">
          <input
            id="senha"
            type="password"
            name="senha"
            required
            autoFocus
            autoComplete="current-password"
            aria-invalid={erro ? true : undefined}
          />
        </Campo>
        {erro && <MensagemErro>Senha incorreta</MensagemErro>}
        <Botao type="submit">Entrar</Botao>
      </form>
    </main>
  );
}
