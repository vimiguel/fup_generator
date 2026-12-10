# Regras de negócio

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

- **RN01:** _(D3)_ O LLM não cria dado que não esteja na fonte; campo sem informação fica vazio e é sinalizado ao usuário.
- **RN02:** _(D3)_ Status, prazos, prioridades e stakeholders são copiados da fonte sem passar pelo LLM.
- **RN03:** _(D6)_ O período de uma análise começa na data da última análise aprovada do projeto e termina na data da geração. Sem análise anterior, cobre a semana corrente.
- **RN04:** _(FTE-001, D3, D4)_ O Projeto guarda apenas os IDs do Notion (página, banco de Stakeholders, banco de Roadmap), extraídos dos links pela aplicação, sem LLM. O link informado não é guardado.
- **RN05:** _(FTE-001)_ Nome, descrição, analista responsável e os três links são obrigatórios para salvar um Projeto.
- **RN06:** _(FTE-001)_ Não pode haver dois Projetos com a mesma página do Notion (`notion_page_id`). O nome do Projeto pode se repetir.
- **RN07:** _(FTE-001)_ Link do qual não se extrai um ID do Notion é recusado; a mensagem indica o campo e o motivo. Nada é salvo enquanto houver erro.
- **RN08:** _(FTE-001)_ Excluir um Projeto exclui também as suas Análises, após confirmação do usuário. Regra provisória do MVP, a revisar quando houver análises reais.
- **RN09:** _(FTE-001, SPEC-009)_ Não é possível editar um Projeto enquanto houver um Ciclo de FUP aberto. Passa a valer na sprint que criar o Ciclo de FUP; não é implementada na Sprint 01.
- **RN10:** _(FTE-001, SPEC-007)_ Os links da página, de Stakeholders e de Roadmap de um Projeto devem ser diferentes entre si. O nome do Projeto tem até 120 caracteres e a descrição até 1.000.
- **RN11:** _(FTE-003)_ A aprovação de uma Análise pode ser desfeita enquanto o Ciclo de FUP estiver aberto: a Análise volta para rascunho ("Para revisar") e a data de aprovação é apagada. Ciclo de FUP finalizado não é reaberto, e suas Análises não podem ter a aprovação desfeita.
- **RN12:** _(FTE-003)_ Um Projeto pode participar de mais de um Ciclo de FUP aberto ao mesmo tempo; cada Ciclo tem a sua própria Análise do Projeto.
