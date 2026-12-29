# Specs

Nenhuma funcionalidade é implementada sem uma spec **aprovada** (Spec Driven Development).

## Ciclo de vida
0. **Origem:** feature do Notion (banco Features, `FTE-NNN-Nome`) refinada até "Pronta para Spec", ou item do Backlog Tático (`FUP-BKL-N`) marcado "Priorizado" pelo PMO.
1. **Escrever:** `/spec FTE-NNN` (ou `/spec FUP-BKL-N`) quebra a feature ou o item em `SPEC-NNN-slug.md` (`rascunho`) e cria as linhas no banco Specs.
2. **Aprovar:** o PMO responde a seção 9 e roda `/aprovar SPEC-NNN` (`aprovada`).
3. **Implementar:** `/implementar SPEC-NNN` (`implementada`). Última spec da feature → feature "Implementada".
4. **Fechar a sprint:** `/fechar-sprint N`. Spec não feita vira `descartada` (motivo na spec).

## Regras
- Uma spec cabe em ~1 página. Se não couber, divida.
- Toda spec cita as RN e D que usa. Regra nova nasce na seção 3 como proposta e vai para o Notion antes da aprovação.
- Critérios de aceite são testáveis; os marcados com `[auto]` viram checagem automática.

## Índice
| Spec | Título | Origem | Sprint | Status |
|---|---|---|---|---|
| SPEC-001 | Repositório, projeto Next.js e CI | N/A (infra) | 00 | implementada |
| SPEC-002 | Deploy na Vercel (produção + preview por PR) | N/A (infra) | 00 | implementada |
| SPEC-003 | Banco de dados (Neon + Prisma) com entidades do MVP | N/A (infra) | 00 | implementada |
| SPEC-004 | Proteção por senha única | N/A (infra) | 00 | implementada |
| SPEC-005 | Prova de conceito do Canva | N/A (infra) | 00 | implementada |
| SPEC-006 | Extrair ID do Notion a partir do link | FTE-001 | 01 | implementada |
| SPEC-007 | Cadastrar e listar projetos | FTE-001 | 01 | implementada |
| SPEC-008 | Editar projeto | FTE-001 | 01 | implementada |
| SPEC-009 | Excluir projeto | FTE-001 | 01 | implementada |
| SPEC-010 | Padrão visual e estrutura de telas | FTE-002 | 02 | implementada |
| SPEC-011 | Cadastro de projeto no novo padrão | FTE-002 | 02 | implementada |
| SPEC-012 | Telas do ciclo de FUP | FTE-003 | 02 | implementada |
| SPEC-013 | Trimestres do projeto | FTE-004 | 03 | implementada |
| SPEC-014 | Conferência do Notion ao salvar o trimestre | FTE-004 | 03 | implementada |
| SPEC-015 | Criar ciclo com os projetos selecionados | FTE-005 | 03 | implementada |
| SPEC-016 | Ciclos e jornada com dados reais | FTE-005 | 03 | implementada |
| SPEC-017 | Bloquear edição de projeto com ciclo aberto | FTE-005 | 03 | implementada |
| SPEC-018 | Ler o Notion do trimestre e montar o pacote do período | FTE-006 | 03 | implementada |
| SPEC-019 | Ler o Notion no ciclo, guardar o pacote e avisar o que veio vazio | FTE-006 | 03 | implementada |
| SPEC-020 | Dados estruturados da análise, sem LLM | FTE-007 | 03 | implementada |
| SPEC-021 | Agentes de sinais e redator | FTE-007 | 03 | implementada |
| SPEC-022 | Agente revisor e conferência final | FTE-007 | 03 | implementada |
| SPEC-023 | Gerar a análise no ciclo | FTE-007 | 03 | implementada |
| SPEC-024 | Ver a análise no formato do report | FTE-008 | 03 | implementada |
| SPEC-025 | Ver a revisão do agente | FTE-008 | 03 | implementada |
| SPEC-026 | Aprovar e desfazer a aprovação | FTE-008 | 03 | implementada |
| SPEC-027 | Prova do report do ciclo (documento único e linha do tempo) | N/A (infra) | 04 | implementada |
| SPEC-028 | Conectar o Canva pelo app | FTE-009 | 04 | implementada |
| SPEC-029 | Selos de cor para todos os valores | FTE-009 | 04 | implementada |
| SPEC-030 | Modelo FUP v2 no Canva | FTE-010 | 04 | implementada |
| SPEC-031 | Página do projeto com todas as entregas | FTE-010 | 04 | implementada |
| SPEC-032 | Linha do tempo em cascata | FTE-010 | 04 | implementada |
| SPEC-033 | Redator respeita os limites do Canva (links pelo nome e nomes de entrega longos) | FTE-011 | 04 | implementada |
| SPEC-034 | Gerar o report do ciclo | FTE-012 | 04 | implementada |
| SPEC-035 | Report no ciclo de vida | FTE-012 | 04 | implementada |
| SPEC-036 | Julgar pela data de referência do ciclo | FTE-013 | 05 | implementada |
| SPEC-037 | Achar a FUP anterior e calcular o que mudou | FTE-013 | 05 | implementada |
| SPEC-038 | Agente comparador | FTE-013 | 05 | implementada |
| SPEC-039 | Bloco "O que mudou" na revisão da análise | FTE-014 | 05 | implementada |
| SPEC-040 | Indicador de atenção na tela do ciclo | FTE-014 | 05 | implementada |
| SPEC-041 | Login por e-mail | FTE-015 | 06 | implementada |
| SPEC-042 | Página de acessos | FTE-015 | 06 | implementada |
| SPEC-043 | Acesso ao report de ciclo fechado | FTE-016 | — | implementada |
| SPEC-044 | Entregas já comunicadas saem da FUP | FTE-017 | — | implementada |
| SPEC-045 | Alerta de entrega reaberta | FTE-017 | — | implementada |
