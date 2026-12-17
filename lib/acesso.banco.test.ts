import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { garantirDono } from "../scripts/criar-dono";
import { autenticar, usuarioDaSessao } from "./acesso";
import { db } from "./db";
import { gerarHash } from "./senha";
import { criarToken } from "./sessao";

// Critérios [auto] da SPEC-041 com banco (testar:completo). E-mails fictícios, apagados no fim.
const PREFIXO = `spec041-${Date.now()}`;
const email = (nome: string) => `${PREFIXO}-${nome}@teste.invalid`;

async function criar(nome: string, senha: string, status: "pendente" | "ativo" = "ativo") {
  return db.usuario.create({ data: { email: email(nome), senha_hash: gerarHash(senha), status } });
}

describe("login por e-mail (SPEC-041)", () => {
  beforeAll(() => vi.stubEnv("SESSAO_SEGREDO", "segredo-de-teste"));
  afterAll(async () => {
    vi.unstubAllEnvs();
    await db.usuario.deleteMany({ where: { email: { startsWith: PREFIXO } } });
    await db.$disconnect();
  });

  it("e-mail e senha certos entram", async () => {
    const u = await criar("certo", "senha-certa");
    expect((await autenticar(email("certo"), "senha-certa"))?.id).toBe(u.id);
  });

  it("senha errada ou e-mail inexistente não entram", async () => {
    await criar("errado", "senha-certa");
    expect(await autenticar(email("errado"), "senha-errada")).toBeNull();
    expect(await autenticar(email("nao-existe"), "senha-certa")).toBeNull();
  });

  it("RN42: e-mail com maiúsculas e espaços entra", async () => {
    const u = await criar("maiusculas", "s1");
    expect((await autenticar(`  ${email("maiusculas").toUpperCase()} `, "s1"))?.id).toBe(u.id);
  });

  it("RN45: pendente vira ativo no primeiro login", async () => {
    const u = await criar("pendente", "s2", "pendente");
    await autenticar(email("pendente"), "s2");
    expect((await db.usuario.findUnique({ where: { id: u.id } }))?.status).toBe("ativo");
  });

  it("senha trocada no banco derruba a sessão", async () => {
    const u = await criar("troca", "s3");
    const token = criarToken(u.id, u.senha_hash);
    expect((await usuarioDaSessao(token))?.id).toBe(u.id);
    await db.usuario.update({ where: { id: u.id }, data: { senha_hash: gerarHash("nova") } });
    expect(await usuarioDaSessao(token)).toBeNull();
  });

  it("script do dono rodado duas vezes: um dono ativo e a senha não muda", async () => {
    expect(await garantirDono(db, ` ${email("dono").toUpperCase()}`, "senha-do-dono")).toBe("criado");
    const antes = await db.usuario.findUniqueOrThrow({ where: { email: email("dono") } });
    expect(await garantirDono(db, email("dono"), "outra-senha")).toBe("mantido");
    const depois = await db.usuario.findMany({ where: { email: email("dono") } });
    expect(depois).toHaveLength(1);
    expect(depois[0]).toMatchObject({ perfil: "dono", status: "ativo", senha_hash: antes.senha_hash });
  });

  it("script sem e-mail ou senha para sem criar nada", async () => {
    await expect(garantirDono(db, "", "x")).rejects.toThrow("DONO_EMAIL");
    await expect(garantirDono(db, email("sem-senha"), "")).rejects.toThrow("DONO_SENHA");
    expect(await db.usuario.count({ where: { email: email("sem-senha") } })).toBe(0);
  });
});
