# Roadmap

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> Ordenado pelo número da sprint (propriedade Ordem vazia no Notion).

| Sprint | Fase | Período | Objetivo | Features | Specs | Status |
|---|---|---|---|---|---|---|
| 00 - Criar entidades, relacionamentos e estrutura da aplicação | MVP | 07/12–08/12/2026 | Entregar a base do projeto para que as funcionalidades sejam implementadas: fluxo de desenvolvimento (GitHub → Vercel), banco de dados configurado com as primeiras entidades e a validação técnica do Canva, que é o maior risco do MVP. | — (sprint de infraestrutura) | SPEC-001, SPEC-002, SPEC-003, SPEC-004, SPEC-005 | Completed |
| 01 - Cadastro de projeto | MVP | 10/12–11/12/2026 | Permitir que o analista cadastre, consulte, edite e exclua seus projetos numa tela simples, informando os links do Notion do projeto; a aplicação extrai e guarda apenas os IDs, prontos para a leitura do Notion na Sprint 03. | FTE-001 | SPEC-006, SPEC-007, SPEC-008, SPEC-009 | Completed |
| 02 - Primeiro layout e design do projeto | MVP | 09/12–10/12/2026 | Construir a identidade visual, os padrões de design e os mocks das jornadas principais: definir o padrão visual da aplicação (cores, tipografia, componentes e estrutura de telas) e deixar prontas, com dados de exemplo, as jornadas de cadastro de projeto e de ciclo de FUP, para que as próximas sprints só conectem dados reais, sem retrabalho de design. | FTE-002, FTE-003 | SPEC-010, SPEC-011, SPEC-012 | Completed |
| 03 - Conectar ao Notion e transformar informação tática em analise estratégica | MVP | 10/12–11/12/2026 | O analista escolhe um projeto num ciclo de FUP; a aplicação lê o Notion daquele trimestre, agentes de IA transformam a informação tática em análise executiva, e o analista vê a análise organizada como ficará no Canva para aprovar ou gerar novamente. | FTE-004, FTE-005, FTE-006, FTE-007, FTE-008 | SPEC-013, SPEC-014, SPEC-015, SPEC-016, SPEC-017, SPEC-018, SPEC-019, SPEC-020, SPEC-021, SPEC-022, SPEC-023, SPEC-024, SPEC-025, SPEC-026 | Completed |
| 04 - Gerar layout no Canva | MVP | 11/12/2026 | Com um clique, as Análises aprovadas de um ciclo viram o report FUP no Canva: um documento único, com uma página por projeto, no layout oficial, com a tabela colorida e a linha do tempo montada pela aplicação. O link fica no ciclo para envio antes da reunião. | FTE-009, FTE-010, FTE-011, FTE-012 | SPEC-027, SPEC-028, SPEC-029, SPEC-030, SPEC-031, SPEC-032, SPEC-033, SPEC-034, SPEC-035 | Completed |
| 05 - Comparar analises | MVP | a partir de 16/12/2026 | Antes de cada FUP, a aplicação compara a análise nova de cada projeto com a última FUP aprovada e um agente consultor mostra ao analista o que avançou, o que piorou e o que pede atenção. O time chega briefado à reunião, e esta sprint fecha o escopo do MVP. | FTE-013, FTE-014 | SPEC-036, SPEC-037, SPEC-038, SPEC-039, SPEC-040 | Planned |
| 06 - Gerenciar acesso e definir ambientes | v1 | — | Liberar a aplicação para quem precisa gerar a FUP: o dono (PMO) cadastra o e-mail, o sistema gera a senha e mostra um texto pronto para enviar, e a pessoa entra pelo link de produção, sem conta na Vercel. Substitui a senha única do MVP (D8) e tira a geração da FUP da dependência de uma pessoa só. | FTE-015 | SPEC-041, SPEC-042 | Planned |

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

