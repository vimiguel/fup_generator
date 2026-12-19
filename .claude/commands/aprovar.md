---
description: Registra a aprovação do PMO numa spec em rascunho (portão antes do código)
argument-hint: SPEC-NNN
---
Aprove $ARGUMENTS. Rodar este comando é a decisão do PMO e já vale como o ok para as gravações do passo 6 (pasta e Notion). Seu papel é conferir se a spec está pronta e registrar.

## Passos
1. Abra `specs/$ARGUMENTS-*.md`. Status diferente de `rascunho`: pare e diga o status atual.
2. **Seção 9 (Perguntas em aberto).** Vazia ou "N/A": siga. Com perguntas, avalie cada uma (mostre uma linha por pergunta):
   - ✅ **respondida e clara:** a resposta escolhe uma opção ou dá uma instrução sem ambiguidade (ex.: "pode seguir a recomendação", "sim", "variáveis manuais");
   - ❓ **sem resposta:** não há texto do PMO abaixo da pergunta;
   - ⚠️ **ambígua:** a resposta é condicional ("talvez", "vou ver", "depende"), não decide entre as opções, contradiz outra resposta ou contradiz `docs/`. Diga em 1 linha o que falta decidir.
   Algum ❓ ou ⚠️: pare, liste as pendências e não aprove.
   Alguma resposta cria regra de negócio, entidade/campo ou muda o escopo da feature (ou do item do backlog): pare. Isso nasce no Notion e chega por `/sincronizar` (regras 6 e 7 do `CLAUDE.md`).
3. **Incorpore as respostas** (só se todas forem ✅): aplique cada decisão na seção da spec que ela afeta (escopo, fluxo, critérios). Depois mova cada pergunta para `_Registro:_` no formato abaixo e deixe a seção 9 como `N/A`:
   ```
   - <pergunta>
   Resposta: <texto do PMO, sem alterar>
   Resolvido: <onde foi aplicado, ex.: seção 2>
   ```
4. **Checklist de prontidão** (mostre ✅/❌ por item, em até 8 linhas):
   - seção 9 resolvida (passos 2 e 3);
   - spec tem **Origem:** (`FTE-NNN` ou `FUP-BKL-N`; em spec antiga, **Feature:** vale como Origem), ou é de infraestrutura com ok do PMO registrado;
   - seção 2 tem "Inclui" e "Não inclui" preenchidos;
   - todo critério de aceite da seção 6 é testável ("Dado... quando... então");
   - RN e entidades citadas existem em `docs/`;
   - cabe em ~1 página.
   **Pendências no Notion:** se a seção 3 tiver RN marcada como proposta ou a seção 5 pedir campo/entidade que não está em `docs/entidades.md`, é ❌: diga o que registrar no Notion e sincronizar (`/sincronizar`).
5. Algum ❌: pare e liste o que falta. Não aprove parcialmente. (As respostas já incorporadas no passo 3 ficam na spec; o status continua `rascunho`.)
6. Tudo ✅: grave, sem pedir novo ok:
   - arquivo: status `aprovada`;
   - `specs/README.md`: status no índice;
   - Notion: Status da linha no banco Specs = `aprovada` (IDs em `.claude/notion.md`). Nada mais no Notion.
   Falhou a gravação no Notion: diga isso claramente e o que eu preciso mudar à mão.
7. Termine com, em até 5 linhas: o que foi gravado (pasta e Notion), respostas incorporadas e onde, commit sugerido `SPEC-NNN: aprovada` e o lembrete: `/implementar $ARGUMENTS`.

Não escreva código.
