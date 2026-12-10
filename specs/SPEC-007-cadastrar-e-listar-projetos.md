# SPEC-007: Cadastrar e listar projetos

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-001
**Sprint:** 01
**Depende de:** SPEC-006
**Referências:** RN04, RN05, RN06, RN07, RN10, D4, D7, D8

## 1. Objetivo
Como analista, quero cadastrar um projeto com nome, descrição, analista responsável e os links do Notion, e ver a lista de projetos cadastrados, para selecioná-lo ao gerar uma FUP e saber quem é o responsável.

## 2. Escopo
**Inclui:**
- Tela `/projetos` com a lista de projetos (nome, analista responsável, data da última atualização), ordenada por nome.
- Botão "Novo projeto" que abre o formulário: nome, descrição, analista responsável, link da página do projeto, link do banco de Stakeholders, link do banco de Roadmap.
- Ao salvar: valida campos e tamanhos (RN05, RN10), extrai os IDs com a SPEC-006 (RN04, RN07), confere que os três IDs são diferentes (RN10), confere duplicidade (RN06) e grava o Projeto.
- Mensagens de erro ao lado de cada campo; o que foi digitado continua no formulário.
- Trava no banco contra página do Notion repetida (índice único em `notion_page_id`), com migração.
- Link para `/projetos` na página inicial.
- Layout simples e funcional, atrás da senha única (D8).

**Não inclui:**
- Editar (SPEC-008) e excluir (SPEC-009).
- Acessar o Notion (Sprint 03).
- Identidade visual (Sprint 02).
- Busca, filtros e paginação na lista (fora do MVP).
- Analistas como usuários com login (v1, D8).

## 3. Regras de negócio
- RN04: guarda só os IDs; os links não são gravados.
- RN05: nome, descrição, analista responsável e os três links são obrigatórios.
- RN06: não pode haver dois Projetos com o mesmo `notion_page_id`; o nome pode repetir.
- RN07: link inválido é recusado com campo e motivo; nada é salvo enquanto houver erro.
- RN10: os três links devem ser diferentes entre si; nome até 120 caracteres, descrição até 1.000.

## 4. Fluxo esperado
1. Analista abre Projetos e vê a lista (ou o aviso "Nenhum projeto cadastrado").
2. Clica em "Novo projeto", preenche os seis campos e salva.
3. Se houver erro, vê a mensagem em cada campo com problema e corrige.
4. Se der certo, volta para a lista e vê o novo projeto.

## 5. Dados
- Cria Projeto: `nome`, `descricao`, `analista_responsavel`, `notion_page_id`, `stakeholders_db_id`, `roadmap_db_id` (`criado_em` e `atualizado_em` automáticos).
- Migração: índice único em `projeto.notion_page_id`. Conferir que o SQL gerado não apaga o índice `analise_uma_aprovada_por_projeto_ciclo`.
- Nenhum campo novo na entidade.

## 6. Critérios de aceite
- [ ] Dado o formulário preenchido com os links de exemplo da FTE-001, quando salvo, então o projeto aparece na lista e o banco guarda só os três IDs.
- [x] [auto] Dado qualquer campo obrigatório vazio, quando salvo, então nada é gravado e a mensagem aponta o campo.
- [x] [auto] Dado um link inválido, quando salvo, então nada é gravado e a mensagem diz o campo e o motivo.
- [x] [auto] Dado um projeto já cadastrado com a mesma página do Notion, quando salvo, então nada é gravado e a mensagem diz "Esta página do Notion já está cadastrada no projeto <nome>".
- [x] [auto] Dado dois projetos com o mesmo nome e páginas diferentes, quando salvos, então os dois são gravados.
- [x] [auto] Dado dois links iguais em campos diferentes (ex.: o link da página também no campo de Stakeholders), quando salvo, então nada é gravado e a mensagem diz "os links da página, de Stakeholders e de Roadmap devem ser diferentes".
- [x] [auto] Dado nome com mais de 120 caracteres ou descrição com mais de 1.000, quando salvo, então nada é gravado e a mensagem aponta o campo e o limite.
- [x] [auto] (banco) Dado um projeto gravado no banco, quando outro projeto com o mesmo `notion_page_id` é gravado direto no banco, então o banco recusa.
- [x] Dado acesso sem a senha, quando abro `/projetos`, então sou levado para a tela de entrar.

## 7. Requisitos não funcionais
- Funciona em navegador de desktop; não precisa estar otimizado para celular.
- Sem chamadas externas ao salvar.

## 8. Casos de borda
- Espaços nas pontas dos campos de texto: removidos; campo que fica vazio conta como vazio.
- Dois cliques em "Salvar": não gera dois projetos (a trava do banco segura a duplicidade).
- Mesmo link colado em dois campos diferentes (ex.: página = Stakeholders): recusado (RN10).

## 9. Perguntas em aberto
N/A
