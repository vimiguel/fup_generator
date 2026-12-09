# Regras de negócio

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

- **RN01:** _(D3)_ O LLM não cria dado que não esteja na fonte; campo sem informação fica vazio e é sinalizado ao usuário.
- **RN02:** _(D3)_ Status, prazos, prioridades e stakeholders são copiados da fonte sem passar pelo LLM.
- **RN03:** _(D6)_ O período de uma análise começa na data da última análise aprovada do projeto e termina na data da geração. Sem análise anterior, cobre a semana corrente.
