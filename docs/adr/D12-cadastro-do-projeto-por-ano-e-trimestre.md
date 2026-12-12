# D12: Cadastro do projeto por ano e trimestre

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 12/12/2026 · **Substitui:** D4 (parte do cadastro), atualiza D7

> Decidida pelo PMO em 12/12/2026, durante a implementação da Sprint 03 (FTE-004).

## Contexto
No Notion, cada trimestre de um projeto é uma página nova, com o seu Roadmap, Stakeholders e tabela de Evoluções. A D4 previa um único conjunto de IDs por projeto, editado na virada do trimestre, o que apaga o histórico. Alguns projetos já têm trimestres anteriores (ex.: Q2 de 2026) e a comparação entre análises (Sprint 05) precisa deles.

## Decisão
- O **Projeto** guarda nome, descrição e analista responsável.
- Nova entidade **Trimestre do projeto**: ano + trimestre (Q1 a Q4), sem repetir no mesmo projeto, com os IDs de 4 links: página, Stakeholders, Roadmap e Evoluções.
- Ao salvar um trimestre, a aplicação confere o acesso da integração a cada link e os campos esperados das tabelas de Evoluções e Entregas.
- O trimestre usado por um Ciclo de FUP é deduzido da data de referência do ciclo.
- Editar um trimestre não é bloqueado por ciclo aberto.
- Projetos já cadastrados viram o primeiro trimestre com os links atuais; o de Evoluções fica pendente até o analista preencher.

## Consequências
- Mudança de estrutura do banco com migração (plano mostrado antes de rodar).
- RN04, RN05, RN06 e RN10 são substituídas pelas RN13 a RN16.
- O histórico por trimestre fica disponível para a comparação da Sprint 05.

_Alternativa descartada:_ editar os IDs do projeto a cada virada de trimestre (D4 original), que perde o histórico.
