# Mapa do Notion

> Fonte única dos IDs do Notion deste projeto. Os comandos leem este arquivo; nenhum comando pesquisa o Notion.
> Preenchido pelo `/iniciar`. Se uma página ou banco for recriado no Notion, atualize só aqui.

**Página raiz do projeto:** 42cb4fdf253e804ab7dddf104262c4c1
**Repositório GitHub:** https://github.com/vimiguel/fup_generator.git (vem da linha "Repositório GitHub" do banco Documentos importantes)
**Preenchido em:** 2026-12-09 · Backlog Tático incluído em 2026-12-19 (prefixo do ID: `FUP-BKL`)

## Bancos (use o `collection://`)
| Banco | ID | Usado por |
|---|---|---|
| Roadmap | collection://83eb4fdf-253e-8376-a87d-07624a16cbf1 | `/sincronizar`, `/spec`, `/fechar-sprint` |
| Features | collection://abeb4fdf-253e-8318-92d6-07cf2c4630a9 | `/spec`, `/implementar`, `/fechar-sprint` |
| Specs | collection://d9eb4fdf-253e-82d8-b96e-0731c37ac15c | `/spec`, `/aprovar`, `/implementar`, `/fechar-sprint` |
| Backlog Tático | collection://43bb4fdf-253e-81d2-ace4-000b7c6bcf50 | `/backlog`, `/spec`, `/implementar`, `/fechar-sprint` |
| Decisões (ADR) | collection://5f4b4fdf-253e-8391-8e56-07dda35d9a76 | `/sincronizar` |
| Tarefas do projeto | collection://c8fb4fdf-253e-833a-8158-872a144f6e07 | nenhum (só para o PMO) |
| Documentos importantes | collection://1edb4fdf-253e-8235-a87d-87326119745f | nenhum (só para o PMO) |

## Páginas sincronizadas (Notion → pasta)
| Notion | ID | Pasta |
|---|---|---|
| Visão | 5dbb4fdf253e8312af0d0192f5393eb2 | `docs/vision.md` |
| Regras de negócio | 166b4fdf253e8235a814016a6c842000 | `docs/regras-de-negocio.md` |
| Entidades e relacionamentos | 648b4fdf253e82f3b1cb013cc8a50fc5 | `docs/entidades.md` |
| Glossário | ad9b4fdf253e826e969481014c990805 | `docs/glossary.md` |
| Artefatos (subpáginas) | 5f6b4fdf253e82b9acf3017288651bbf | `docs/artefatos/<nome>.md` |
| Prompts e KB (subpáginas) | 609b4fdf253e83fcbb3681f294063423 | `prompts/<nome>.md` |
| Roadmap (banco) | ver acima | `docs/roadmap.md` |
| Decisões (banco) | ver acima | `docs/adr/Dn-slug.md` + `docs/adr/README.md` |

## Não sincronizadas
Designs, Feedbacks para melhorias (substituído pelo Backlog Tático em 19/12/2026), Tarefas do projeto, Documentos importantes, Features, Specs e Backlog Tático (bancos).

## Propriedades usadas pelos comandos
- **Roadmap:** Sprint (título, começa com "Sprint N "), Status (Backlog · Planned · In progress · Completed · On Hold · Cancelled), Fase, Ordem, Período, Features (texto `FTE-001, FTE-002`), Specs (texto `SPEC-001, ...`).
- **Features:** Feature (título `FTE-NNN-Nome`), Status (Em refinamento · Em revisão · Pronta para Spec · Implementada · descartada da sprint), Link miro, Specs (relação), Backlog (relação).
- **Specs:** Spec (título `SPEC-NNN-slug`), Status (rascunho · aprovada · implementada · descartada), Feature (relação), Backlog (relação).
- **Backlog Tático:** Name (título), ID (FUP-BKL-N, automático), Tipo (Bug · Melhoria · Deb.Tec), Prioridade (Crítica · Alta · Média · Baixa), Status (Novo · Priorizado · Em andamento · Resolvido · Descartado), Origem (texto), Sprint (texto, opcional), Feature (relação, opcional), Specs (relação). Modelo do botão "Novo": seções 1 a 5. Visão "Abertos".
- **Decisões (ADR):** Decisão (título), Código (D1...), Status (Proposta · Aprovada · Substituída), Substitui, Data.
