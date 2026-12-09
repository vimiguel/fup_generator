# D4: Escopo de leitura do Notion no MVP

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
No Notion de origem, cada quarter é uma página nova (ex.: Q2-PIX) com um banco de Roadmap, um de Stakeholders e duas tabelas por semana (Evoluções e Mudanças de status), cerca de 24 por quarter. Os nomes das tabelas seguem uma convenção digitada à mão, com variações (ex.: "Q2 - S2- M3", ausência do S).

## Decisão
No MVP, um projeto cadastrado aponta para uma página e seus bancos principais; a gestão de quarters fica para depois que o fluxo inicial se provar funcional.

- Cadastro do projeto informa: ID da página, ID do banco de Stakeholders e ID do banco de Roadmap.
- Na virada do quarter, o usuário edita os IDs do projeto (sem entidade Quarter no MVP).
- As tabelas semanais não são cadastradas: a aplicação as encontra a partir da página.

## Consequências
- Comparação entre quarters fica limitada no MVP.
- Depender do nome das tabelas é frágil; por isso a estratégia de busca é decidida antes da spec da Sprint 03.

**Pendências:**
- Definir na Sprint 03 como localizar as tabelas semanais: (a) varrer a página e filtrar linhas pela data, independente do nome; ou (b) ajustar o template para um banco único de Evoluções e um de Mudanças por quarter, com visões por semana.
- Ajustes sugeridos no banco Roadmap para alimentar a tabela do Canva: Status com Backlog, Em andamento, Parado e Entregue; Prioridade como opção fixa; campos Prazo replanejado e Data de entrega.
- "Mudanças de status" usa relação com um banco externo à página; avaliar trocar por opção fixa.

_Alternativa descartada:_ cadastrar cada tabela semanal no projeto (inviável para o usuário).
