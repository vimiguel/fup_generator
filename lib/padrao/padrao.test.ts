import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Checagens automáticas do padrão visual (SPEC-010, critérios [auto]).
const RAIZ = join(__dirname, "..", "..");
const ARQUIVO_PADRAO = join(RAIZ, "app", "padrao.css");

function coresDoPadrao(): Record<string, string> {
  const css = readFileSync(ARQUIVO_PADRAO, "utf8");
  const cores: Record<string, string> = {};
  for (const [, nome, valor] of css.matchAll(/--(cor-[a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) cores[nome] = valor;
  return cores;
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

// Pares texto / fundo usados nas telas.
const PARES: [texto: string, fundo: string][] = [
  ["cor-texto", "cor-fundo"],
  ["cor-texto", "cor-superficie"],
  ["cor-texto-apoio", "cor-fundo"],
  ["cor-texto-apoio", "cor-superficie"],
  ["cor-acao", "cor-superficie"],
  ["cor-acao", "cor-fundo"],
  ["cor-sobre-acao", "cor-acao"],
  ["cor-sobre-acao", "cor-acao-forte"],
  ["cor-sobre-acao", "cor-destrutivo"],
  ["cor-destrutivo", "cor-superficie"],
  ["cor-destrutivo", "cor-fundo"],
  ["cor-aprovado", "cor-fundo"],
  ["cor-aprovado", "cor-superficie"],
  ["cor-texto-desabilitado", "cor-desabilitado"],
  ["cor-menu-texto", "cor-menu"],
  ["cor-menu-texto-ativo", "cor-menu"],
  ["cor-menu-texto-ativo", "cor-menu-destaque"],
  ["cor-acao-forte", "cor-acao-suave"],
  ["cor-selo-revisar-texto", "cor-selo-revisar"],
  ["cor-selo-gerando-texto", "cor-selo-gerando"],
  ["cor-selo-aprovado-texto", "cor-selo-aprovado"],
  ["cor-alteracao-texto", "cor-superficie"],
  ["cor-texto", "cor-linha"],
];

describe("padrão visual: contraste", () => {
  const cores = coresDoPadrao();

  it.each(PARES)("%s sobre %s tem contraste de 4,5:1 ou mais", (texto, fundo) => {
    expect(cores[texto], `cor ${texto} não está em app/padrao.css`).toBeDefined();
    expect(cores[fundo], `cor ${fundo} não está em app/padrao.css`).toBeDefined();
    expect(contraste(cores[texto], cores[fundo])).toBeGreaterThanOrEqual(4.5);
  });
});

function arquivosDeTela(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivosDeTela(caminho);
    return /\.(tsx|ts|css)$/.test(nome) && !nome.endsWith(".test.ts") ? [caminho] : [];
  });
}

describe("padrão visual: cores só no lugar único", () => {
  it("nenhuma tela ou componente escreve cor direto", () => {
    const corDireta = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/;
    const infratores = [...arquivosDeTela(join(RAIZ, "app")), ...arquivosDeTela(join(RAIZ, "components"))]
      .filter((arquivo) => arquivo !== ARQUIVO_PADRAO)
      .filter((arquivo) => corDireta.test(readFileSync(arquivo, "utf8")))
      .map((arquivo) => relative(RAIZ, arquivo));
    expect(infratores).toEqual([]);
  });
});
