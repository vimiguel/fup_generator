# Roadmap

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> Ordenado pelo número da sprint (propriedade Ordem vazia no Notion).

| Sprint | Fase | Período | Objetivo | Features | Specs | Status |
|---|---|---|---|---|---|---|
| 00 - Criar entidades, relacionamentos e estrutura da aplicação | MVP | 07/12–08/12/2026 | Entregar a base do projeto para que as funcionalidades sejam implementadas: fluxo de desenvolvimento (GitHub → Vercel), banco de dados configurado com as primeiras entidades e a validação técnica do Canva, que é o maior risco do MVP. | — (sprint de infraestrutura) | SPEC-001, SPEC-002, SPEC-003, SPEC-004, SPEC-005 | Completed |
| 01 - Cadastro de projeto | MVP | 10/12–11/12/2026 | Permitir que o analista cadastre, consulte, edite e exclua seus projetos numa tela simples, informando os links do Notion do projeto; a aplicação extrai e guarda apenas os IDs, prontos para a leitura do Notion na Sprint 03. | FTE-001 | SPEC-006, SPEC-007, SPEC-008, SPEC-009 | Completed |
| 02 - Primeiro layout e design do projeto | MVP | 09/12–10/12/2026 | Construir a identidade visual, os padrões de design e os mocks das jornadas principais: definir o padrão visual da aplicação (cores, tipografia, componentes e estrutura de telas) e deixar prontas, com dados de exemplo, as jornadas de cadastro de projeto e de ciclo de FUP, para que as próximas sprints só conectem dados reais, sem retrabalho de design. | FTE-002, FTE-003 | SPEC-010, SPEC-011 | Planned |
| 03 - Conectar ao Notion e transformar informação tática em analise estratégica | MVP | 10/12–11/12/2026 | — | — | — | Planned |
| 04 - Gerar layout no Canva | MVP | 11/12/2026 | Com um clique, a Análise aprovada de um projeto vira o report FUP no Canva, no layout oficial e com a tabela colorida, e o analista recebe o link do design pronto. | — | — | Planned |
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

## Sprint 01 — escopo
1. **FTE-001-Cadastrar projeto:** cadastro completo de projeto (criar, listar, editar, excluir) com nome, descrição, analista responsável e os links do Notion (página do projeto, banco de Stakeholders e banco de Roadmap). Ao salvar, a aplicação extrai o ID de cada link, valida e guarda só os IDs.

**Fora da sprint:** acessar o Notion (conferir página, ler conteúdo, token de API) e IDs das tabelas semanais (Sprint 03, pendência da D4); layout e identidade visual (Sprint 02); regra definitiva para excluir projeto com análises.

**Ganhos esperados:** projeto cadastrado e disponível para ser selecionado ao gerar uma FUP; IDs do Notion extraídos dos links sem trabalho manual e editáveis na virada do quarter (D4); erros de cadastro (link inválido, projeto duplicado) apontados na hora, com mensagem clara.

**Critérios de pronto:**
- [ ] Analista cria, lista, edita e exclui um projeto pela tela, em produção.
- [ ] Os três IDs são extraídos dos links e salvos; o link em si não é guardado.
- [ ] Link inválido e página do Notion já cadastrada são recusados com mensagem que diz o campo e o motivo.
- [ ] Specs da FTE-001 implementadas, com `testar` passando no GitHub Actions.

**Dependências:** Sprint 00 concluída (entidade Projeto – D7, senha única – D8); RN04 a RN08 aprovadas.

**Riscos:** informações relevantes da página sem ID próprio nem tabela (estratégia de leitura na Sprint 03, D4; o ID da página dá acesso a todo o conteúdo); formatos de link do Notion variam (`?v=`, nome antes do ID, notion.so ou app.notion.com: extrair o ID de 32 caracteres e testar com exemplos reais); excluir projeto apaga suas análises (confirmação antes; revisar a regra com análises reais).

## Sprint 02 — escopo
1. **FTE-002-Padrão visual da aplicação:** cores, tipografia, componentes (botões, selos de status, campos, cartões, listas), menu lateral e estrutura de telas. O cadastro de projeto já entregue na Sprint 01 passa a usar o novo padrão.
2. **FTE-003-Jornada do ciclo de FUP:** telas de Ciclos de FUP, Novo ciclo (selecionar projetos), Revisar análises (projetos à esquerda, painel grande com "O que mudou" e o conteúdo da próxima FUP, Aprovar ou Refazer) e Ciclo fechado, com dados de exemplo.

