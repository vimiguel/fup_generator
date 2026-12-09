---
description: Implementa uma spec aprovada
argument-hint: SPEC-NNN
---
Implemente $ARGUMENTS.

1. **Portão:** abra `specs/$ARGUMENTS-*.md`. Pare e diga o que falta se:
   - o status não for `aprovada`;
   - a seção 9 tiver itens;
   - não houver campo **Feature:** (exceto spec de infraestrutura).
2. Git: confira que não está na `main`. Se estiver, proponha criar a branch `spec-NNN` e aguarde ok.
3. Leia apenas os documentos citados em "Referências" e na seção 5. Nada além.
4. Antes de codar, mostre um plano curto (arquivos a criar ou alterar, até 10 linhas) e aguarde meu ok.
5. Implemente somente "Escopo > Inclui". Ideias fora disso: liste como sugestão, não implemente.
6. Modelo de dados: o schema do banco espelha `docs/entidades.md`. Se a spec pedir algo que não está lá, pare: a mudança nasce no Notion e chega por `/sincronizar`.
7. Mudou o schema? Diga em 1 linha quais comandos de migração eu preciso rodar (ver "Comandos técnicos" no `CLAUDE.md`).
8. Verifique com `testar` (mexeu em dados: `testar:completo`) e os critérios `[auto]`. Critério `[auto]` novo vira checagem automática incluída na suíte.
9. Marque os critérios atendidos na spec, mude o status para `implementada` e atualize `specs/README.md`.
10. Notion (após ok, IDs em `.claude/notion.md`): Status da spec no banco Specs = `implementada`. Se todas as specs da feature estiverem `implementada` ou `descartada` (ao menos uma `implementada`), proponha a feature como "Implementada". Nada mais.
11. Termine com: commit sugerido (`SPEC-NNN: ...`), o que eu ainda atualizo no Notion (ex.: Roadmap) e o lembrete de abrir o PR.

Explique em linguagem de negócio o que mudou para quem usa, em até 3 linhas.
