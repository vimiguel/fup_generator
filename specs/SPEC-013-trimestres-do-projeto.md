# SPEC-013: Trimestres do projeto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-004
**Sprint:** 03
**Depende de:** SPEC-011
**Referências:** RN07, RN08, RN13, RN14, RN15, RN16, RN18, D3, D7, D12

## 1. Objetivo
Como analista, quero informar ano e trimestre com os 4 links do Notion e cadastrar outros trimestres do mesmo projeto sem perder os anteriores, para que cada FUP leia o trimestre certo e o histórico fique guardado.

## 2. Escopo
**Inclui:**
- Projeto passa a ter só nome, descrição e analista (RN13, RN14). O formulário de projeto perde os 3 links.
- Nova seção "Trimestres" na tela do projeto: lista (ano, trimestre e selos dos 4 links), botão "Adicionar trimestre" e ação "Editar" em cada linha.
- Formulário de trimestre: ano (lista de 2024 a 2027), trimestre (Q1 a Q4) e os links da página, de Stakeholders, de Roadmap e de Evoluções. A aplicação extrai e guarda só os IDs (RN13, RN07).
- Lista de projetos: a coluna "Notion" dá lugar a "Trimestres" (ex.: "2026 Q4, 2026 Q2").
- Migração do banco: nova tabela de trimestres; cada projeto já cadastrado vira o trimestre 2026 Q4 com os 3 IDs atuais e Evoluções pendente.

**Não inclui:**
- Conferir acesso e campos no Notion ao salvar (SPEC-014).
- Ler o conteúdo do Notion (FTE-006) e o LLM (FTE-007).
- Escolher o trimestre no ciclo (FTE-005, RN19).
- Migrar os projetos de teste do Q2 para o Q4 no Notion (tarefa à parte, pausada).
- Excluir um trimestre.

## 3. Regras de negócio
- RN13: os 4 IDs são do Trimestre; o link informado não é guardado.
- RN14: nome, descrição e analista obrigatórios no Projeto; ano, trimestre e os 4 links obrigatórios no Trimestre.
- RN15: ano + trimestre não se repete no projeto; a mesma página do Notion não pode estar em dois trimestres.
- RN16: os 4 links do trimestre são diferentes entre si; nome até 120 e descrição até 1.000 caracteres.
- RN07: link sem ID válido é recusado com o campo e o motivo; nada é salvo enquanto houver erro.
- RN18: editar um trimestre não é bloqueado por ciclo aberto.
- RN08: excluir um projeto exclui também os seus trimestres (mesma confirmação de hoje).

## 4. Fluxo esperado
1. Analista cria o projeto com nome, descrição e analista e cai na tela do projeto, com a seção "Trimestres" vazia e o aviso "Adicione um trimestre para gerar FUPs".
2. Clica em "Adicionar trimestre", escolhe 2026 e Q4, cola os 4 links e salva.
3. Com erro, vê a mensagem no próprio campo (padrão da SPEC-010). Com sucesso, o trimestre aparece na lista.
4. Repete para 2026 Q2: os dois trimestres ficam na lista, do mais recente para o mais antigo.
5. Clica em "Editar" num trimestre, troca um link e salva.

## 5. Dados
- **Projeto:** saem `notion_page_id`, `stakeholders_db_id` e `roadmap_db_id`.
- **TrimestreProjeto (novo):** `projeto_id`, `ano`, `trimestre`, `notion_page_id` (único), `stakeholders_db_id`, `roadmap_db_id`, `evolucoes_db_id`, `criado_em`, `atualizado_em`; único por (`projeto_id`, `ano`, `trimestre`).
- `evolucoes_db_id` aceita vazio só no banco, para os trimestres vindos da migração; o formulário exige o link.
- A migração não pode apagar o índice `analise_uma_aprovada_por_projeto_ciclo` (SQL manual).

## 6. Critérios de aceite
- [x] [auto] Dado ano, trimestre e 4 links válidos e diferentes, quando valido o trimestre, então recebo os 4 IDs.
- [x] [auto] Dado um campo vazio, um link inválido ou dois links iguais, quando valido, então recebo o erro no campo certo e nada é salvo.
- [x] [auto] Dado um projeto com 2026 Q4, quando salvo outro 2026 Q4 no mesmo projeto, então é recusado com mensagem no campo trimestre.
- [x] [auto] Dado um trimestre com a página X, quando salvo outro trimestre (de qualquer projeto) com a página X, então é recusado.
- [x] [auto] Dado os projetos existentes, quando rodo a migração, então cada um tem o trimestre 2026 Q4 com os 3 IDs antigos e Evoluções vazio, e o índice de análise aprovada continua existindo.
- [x] [auto] Dado o formulário de trimestre, quando escolho o ano, então só aparecem 2024, 2025, 2026 e 2027.
- [x] Dado um projeto com 2 trimestres, quando abro a tela do projeto, então vejo os dois, do mais recente para o mais antigo. _(Ordem coberta por teste com banco; tela não conferida no navegador: o PMO pulou a conferência.)_
- [ ] Dado um trimestre vindo da migração, quando abro a tela do projeto, então vejo "Evoluções pendente" na linha. _(Implementado; não conferido no navegador: o PMO pulou a conferência.)_

## 7. Requisitos não funcionais
- Só componentes da SPEC-010. Sem biblioteca nova.
- Plano da migração mostrado ao PMO antes de rodar em `development` e em produção.

## 8. Casos de borda
- Link da visão de uma tabela (com `?v=`) em vez da tabela: a aplicação usa o ID antes do `?v=` (SPEC-006).
- Projeto sem nenhum trimestre: continua na lista, com "Nenhum trimestre" na coluna.
- Duas pessoas salvando o mesmo ano + trimestre ao mesmo tempo: o banco recusa o segundo.

## 9. Perguntas em aberto
N/A

_Registro:_
- Ano e trimestre dos projetos já cadastrados na migração: qual usar? Recomendação: o trimestre da data do cadastro (hoje, 2026 Q4), já que os projetos de teste vão ser levados para o Q4.
Resposta: sigo a sua recomendação, eu vou migrar apenas projetos de Q4 de 2026
Resolvido: seção 2 (migração vira 2026 Q4) e seção 6 (critério da migração)
- Quais anos o formulário aceita? Recomendação: de 2024 até o ano que vem, em lista de escolha.
Resposta: Recomendação, concordo, de 2024 até 2027
Resolvido: seção 2 (lista de 2024 a 2027) e seção 6 (critério novo)
- Excluir um trimestre entra agora? Recomendação: não. A feature não pede, e um trimestre pode ter análises; fica para quando houver necessidade.
Resposta: Concordo com sua recomendação
Resolvido: seção 2 (Não inclui)
