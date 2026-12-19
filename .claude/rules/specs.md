---
paths:
  - "specs/**"
---
# Specs
- Nome do arquivo: `SPEC-NNN-slug.md`, numeração global, igual ao título no banco Specs do Notion.
- Sempre a partir de `specs/templates/spec-template.md`. Não remova seções: sem conteúdo, escreva "N/A".
- Status muda só pelos comandos: `/spec` (rascunho), `/aprovar` (aprovada), `/implementar` (implementada), `/fechar-sprint` (descartada).
- Toda mudança de status atualiza também a linha em `specs/README.md`.
- Spec `implementada` ou `descartada` não é reescrita. Mudança depois disso = spec nova.
- Uma spec cabe em ~1 página. Não coube: divida.
- Campo **Origem:** sempre preenchido (`FTE-NNN` ou `FUP-BKL-N`), exceto infraestrutura. Specs antigas com **Feature:** ficam como estão.
- Seção 10 só recebe o que o PMO aprovou como "resolver agora".