Specs previstas (nascem via `/spec`): padrão visual e estrutura de telas; cadastro de projeto no novo padrão; telas do ciclo de FUP. Mock de referência: https://claude.ai/artifact/3AgJj1sfWVpx4W9WWcG387

**Fora da sprint:** ler o Notion e gerar a análise com IA (Sprint 03; aqui as análises são dados de exemplo); gerar o report no Canva (Sprint 04; "Abrir no Canva" é só visual); comparar com a análise anterior (Sprint 05); logo do app (por enquanto só o nome "FUP generator").

**Ganhos esperados:** padrão visual único, documentado em componentes, que as próximas specs só reutilizam; jornada principal (revisar e aprovar análises do ciclo) validada visualmente antes de ligar Notion e IA; cadastro de projeto apresentável, no mesmo padrão do resto.

**Critérios de pronto:**
- [ ] Componentes do padrão visual criados e usados em todas as telas.
- [ ] Cadastro de projeto (listar, criar, editar, excluir) no novo padrão, em produção, sem mudar o comportamento.
- [ ] Jornada do ciclo navegável em produção com dados de exemplo: selecionar projetos → revisar análises → aprovar ou refazer → fechar ciclo.
- [ ] "Fechar ciclo" só fica ativo com todas as análises aprovadas (regra de Entidades).
- [ ] Specs da FTE-002 e FTE-003 implementadas, com `testar` passando no GitHub Actions.

**Dependências:** Sprint 01 concluída; fluxos do Miro "Selecionar os projetos" (https://miro.com/app/board/uXjVEQrIoJA=/?moveToWidget=3458764693061397789) e "Gerar FUP" (https://miro.com/app/board/uXjVEQrIoJA=/?moveToWidget=3458764693060552673); referências visuais do PMO: Docusign, Nekt, Pipefy (base clara, índigo como cor de ação, selos de status precisos); decisões em aberto nas features (ferramenta de estilo, telas com dados de exemplo em produção, estado "Gerando…").

**Riscos:** biblioteca de estilo nova exige ADR (começar com estilos próprios); telas com dados de exemplo podem confundir em produção (aviso visível de "exemplo" até a Sprint 03); conteúdo real da análise pode não caber no painel (painel segue as seções do `conteudo` da Análise, D7, e do template FUP); período da sprint (09–10/12) está antes da Sprint 01 (PMO ajustar as datas).

## Sprint 04 — escopo
1. **Gerar o report no Canva a partir da Análise (sai de prova para produção):** base pronta na SPEC-005 (módulo `lib/canva`, modelo com 44 campos e 7 selos de cor). Inclui botão "Gerar no Canva" na Análise aprovada → rota no servidor → `gerarReport()` → link do design salvo e mostrado; login do Canva uma vez pelo app (OAuth) com token guardado de forma segura; selos enviados uma vez e reaproveitados; limite de caracteres por campo antes do envio; linha do tempo dos épicos. As features nascem no Notion a partir deste escopo.

**Fora da sprint:** exportar PDF, cor do Prazo vencido, editar o report pelo app.

**Ganhos esperados:** report executivo no layout oficial em segundos, sem montar à mão no Canva; mesmo padrão visual para todos os projetos, inclusive as cores de prioridade e status.

**Dependências:** Sprint 03 (Análise aprovada no formato `ConteudoAnalise`, respeitando os limites de caracteres); SPEC-005 mergeada (resultado em `scripts/prova-canva/RESULTADO.md`); app no Canva Developers e modelo "FUP template" na conta Canva Pro do PMO; variáveis `CANVA_CLIENT_ID`, `CANVA_CLIENT_SECRET`, `CANVA_MODELO_DESIGN_ID` na Vercel.

**Decisões antes da sprint (RN ou ADR):** onde guardar o token do Canva e se é uma conta só ou uma por analista (ADR); o que fazer com mais de 5 entregas (RN); linha do tempo dos épicos: barras prontas, imagem gerada (biblioteca nova, ADR) ou fixa no MVP (ADR); limites de caracteres por campo confirmados com textos reais, hoje ~20 no nome do projeto e ~32 na entrega (RN).

**Riscos:** texto maior que a caixa quebra o layout (limite no prompt e checagem antes do envio); token do Canva expira ou é trocado (guardar sempre o novo, pedir login de novo se falhar); modelo alterado à mão perde um campo (`validarCampos()` barra antes de gerar); conta pessoal do PMO (rever com usuários reais, D11); limite de 60 chamadas/min (um report por vez).
