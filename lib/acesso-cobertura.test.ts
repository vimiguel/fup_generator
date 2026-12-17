import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// SPEC-041 [auto]: toda página, ação do servidor e rota de API (fora /entrar e /sair) confere o usuário no banco.
function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

const app = arquivos("app").filter((f) => !f.startsWith(join("app", "entrar")) && !f.startsWith(join("app", "sair")));
const contar = (texto: string, padrao: RegExp) => (texto.match(padrao) ?? []).length;

describe("todo acesso confere o usuário (SPEC-041)", () => {
  it.each(app.filter((f) => f.endsWith("page.tsx")))("página %s chama verificarUsuario()", (f) => {
    expect(readFileSync(f, "utf8")).toMatch(/await verificarUsuario\(\)/);
  });

  it.each(app.filter((f) => readFileSync(f, "utf8").startsWith('"use server"')))(
    "cada ação de %s chama verificarUsuario()",
    (f) => {
      const texto = readFileSync(f, "utf8");
      const acoes = contar(texto, /^export async function /gm);
      expect(acoes).toBeGreaterThan(0);
      expect(contar(texto, /await verificarUsuario\(\)/g)).toBe(acoes);
    },
  );

  it.each(app.filter((f) => f.endsWith("route.ts")))("cada rota de %s chama verificarUsuarioApi()", (f) => {
    const texto = readFileSync(f, "utf8");
    const rotas = contar(texto, /^export (async )?function (GET|POST|PUT|PATCH|DELETE)\(/gm);
    expect(rotas).toBeGreaterThan(0);
    expect(contar(texto, /await verificarUsuarioApi\(\)/g)).toBe(rotas);
  });
});
