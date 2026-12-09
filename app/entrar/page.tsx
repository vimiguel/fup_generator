import type { Metadata } from "next";
import { entrar } from "./acoes";

export const metadata: Metadata = { title: "Entrar · Gerador de report executivo" };

export default async function Entrar({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; de?: string }>;
}) {
  const { erro, de } = await searchParams;
  return (
    <main style={{ maxWidth: 360, margin: "15vh auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 22 }}>Gerador de report executivo</h1>
      <form action={entrar} style={{ display: "grid", gap: 12 }}>
        <input type="hidden" name="de" value={de ?? "/"} />
        <label style={{ display: "grid", gap: 6 }}>
          Senha
          <input
            type="password"
            name="senha"
            required
            autoFocus
            autoComplete="current-password"
            style={{ fontSize: 16, padding: "10px 12px" }}
          />
        </label>
        {erro && (
          <p role="alert" style={{ color: "#b42318", margin: 0 }}>
            Senha incorreta
          </p>
        )}
        <button type="submit" style={{ fontSize: 16, padding: "10px 12px" }}>
          Entrar
        </button>
      </form>
    </main>
  );
}
