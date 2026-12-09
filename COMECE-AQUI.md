# Template SDD: como começar um projeto novo

> Guia para o PMO. O Claude não precisa ler este arquivo (por isso as regras ficam no `CLAUDE.md`).
> Versão do template: ver `CHANGELOG-TEMPLATE.md`.

## O modelo em uma linha
**O Notion decide, a pasta executa.** Você pensa, discute e aprova no Notion. O Claude copia o aprovado para a pasta e só programa o que estiver numa spec aprovada.

```
Visão → Roadmap (sprints) → Feature "Pronta para Spec" → /spec → /aprovar → /implementar → /fechar-sprint
```

## Passo a passo (primeiro dia)

| # | Onde | O que fazer | Pronto quando |
|---|---|---|---|
| 1 | Notion | Duplicar o "Spect Driven template", renomear com o nome do projeto | Página nova com link próprio |
| 2 | Notion | Preencher a **Visão** (no mínimo: Objetivo, Problema, Público-alvo, Objetivos do MVP) | Sem texto cinza nessas seções |
| 3 | Notion | Criar as sprints no **Roadmap**. A primeira é sempre a **Sprint 0: Estrutura** | Cada sprint com Ordem e Objetivo |
| 4 | Computador | Copiar esta pasta e renomear com o nome do projeto | Pasta nova |
| 5 | GitHub + Notion | Criar um **repositório** novo (privado, vazio, sem README) e colar o link na linha "Repositório GitHub" do banco Documentos importantes | Link preenchido no Notion |
| 6 | Claude | Criar o projeto no Claude e conectar a pasta | Claude enxerga o `CLAUDE.md` |
| 7 | Claude | `/iniciar <link da página do Notion>`. Ele lê o link do repositório e conecta a pasta (com seu ok) | `.claude/notion.md` preenchido e primeiro push na `main` |
| 8 | Claude | `/sincronizar` | `docs/vision.md` e `docs/roadmap.md` preenchidos |

Atenção no passo 5: um projeto = um repositório. Você não cria branch nenhuma: a `main` nasce no `/iniciar` e cada spec ganha sua branch (`spec-NNN`) no `/implementar`. Uma branch dentro de um repositório de outro projeto mistura históricos, permissões e deploys.

## Sprint 0: Estrutura (antes da primeira feature)
- [ ] ADR de stack aprovada no Notion (framework, banco, hospedagem e por quê). Padrão sugerido, já testado: Next.js + Postgres + Prisma + Vercel.
- [ ] `/sincronizar` e preencher no `CLAUDE.md` as seções **Stack** e **Comandos técnicos** (`testar`, `testar:completo`).
- [ ] Spec de infraestrutura (sem feature, com seu ok) para montar o esqueleto da aplicação e o "olá mundo" conectado ao banco.
- [ ] Teste automático no GitHub (Actions) rodando `testar` a cada push.
- [ ] Trava contra push direto na `main`: `sh scripts/instalar-trava-main.sh`.
- [ ] Regras de negócio e Entidades da primeira feature escritas e aprovadas no Notion.

## Rotina de cada sprint
1. **Refinar** features no Notion até "Pronta para Spec" (seção 9 sem dúvida que afete escopo).
2. `/sincronizar` → `/spec FTE-NNN` → você responde a seção 9 de cada spec.
3. `/aprovar SPEC-NNN` → `/implementar SPEC-NNN` → PR → merge.
4. `/fechar-sprint N` → `/sincronizar Roadmap`.

## Os 6 comandos
| Comando | Faz | Escreve no Notion? |
|---|---|---|
| `/iniciar` | Liga a pasta ao Notion (uma vez) | Não |
| `/sincronizar` | Copia o aprovado do Notion para `docs/` e `prompts/` | Não |
| `/spec` | Feature → specs em rascunho | Cria linhas no banco Specs |
| `/aprovar` | Confere se a spec está pronta e registra sua aprovação | Status da spec |
| `/implementar` | Spec aprovada → código testado | Status da spec e da feature |
| `/fechar-sprint` | Fecha a sprint e propõe status finais | Status de specs e features |

Todo comando que grava no Notion, faz commit ou mexe em banco mostra antes e espera seu ok.

## Regras de governança
1. Sem spec aprovada, sem código.
2. Sem feature "Pronta para Spec", sem spec (exceção: infraestrutura, com seu ok).
3. Só você aprova spec. O `/aprovar` confere; não decide.
4. Feature "Implementada" só com todas as specs fechadas (ao menos uma implementada).
5. Regra de negócio e entidade nascem no Notion, nunca na spec ou no código.
6. `docs/` e `prompts/` nunca são editados à mão.
7. Biblioteca ou serviço novo só com ADR aprovada.
8. Nada vai para a `main` sem PR.

## Onde fica cada coisa
| Item | Mora em | Por quê |
|---|---|---|
| Visão, RN, Entidades, Glossário, ADR, Roadmap | Notion → copiado para `docs/` | Discussão e comentários no Notion; o Claude lê arquivos (menos tokens) |
| Features | Só no Notion | Racional de negócio; o Claude lê só o card da vez |
| Specs | Pasta `specs/` (+ status no banco Specs) | Contrato técnico versionado junto do código |
| IDs do Notion | `.claude/notion.md` | Um lugar só; trocar de projeto não exige editar comandos |
| Regras para o Claude | `CLAUDE.md` + `.claude/rules/` | Carregadas automaticamente; as de `rules/` só quando mexe naqueles arquivos |

## Quando evoluir o template
Comandos e regras vão mudar ao longo do projeto. Para não perder o aprendizado:
- Mudança que vale **só para aquele projeto** (ex.: regra de um domínio): fica no projeto.
- Mudança que vale **para todo projeto** (ex.: novo passo no `/spec`): traga para esta pasta e registre no `CHANGELOG-TEMPLATE.md`.
- O `/fechar-sprint` sugere até 3 aprendizados por sprint. Revise-os aqui a cada fechamento.
