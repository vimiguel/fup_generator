// Dados de exemplo das telas do ciclo de FUP (SPEC-012). Nada aqui vem do Notion nem é gravado no banco.
import type { CicloNaTela, ConteudoExemplo } from "./ciclo";

const CONTEUDOS: ConteudoExemplo[] = [
  {
    o_que_mudou: [
      "Entrega principal passou de Em risco para Concluída",
      "Nova demanda incluída no quarter",
      "Data do piloto mudou de 12/12 para 19/12",
    ],
    destaques: ["Primeira entrega do quarter em produção", "Piloto confirmado para 19/12"],
    entregas: [
      { entrega: "Entrega principal", status: "Concluída", prazo: "05/12", mudanca: "Status mudou" },
      { entrega: "Piloto", status: "Em andamento", prazo: "19/12", mudanca: "Data: 12/12 → 19/12" },
      { entrega: "Nova demanda", status: "Planejada", prazo: "15/01", mudanca: "Nova" },
    ],
    proximos_passos: ["Iniciar o piloto em 19/12", "Coletar o retorno dos usuários do piloto"],
    backlog: ["Notificações por e-mail", "Painel de acompanhamento"],
  },
  {
    o_que_mudou: ["Uma entrega atrasou uma semana", "Novo stakeholder no projeto", "Uma entrega saiu do quarter"],
    destaques: ["Primeiro módulo homologado", "Entrega atrasada replanejada para 22/12"],
    entregas: [
      { entrega: "Primeiro módulo", status: "Concluída", prazo: "03/12", mudanca: "" },
      { entrega: "Carga de dados", status: "Atrasada", prazo: "22/12", mudanca: "Data: 15/12 → 22/12" },
      { entrega: "Conciliação", status: "Movida", prazo: "Q1", mudanca: "Saiu do quarter" },
    ],
    proximos_passos: ["Validar a carga com o novo stakeholder", "Treinar o time"],
    backlog: ["Automação da conciliação"],
  },
  {
    o_que_mudou: ["Primeira FUP do projeto", "Roadmap do quarter definido"],
    destaques: ["Protótipo validado com os usuários"],
    entregas: [
      { entrega: "Primeira versão", status: "Em andamento", prazo: "20/12", mudanca: "Nova" },
      { entrega: "Segunda versão", status: "Planejada", prazo: "30/01", mudanca: "Nova" },
    ],
    proximos_passos: ["Fechar o escopo da primeira versão"],
    backlog: ["Integração com outros sistemas"],
  },
];

/** Conteúdo de exemplo para um projeto, sempre o mesmo para o mesmo índice. */
export function conteudoDeExemplo(indice: number): ConteudoExemplo {
  return CONTEUDOS[indice % CONTEUDOS.length];
}

export const CICLOS_DE_EXEMPLO: CicloNaTela[] = [
  {
    id: "exemplo-aberto",
    dataReferencia: "15/12/2026",
    status: "aberto",
    analises: [
      { projetoId: "ex-1", projeto: "Portal do Cliente (exemplo)", analista: "Ana Souza", status: "aprovada", conteudo: CONTEUDOS[0] },
      { projetoId: "ex-2", projeto: "Migração do ERP (exemplo)", analista: "Bruno Lima", status: "rascunho", conteudo: CONTEUDOS[1] },
      { projetoId: "ex-3", projeto: "App de Vendas (exemplo)", analista: "Carla Dias", status: "rascunho", conteudo: CONTEUDOS[2] },
    ],
  },
  {
    id: "exemplo-finalizado",
    dataReferencia: "01/12/2026",
    status: "finalizado",
    analises: [
      { projetoId: "ex-1", projeto: "Portal do Cliente (exemplo)", analista: "Ana Souza", status: "aprovada", conteudo: CONTEUDOS[0] },
      { projetoId: "ex-2", projeto: "Migração do ERP (exemplo)", analista: "Bruno Lima", status: "aprovada", conteudo: CONTEUDOS[1] },
    ],
  },
];