## Sprint 03 — escopo
1. **FTE-004-Cadastro de projeto por trimestre:** ano e trimestre com os 4 links (página, Stakeholders, Roadmap, Evoluções); conferência de acesso e de campos ao salvar.
2. **FTE-005-Ciclo de FUP com dados reais:** criar ciclo, selecionar projetos e mostrar só os selecionados, gravando no banco.
3. **FTE-006-Leitura do Notion e pacote do período:** leitura sem LLM do cabeçalho, stakeholders, Roadmap, entregas e cards do período; pacote salvo no banco com campos vazios marcados.
4. **FTE-007-Análise executiva por agentes:** agente de sinais por entrega + agente redator + conferência sem LLM; análise salva como rascunho no formato dos campos do Canva.
5. **FTE-008-Revisar e aprovar a análise:** tela com a análise organizada pelos campos do Canva, alertas e vazios em destaque; aprovar ou gerar novamente.

**Fora da sprint:** gerar o Canva e o link no ciclo (Sprint 04); comparar com a análise anterior (Sprint 05); editar o texto da análise ou conversar com o LLM (fora do MVP); migrar os projetos de teste do Q2 para o Q4 no Notion (tarefa à parte, pausada).

**Ganhos esperados:** primeira análise executiva gerada de ponta a ponta a partir de um Notion preenchido, sem copiar nada à mão; alertas automáticos de atraso sem replanejamento, replanejamento que passa do mês e entrega sem atualização; custo de tokens controlado, com cada agente recebendo só o pacote enxuto de que precisa (D3); histórico por trimestre no cadastro, base para a comparação da Sprint 05.

**Critérios de pronto:**
- [ ] Projeto cadastrado por ano e trimestre, com acesso ao Notion conferido ao salvar.
- [ ] Ciclo criado com projetos selecionados, gravado no banco.
- [ ] Pacote do período lido do Notion e salvo, com campos vazios marcados.
- [ ] Análise gerada pelos agentes e salva como rascunho, no formato dos campos do Canva.
- [ ] Analista aprova ou gera novamente pela tela; versão aprovada salva.
- [ ] Testado com os 4 projetos de teste; specs implementadas com `testar` passando.

**Dependências:** ADR D4 atualizada (Evoluções por trimestre com visões por semana, tabela de Entregas, fim da tabela de Mudanças de status, data de edição do Notion); ADR nova de cadastro por ano e trimestre; ADR nova de agentes, modelos e teto de tokens; regras de negócio novas aprovadas; prompts publicados em Prompts e KB; integração "Conexão projeto FUP" conectada às páginas dos projetos e a "FUP - Tabelas de referência"; chaves do Notion e da Anthropic na Vercel. Ordem: FTE-004 → FTE-005 → FTE-006 → FTE-007 → FTE-008.

**Riscos:** sprint grande, com 5 features (a FTE-005 pode ir para a Sprint 04 se apertar; FTE-006 e FTE-007 são o núcleo); tempo de geração passar do limite do plano da Vercel, D11 (agentes em paralelo por entrega e indicação de progresso); custo de tokens (pacote enxuto, modelo mais barato no agente de sinais, teto por análise); LLM inventar informação (dados estruturados copiados pela aplicação e conferência sem LLM, RN01 e RN02); template do Notion fora do padrão (conferência ao salvar o cadastro, FTE-004); conflito entre o Miro e a RN11 sobre gerar de novo após aprovar (decidir na FTE-008 antes da spec).

## Sprint 04 — escopo
**Atualização (14/12/2026, após a prova SPEC-027):** o escopo virou 4 features, nesta ordem: **FTE-009** Conectar o Canva pelo app → **FTE-010** Modelo FUP v2 e montagem da página do projeto → **FTE-011** Redator respeita os limites do Canva → **FTE-012** Gerar o report do ciclo. Decisões: report único por ciclo (RN34), barras em cascata (RN32), até 10 entregas (RN33), desfazer aprovação apaga o link (RN35), token do Canva (D14), caminho de geração preencher → ajustar → juntar (D15, proposta). Resultado da prova em `scripts/prova-report-ciclo/RESULTADO.md`; página real do Antifraude: https://www.canva.com/design/DAHduokdEtM/edit. O texto original segue abaixo como histórico.

