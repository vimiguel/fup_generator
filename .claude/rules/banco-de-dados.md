---
paths:
  - "prisma/**"
  - "db/**"
  - "migrations/**"
---
<!-- Ajuste os caminhos acima à stack escolhida na Sprint 0. -->
# Banco de dados
- O schema espelha `docs/entidades.md`. Nunca altere um sem o outro (a mudança nasce no Notion).
- Nomes de modelos e campos idênticos à documentação.
- Toda restrição (unique, exclusão em cascata) leva comentário citando a RN que garante.
- Migrations sempre pelo comando do projeto, com nome descritivo. Nunca edite uma migration já aplicada.
- Nada de recurso exclusivo do fornecedor do banco.
- Nunca use dados reais de pessoas em seed ou testes.
