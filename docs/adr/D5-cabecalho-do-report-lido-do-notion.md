# D5: Cabeçalho do report lido do Notion

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
O cabeçalho do report tem KRs, Foco, Prioridades e Stakeholders. Esses dados estão no Notion, mudam pouco, e só os stakeholders estão em tabela.

## Decisão
A aplicação lê o cabeçalho do Notion a cada análise, sem LLM e sem duplicar no cadastro.

- KRs, Foco e Prioridades: lidos pela seção da página com esse título (seção Direcionadores).
- Stakeholders: lidos do banco de Stakeholders cadastrado no projeto.
- "Atualizado em/por": data da aprovação e analista responsável.

## Consequências
- O Notion continua sendo a fonte única; nada para manter em dois lugares.
- Se o título da seção mudar, o campo vem vazio e o usuário é avisado (RN01).

_Alternativa descartada:_ cadastrar KRs, Foco e Prioridades no projeto (duplica informação).
