# D7: Modelo de dados do MVP: Projeto, Ciclo de FUP e Análise

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
Na versão anterior das entidades, o Report executivo tinha um único projeto, mas juntava várias análises, e não existia a rodada de FUP que o Miro cita ("aprovadas dentro daquela FUP"). Também não há usuários no MVP.

## Decisão
Três entidades: Projeto, Ciclo de FUP e Análise.

- **Projeto:** nome, descrição, analista responsável, ID da página, ID do banco de Stakeholders, ID do banco de Roadmap, criado em.
- **Ciclo de FUP:** data, status (aberto, finalizado), link do Canva, criado em. Tem pelo menos um projeto.
- **Análise:** projeto, ciclo, conteúdo (JSON com versão do formato), período coberto, status (rascunho, aprovada, descartada), aprovada em.
- Relações: um Projeto tem 0..N Análises; um Ciclo tem 1..N Análises; no máximo uma Análise aprovada por projeto em cada ciclo.
- Sem `user_id` no MVP (acesso fica na v1).

## Consequências
- "Report executivo" passa a ser o Ciclo de FUP com seu link do Canva.
- A comparação usa a última análise aprovada do mesmo projeto em ciclo anterior.

_Alternativa descartada:_ Report executivo com um projeto e lista de análises (contraditório para FUP com vários projetos).

## Atualização em 12/12/2026 (FTE-005, durante a Sprint 03)
- Entra o **Projeto do ciclo** (ciclo, projeto, criado em): guarda os projetos escolhidos ao iniciar o ciclo, antes de existir análise. Um projeto aparece só uma vez em cada ciclo.
- O Ciclo passa a ter 1..N Projetos do ciclo e 0..N Análises; a Análise nasce na geração, sempre de um Projeto do ciclo.
- O Ciclo só é finalizado quando todos os seus Projetos do ciclo têm uma Análise aprovada.
- _Alternativa descartada:_ criar a Análise na seleção com status "pendente" (análise vazia e um status novo, misturando escolha do projeto com geração).
