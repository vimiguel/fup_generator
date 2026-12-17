// Cria o dono (D16, SPEC-041) a partir de DONO_EMAIL e DONO_SENHA. Roda no build, logo após as migrações.
// Idempotente: se o e-mail já existe, garante perfil dono e status ativo, sem trocar a senha (RN43).
// Exceção ao "nenhuma consulta fora de lib/db.ts": o script roda fora do Next, com cliente próprio.
// Nunca imprime a senha.
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client.ts";
import { gerarHash, normalizarEmail } from "../lib/senha.ts";

export async function garantirDono(
  cliente: PrismaClient,
  emailDigitado: string,
  senha: string,
): Promise<"criado" | "mantido"> {
  const email = normalizarEmail(emailDigitado);
  if (!email || !senha) throw new Error("Defina DONO_EMAIL e DONO_SENHA para criar o dono.");
  const existe = await cliente.usuario.findUnique({ where: { email }, select: { id: true } });
  if (existe) {
    await cliente.usuario.update({ where: { email }, data: { perfil: "dono", status: "ativo" } });
    return "mantido";
  }
  await cliente.usuario.create({ data: { email, senha_hash: gerarHash(senha), perfil: "dono", status: "ativo" } });
  return "criado";
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não definida.");
  const cliente = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const resultado = await garantirDono(cliente, process.env.DONO_EMAIL ?? "", process.env.DONO_SENHA ?? "");
    console.log(resultado === "criado" ? "Dono criado." : "Dono já existia: mantido como dono ativo, senha não alterada.");
  } catch (erro) {
    console.error((erro as Error).message);
    process.exitCode = 1;
  } finally {
    await cliente.$disconnect();
  }
}
