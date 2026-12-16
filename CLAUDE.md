# Gerador de report executivo

Gera reports executivos a partir da documentação de cada projeto no Notion, transformando informação tática em linguagem executiva.
Para analistas e gerentes de projeto que hoje montam esses reports manualmente.

Quem opera é PMO, não desenvolvedor: explique decisões em linguagem de negócio, curto.

## Governança (inegociável)
1. **Spec Driven Development:** nada é implementado sem spec com status `aprovada` em `specs/`.
2. **Cadeia:** Visão → Roadmap (sprint) → Feature (Notion) → Spec (pasta) → Código.
3. Spec nova só nasce de feature com status "Pronta para Spec", via `/spec FTE-NNN`.
   Exceção: spec de infraestrutura (ex.: setup, deploy) pode nascer sem feature, com ok explícito do PMO.
4. Só o PMO aprova spec, via `/aprovar SPEC-NNN`. Nunca mude status para `aprovada` por conta própria.
5. Implemente só o que está em "Escopo > Inclui". Ideia fora disso: liste como sugestão, não implemente.
6. Conflito ou lacuna entre spec e `docs/`: pare e pergunte. Nunca invente regra de negócio.
7. Mudou o escopo no meio do caminho? A mudança volta para a feature no Notion antes de seguir.
8. Sempre a solução mais simples. Biblioteca ou serviço novo só com decisão (ADR) aprovada.
9. Toda ação que grava no Notion, faz commit/push ou muda banco: mostre o que vai fazer e aguarde ok.
   Exceção: rodar `/aprovar SPEC-NNN` já é o ok do PMO para gravar a aprovação (status da spec na pasta e no banco Specs do Notion).

## Fonte da verdade: o Notion decide, a pasta executa
- Visão, Roadmap, Regras (RN), Entidades, Glossário, Artefatos, Prompts e Decisões (ADR) são discutidos e aprovados no Notion.
- `/sincronizar` copia para `docs/` e `prompts/` só o que está aprovado. Sentido único: Notion → pasta.
- Nunca edite `docs/` ou `prompts/` à mão. Specs vivem só na pasta.
- IDs do Notion ficam em `.claude/notion.md`. Não pesquise o Notion: use esses IDs.
- Fora dos comandos, não leia o Notion. Leia apenas os arquivos que a spec cita (economia de tokens).
- Escrita no Notion (só dentro de `/spec`, `/aprovar`, `/implementar`, `/fechar-sprint`, sempre após ok; no `/aprovar`, o próprio comando é o ok):
  criar/atualizar linhas do banco Specs e mudar o Status de uma Feature. Nada mais.

## Ciclo de vida
- Feature: `FTE-NNN-Nome` (3 dígitos, sequencial, nunca muda nem é reaproveitado). Vive só no Notion.
  Status: Em refinamento → Em revisão → Pronta para Spec → Implementada | descartada da sprint.
- Spec: `SPEC-NNN-slug` (numeração global). Status: `rascunho` → `aprovada` → `implementada` | `descartada` (motivo na spec).
- Feature "Implementada" só quando todas as suas specs estão `implementada` ou `descartada`, com ao menos uma `implementada`.
- Sprint lista suas features na propriedade "Features" do Roadmap (`FTE-001, FTE-002`, em ordem de prioridade).

## Comandos
| Comando | Quando |
|---|---|
| `/iniciar <link do Notion>` | Uma vez, no início do projeto |
| `/sincronizar [página]` | Antes de `/spec` e `/implementar`, e sempre que algo for aprovado no Notion |
| `/spec FTE-NNN` | Feature "Pronta para Spec" → specs em `rascunho` |
| `/aprovar SPEC-NNN` | PMO respondeu a seção 9 e aceita a spec |
| `/implementar SPEC-NNN` | Spec `aprovada` → código |
| `/fechar-sprint N` | Fim da sprint |

## Mapa da pasta
- `docs/vision.md`, `docs/roadmap.md`, `docs/regras-de-negocio.md` (RN01...), `docs/entidades.md`, `docs/glossary.md`
- `docs/adr/` (D1...), `docs/artefatos/`, `prompts/` (prompts e base de conhecimento de IA, se houver)
- `specs/` (specs + índice em `specs/README.md`), `specs/templates/spec-template.md`

## Stack
<!-- Preencher na Sprint 0, a partir da ADR de stack aprovada no Notion. Ex.: -->
- Next.js 16 (TypeScript, App Router) · Postgres no Neon · Prisma · Vercel · GitHub Actions · SDK da Anthropic (D1).
- Node 22 LTS (`.nvmrc` e `engines`). Testes unitários com Vitest.
- Proibido: recurso exclusivo de uma hospedagem. Configuração só por variáveis de ambiente.

## Comandos técnicos
<!-- Preencher na Sprint 0. Os comandos /implementar e /aprovar usam estes nomes. -->
- `testar`: verificação rápida (lint + tipos + checagens sem banco). Roda a cada spec.
- `testar:completo`: inclui checagens com banco. Roda quando a spec mexe em dados.
- `npm run testar`: lint (ESLint) + tipos (`tsc`) + testes unitários (Vitest). Sem banco e sem internet. Roda no GitHub Actions a cada push e PR.
- `npm run testar:completo`: `testar` + checagens com banco (`*.banco.test.ts`) contra a branch `development` do Neon (lê `.env.local`).
- `npm run db:migrar -- --name <nome>`: cria e aplica migração na branch `development` (Prisma). Confira se o SQL gerado não apaga o índice `analise_uma_aprovada_por_projeto_ciclo` (SQL manual, o Prisma não o conhece).
- `npm run db:aplicar`: aplica migrações pendentes no banco de `DATABASE_URL_UNPOOLED`. Produção: roda no `build` da Vercel.
- `npm run dev` (localhost:3000) · `npm run build` · `npm run lint` · `npm run tipos` · `npm test`.

## Variáveis de ambiente
- Ficam em `.env.local` (fora do git). Modelo em `.env.example`, sem valores.
- Nunca leia, imprima ou commite valores de `.env*`.

## Git e ambientes
- Uma branch por spec (`spec-NNN`) → PR → `main`. Nunca push direto na `main` (trava: `scripts/instalar-trava-main.sh`; não use `--no-verify`).
- Ambiente de homologação: decidir por ADR quando houver usuários reais.
- Commits: `SPEC-NNN: descrição` · `SYNC: descrição` · `SPRINT-N: fechamento` · `SETUP: descrição`.

## Convenções
- Nomes de domínio no idioma e grafia de `docs/entidades.md`. Glossário manda no vocabulário.
- Código que implementa uma regra leva comentário curto citando a RN.
- Critério de aceite `[auto]` vira checagem automática incluída em `testar` ou `testar:completo`.

## Princípios do projeto
<!-- Vêm da Visão (seção Princípios). Ex.: tokens de IA só sob demanda; dados pessoais nunca vão para a IA. -->
-
