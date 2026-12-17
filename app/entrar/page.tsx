import type { Metadata } from "next";
import { Botao, Campo, MensagemErro } from "@/components/ui";
import { acessoConfigurado } from "@/lib/sessao";
import { entrar } from "./acoes";

export const metadata: Metadata = { title: "Entrar · FUP generator" };

// Tela de entrada por e-mail e senha (D16, SPEC-041) no padrão visual da SPEC-010, sem o menu.
export default async function Entrar({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; de?: string }>;
}) {
  const { erro, de } = await searchParams;
  if (!acessoConfigurado()) {
    return (
      <main className="entrada">
        <div className="cartao">
          <h1>FUP generator</h1>
          <MensagemErro>Acesso não configurado</MensagemErro>
        </div>
      </main>
    );
  }
  return (
    <main className="entrada">
      <form action={entrar} className="cartao">
        <h1>FUP generator</h1>
        <input type="hidden" name="de" value={de ?? "/"} />
        <Campo id="email" rotulo="E-mail">
          <input
            id="email"
            type="email"
            name="email"
            required
            autoFocus
            autoComplete="username"
            aria-invalid={erro ? true : undefined}
          />
        </Campo>
        <Campo id="senha" rotulo="Senha">
          <input
            id="senha"
            type="password"
            name="senha"
            required
            autoComplete="current-password"
            aria-invalid={erro ? true : undefined}
          />
        </Campo>
        {erro && <MensagemErro>E-mail ou senha incorretos</MensagemErro>}
        <Botao type="submit">Entrar</Botao>
      </form>
    </main>
  );
}
