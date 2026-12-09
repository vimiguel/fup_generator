---
description: Registra a aprovação do PMO numa spec em rascunho (portão antes do código)
argument-hint: SPEC-NNN
---
Aprove $ARGUMENTS. Rodar este comando é a decisão do PMO; seu papel é conferir se a spec está pronta e registrar.

## Passos
1. Abra `specs/$ARGUMENTS-*.md`. Status diferente de `rascunho`: pare e diga o status atual.
2. **Checklist de prontidão** (mostre ✅/❌ por item, em até 8 linhas):
   - seção 9 (Perguntas em aberto) vazia ou "N/A";
   - spec tem **Feature:** (ou é de infraestrutura com ok do PMO registrado);
   - seção 2 tem "Inclui" e "Não inclui" preenchidos;
   - todo critério de aceite da seção 6 é testável ("Dado... quando... então");
   - RN e entidades citadas existem em `docs/`;
   - cabe em ~1 página.
3. **Pendências no Notion:** se a seção 3 tiver RN marcada como proposta ou a seção 5 pedir campo/entidade que não está em `docs/entidades.md`, pare. Diga o que precisa ser registrado no Notion e sincronizado (`/sincronizar`) antes da aprovação.
4. Algum ❌: pare e liste o que falta. Não aprove parcialmente.
5. Tudo ✅: mostre o que vai mudar e aguarde meu ok:
   - arquivo: status `aprovada`;
   - `specs/README.md`: status no índice;
   - Notion: Status da linha no banco Specs = `aprovada` (IDs em `.claude/notion.md`).
6. Com o ok, grave. Termine com o commit sugerido `SPEC-NNN: aprovada` e o lembrete: `/implementar $ARGUMENTS`.

Não escreva código.
