import { describe, expect, it } from "vitest";
import { criarToken, destinoSeguro, senhaConfere, tokenValido, VALIDADE_SEGUNDOS } from "./sessao";

const SENHA = "senha-de-teste";

describe("sessão (SPEC-004)", () => {
  it("aceita o crachá criado com a mesma senha", async () => {
    expect(await tokenValido(await criarToken(SENHA), SENHA)).toBe(true);
  });

  it("recusa crachá adulterado", async () => {
    const token = await criarToken(SENHA);
    const [expira, assinatura] = token.split(".");
    const outroDigito = assinatura[0] === "a" ? "b" : "a";
    expect(await tokenValido(`${expira}.${outroDigito}${assinatura.slice(1)}`, SENHA)).toBe(false);
    expect(await tokenValido(`${Number(expira) + 999}.${assinatura}`, SENHA)).toBe(false);
    expect(await tokenValido("lixo", SENHA)).toBe(false);
  });

  it("trocar a senha derruba as sessões", async () => {
    expect(await tokenValido(await criarToken(SENHA), "outra-senha")).toBe(false);
  });

  it("vence depois de 7 dias", async () => {
    const agora = Date.now();
    const token = await criarToken(SENHA, agora);
    expect(await tokenValido(token, SENHA, agora + (VALIDADE_SEGUNDOS - 60) * 1000)).toBe(true);
    expect(await tokenValido(token, SENHA, agora + (VALIDADE_SEGUNDOS + 1) * 1000)).toBe(false);
  });

  it("sem APP_PASSWORD nada é válido (falha fechada)", async () => {
    expect(await tokenValido(await criarToken(SENHA), undefined)).toBe(false);
    expect(await senhaConfere("", undefined)).toBe(false);
  });

  it("confere a senha digitada", async () => {
    expect(await senhaConfere(SENHA, SENHA)).toBe(true);
    expect(await senhaConfere("errada", SENHA)).toBe(false);
  });

  it("só volta para páginas do próprio app", () => {
    expect(destinoSeguro("/projetos?x=1")).toBe("/projetos?x=1");
    expect(destinoSeguro("https://outro.site")).toBe("/");
    expect(destinoSeguro("//outro.site")).toBe("/");
    expect(destinoSeguro(undefined)).toBe("/");
  });
});
