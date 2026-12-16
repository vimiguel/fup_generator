// Fechar ciclo (SPEC-016, SPEC-035): regra conferida no servidor (D7, RN11, RN34).
import { finalizarCiclo } from "../db";
import { podeFecharCiclo, statusDoProjeto } from "./ciclo";

export async function fecharCiclo(id: string) {
  return finalizarCiclo(id, (ciclo) =>
    podeFecharCiclo({
      status: ciclo.status,
      canva_link: ciclo.canva_link,
      projetos: ciclo.projetos.map((p) => ({ status: statusDoProjeto(p.analises) })),
    }),
  );
}