1. **Gerar o report no Canva a partir da Análise (sai de prova para produção):** base pronta na SPEC-005 (módulo `lib/canva`, modelo com 44 campos e 7 selos de cor). Inclui botão "Gerar no Canva" na Análise aprovada → rota no servidor → `gerarReport()` → link do design salvo e mostrado; login do Canva uma vez pelo app (OAuth) com token guardado de forma segura; selos enviados uma vez e reaproveitados; limite de caracteres por campo antes do envio; linha do tempo dos épicos; ~~quadro de entregas sem limite fixo de linhas~~ substituído pela RN33 (14/12/2026): até 10 entregas, as linhas que sobram somem e os blocos de baixo sobem; acima de 10, o report não é gerado. **Cenário de teste obrigatório:** gerar o report de um projeto com mais de 6 entregas e conferir que nada some nem invade outro bloco. As features nascem no Notion a partir deste escopo.

**Fora da sprint:** exportar PDF, cor do Prazo vencido, editar o report pelo app.

**Ganhos esperados:** report executivo no layout oficial em segundos, sem montar à mão no Canva; mesmo padrão visual para todos os projetos, inclusive as cores de prioridade e status.

**Dependências:** Sprint 03 (Análise aprovada no formato `ConteudoAnalise`, respeitando os limites de caracteres); SPEC-005 mergeada (resultado em `scripts/prova-canva/RESULTADO.md`); app no Canva Developers e modelo "FUP template" na conta Canva Pro do PMO; variáveis `CANVA_CLIENT_ID`, `CANVA_CLIENT_SECRET`, `CANVA_MODELO_DESIGN_ID` na Vercel.

**Decisões antes da sprint (RN ou ADR):** ~~onde guardar o token do Canva e se é uma conta só ou uma por analista~~ decidido: D14 (uma conta, banco com criptografia); ~~o que fazer com mais de 5 entregas~~ decidido pelo PMO em 12/12/2026: o Canva não fica limitado a um número de entregas e, se preciso, reduz os campos abaixo da tabela; na Sprint 03 a tela de revisão só sinaliza o excesso e o redator fica mais objetivo nos destaques com mais de 6 entregas; ~~linha do tempo dos épicos: barras prontas, imagem gerada ou fixa no MVP~~ decidido (14/12/2026, SPEC-027): barras posicionadas e redimensionadas pela aplicação pela edição do Canva, em cascata (RN32), continuando editáveis (D15), com início e fim de cada épico vindos do Prazo (de-até) no Roadmap do Notion, calculados pela aplicação sem IA (FTE-007); limites de caracteres por campo confirmados com textos reais, hoje ~20 no nome do projeto e ~32 na entrega (RN).

**Riscos:** texto maior que a caixa quebra o layout (limite no prompt e checagem antes do envio); token do Canva expira ou é trocado (guardar sempre o novo, pedir login de novo se falhar); modelo alterado à mão perde um campo (`validarCampos()` barra antes de gerar); conta pessoal do PMO (rever com usuários reais, D11); limite de 60 chamadas/min (um report por vez).

## Sprint 05 — escopo
1. **FTE-013** Comparar com a última FUP: a aplicação calcula as diferenças sem IA e o agente comparador escreve Avanços, Pontos de atenção e Novidades. Primeira FUP do projeto: sem comparação.
2. **FTE-014** Ver o que mudou na revisão da análise: bloco "O que mudou desde a última FUP" na revisão e indicador de atenção na tela do ciclo.

**Fora da sprint:** comparação no report do Canva (o report não muda), histórico de várias FUPs ou gráfico de evolução, editar a comparação à mão.

**Ganhos esperados:** analista vê o que mudou antes de gerar a FUP e corrige a documentação no Notion se preciso; pontos de atenção (replanejou de novo, entrega parada, projeto sem atualização) aparecem sem depender da memória de ninguém; reunião mais curta: o time chega briefado e acompanha a evolução de cada projeto de uma FUP para outra.

**Dependências:** Sprints 03 e 04 (análise por agentes, revisão e aprovação, report do ciclo); decisões do PMO (seção 9 da FTE-013), a registrar como RN: qual é a FUP anterior, comparar ou não entre trimestres, comparação fora do report, data do julgamento = data de referência do ciclo, modelo do agente comparador; prompt do agente comparador aprovado na página Prompts; Entidades: a Análise ganha a comparação e a referência à FUP anterior; dados de teste prontos (16/12/2026): base = ciclo de 16/12, já aprovado; foto da 2ª quinzena de dezembro aplicada nos 4 projetos de teste (Onboarding: avanços; Cobrança: replanejamentos; App do Cliente: entrega nova e entrega parada; Antifraude: sem atualização).

