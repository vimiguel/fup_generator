// Fechar ciclo e gerar report (SPEC-016): regra conferida no servidor (D7, RN11).
import { finalizarCiclo } from "../db";
import { podeFecharCiclo, statusDoProjeto } from "./ciclo";

export async function fecharCiclo(id: string) {
  return finalizarCiclo(id, (ciclo) =>
    podeFecharCiclo({
      status: ciclo.status,
      projetos: ciclo.projetos.map((p) => ({ status: statusDoProjeto(p.analises) })),
    }),
  );
}
