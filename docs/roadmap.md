# Roadmap

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> Ordenado pelo número da sprint (propriedade Ordem vazia no Notion).

| Sprint | Fase | Período | Objetivo | Features | Specs | Status |
|---|---|---|---|---|---|---|
| 00 - Criar entidades, relacionamentos e estrutura da aplicação | MVP | 07/12–08/12/2026 | Entregar a base do projeto para que as funcionalidades sejam implementadas: fluxo de desenvolvimento (GitHub → Vercel), banco de dados configurado com as primeiras entidades e a validação técnica do Canva, que é o maior risco do MVP. | — (sprint de infraestrutura) | — | In progress |
| 01 - Cadastro de projeto | MVP | 08/12–09/12/2026 | — | — | — | Planned |
| 02 - Primeiro layout e design do projeto | MVP | 09/12–10/12/2026 | — | — | — | Planned |
| 03 - Conectar ao Notion e transformar informação tática em analise estratégica | MVP | 10/12–11/12/2026 | — | — | — | Planned |
| 04 - Gerar layout no Canva | MVP | 11/12/2026 | — | — | — | Planned |
| 05 - Comparar analises | MVP | — | — | — | — | Planned |
| 06 - Gerenciar acesso e definir ambientes | v1 | — | — | — | — | Planned |

## Sprint 00 — escopo
Sprint de infraestrutura: as specs nascem sem feature, com ok explícito do PMO.

1. **Governança e decisões:** aprovar D1–D10; preparar a pasta (`/iniciar`, `/sincronizar`, Stack e Comandos técnicos no CLAUDE.md).
2. **Fluxo de desenvolvimento (D1, D9):** conectar a pasta ao GitHub e instalar a trava da main; Next.js + TypeScript com "olá mundo"; Vercel com produção na main e preview por PR; GitHub Actions rodando `testar`.
3. **Banco de dados (D1, D7):** Neon com produção e branch de desenvolvimento; Prisma com Projeto, Ciclo de FUP e Análise; "olá mundo" lendo do banco em produção.
4. **Proteção mínima (D8):** senha única via variável de ambiente em todas as telas e rotas.
5. **Prova de conceito do Canva (D10):** app no Canva Developers com OAuth; template FUP como brand template; script que gera uma página a partir de JSON fixo e devolve o link; registrar resultado e, se preciso, plano B.

**Fora da sprint:** telas de negócio (Sprint 01); leitura do Notion e LLM (Sprint 03); quarters e acesso por usuário (v1).

**Critérios de pronto:**
- [ ] ADRs D1 a D10 com status Aprovada (ou ajustadas).
- [ ] URL de produção na Vercel exibindo dado lido do Neon, atrás de senha.
- [ ] PR abre preview automático e o GitHub Actions passa.
- [ ] Push direto na main é bloqueado.
- [ ] Prova do Canva gera um link de design a partir de um JSON, com resultado documentado.

**Riscos:** Autofill do Canva indisponível no plano Pro (plano B: PPTX/PDF via Design Import API); tabelas/timeline não suportadas (campos de texto por linha ou imagem); prazo de um dia (prova do Canva pode ir para o início da Sprint 01, antes de qualquer tela); escolha do banco (risco baixo, Postgres padrão).