**Riscos:** agente inventar uma mudança (recebe só diferenças calculadas pela aplicação; o revisor confere); aprovar uma análise de teste antes da hora muda a base da comparação (não aprovar análises dos 4 projetos de teste nem editá-los no Notion até o teste final); ciclo gerado depois da data de referência acusar atraso falso (julgar pela data de referência do ciclo, decisão pendente); custo e tempo maiores por projeto (uma chamada por projeto, dentro do limite de tempo da Vercel, D11).

## Sprint 06 — escopo
1. **FTE-015-Liberar acesso por e-mail.** Duas specs previstas:
   - **Login por e-mail:** entidade Usuário (e-mail, perfil dono | coordenador, status pendente | ativo); script que cria o dono a partir de `DONO_EMAIL` e `DONO_SENHA`; tela `/entrar` com e-mail e senha e sair; sessão que cai quando a senha muda; conferência do usuário em toda página, ação e rota de API; fim da `APP_PASSWORD`.
   - **Página de acessos:** `/acessos` só para o dono; gerar senha e "Copiar acesso" (senha mostrada uma vez); lista de usuários com status; gerar nova senha com confirmação.
2. **Ambientes (conferência, sem código):** o link de produção https://fup-generator.vercel.app abre sem login da Vercel (conferido em 16/12/2026); o time recebe sempre esse domínio, nunca um link de preview; preview continua com o banco de desenvolvimento (D9).

Hoje terão acesso o PMO, o par e o líder, mas não há limite de usuários: o dono libera quem precisar. Todo usuário liberado vê e usa tudo (projetos, ciclos, análises e report).

**Fora da sprint:** cada analista ver só os próprios projetos (analistas continuam só preenchendo o Notion do seu projeto); envio automático de e-mail, "esqueci minha senha" e autocadastro; registrar quem gerou ou aprovou cada análise; excluir ou desativar usuário; ambiente de homologação.

**Ganhos esperados:** cada pessoa entra com o próprio acesso e a FUP é gerada mesmo quando o PMO não pode; cortar o acesso de uma pessoa sem trocar a senha de todo mundo; nenhuma senha guardada em texto, e liberar acesso leva segundos, sem configurar nada; custo zero, sem biblioteca nova nem serviço de e-mail.

**Critérios de pronto:**
- [ ] Dono criado por script entra com e-mail e senha em produção.
- [ ] Dono libera um acesso novo pela página de acessos e a pessoa entra pelo link de produção, sem login da Vercel.
- [ ] Gerar nova senha derruba a sessão aberta da pessoa e a senha antiga para de valer.
- [ ] Quem não é dono não vê nem usa a página de acessos (recusado no servidor).
- [ ] Senha única (`APP_PASSWORD`) removida; toda página, ação e rota de API confere o usuário.
- [ ] Specs da FTE-015 implementadas, com `testar` passando no GitHub Actions.

**Dependências:** ADR nova D16 – Usuário e acesso por e-mail, substituindo a D8; regras novas RN42 a RN45 aprovadas; Entidades: incluir Usuário e retirar a nota "Sem entidade Usuário nem user_id"; variáveis na Vercel (produção e preview): `SESSAO_SEGREDO`, `DONO_EMAIL`, `DONO_SENHA` (`APP_PASSWORD` sai depois do deploy). Ordem: login por e-mail → página de acessos.

**Riscos:** dono enviar link de preview, que pede login da Vercel (liberar acessos sempre pelo link de produção; o texto "Copiar acesso" usa o endereço por onde o dono entrou); rota de API sem conferência do usuário (checagem automática no `testar`); dono perder a própria senha (script recria o acesso a partir das variáveis de ambiente); sem limite de tentativas de login e sem expiração de senha (risco aceito, registrado na D16); troca da senha única derrubar quem está usando (publicar fora do horário de geração da FUP e avisar o par e o líder).
