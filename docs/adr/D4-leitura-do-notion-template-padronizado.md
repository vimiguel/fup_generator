# D4: Leitura do Notion: template padronizado de Evoluções e Entregas por trimestre

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 12/12/2026

> Proposta em 09/12/2026. Atualizada em 12/12/2026 com o resultado da prova de leitura pela API e o novo template de projeto, aprovados pelo PMO durante a Sprint 03. A parte de cadastro (um conjunto de IDs por projeto) foi substituída pela D12.

## Contexto
O template original de cada quarter (ex.: Q2-PIX) tinha um banco de Roadmap, um de Stakeholders e duas tabelas por semana (Evoluções e Mudanças de status), cerca de 24 por quarter, com nomes digitados à mão. A prova de 12/12/2026 mostrou que ler as 24 tabelas leva cerca de 1 minuto por projeto e que os campos variavam entre semanas. Status e prioridade escritos como texto ou opção local também não se comparavam entre tabelas.

## Decisão
A aplicação lê o Notion pela API (chave em `NOTION_API_KEY`), só leitura, a partir de um template padronizado:

- **Uma tabela de Evoluções por trimestre** (cards semanais). Dentro da página, as semanas e os meses são visões filtradas dessa tabela, organizadas em toggles por mês. Campos do card: título, Entrega, Semana, Mês e o texto (Evolução e Visão de futuro). Épico, Status e Prazo aparecem por rollup da Entrega.
- **Uma tabela de Entregas por trimestre**, ligada ao Roadmap (épico) e aos cards. Campos: nome, Épico, Prioridade, Status, Prazo (primeiro prazo, fixo), Replanejado para e Data de entrega.
- **Roadmap (épicos)** com Prazo de-até (início e fim), Prioridade, Status, Replanejamento e Data de entrega. O status do épico é controle do Notion e não vai para a FUP.
- **Tabelas centrais** na página "FUP - Tabelas de referência": Status da entrega, Status do épico e Prioridade, usadas por vínculo em todos os projetos. Status novo é criado num lugar só.
- A tabela de Mudanças de status foi abandonada: o motivo da mudança vai no texto do card da semana.
- O link da tabela de Evoluções é cadastrado no trimestre do projeto (D12). Entregas, Status e Roadmap são descobertos pelos vínculos, sem link próprio.
- "Mudou no período" usa a data de edição registrada pelo Notion, nunca uma data digitada.
- Leitura recomendada: guardar o mapa das tabelas e pedir ao Notion só o que foi editado desde a última análise, consultando também diretamente as tabelas do trimestre (a busca do Notion pode atrasar edições recentes).

## Consequências
- Leitura do pacote de entregas em cerca de 6 chamadas e 4 segundos por projeto (prova de 12/12/2026).
- Cada página de projeto e a página "FUP - Tabelas de referência" precisam estar conectadas à integração; sem isso o Notion responde "não encontrado".
- Projetos com histórico no template antigo (24 tabelas) não são lidos por este modelo.
- A FUP mostra só o status atual da entrega; replanejamentos intermediários ficam apenas no Notion.

_Alternativas descartadas:_ varrer as 24 tabelas semanais da página (lento e frágil a variações de nome); cadastrar cada tabela semanal no projeto (inviável para o usuário); status e replanejamento no card da semana (o status pertence à entrega, que dura várias semanas).
