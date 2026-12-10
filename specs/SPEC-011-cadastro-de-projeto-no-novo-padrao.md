# SPEC-011: Cadastro de projeto no novo padrão

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-002
**Sprint:** 02
**Depende de:** SPEC-010
**Referências:** RN04, RN05, RN06, RN07, RN08, RN10, D8, mock "Aplicação > Projetos" (https://claude.ai/artifact/3AgJj1sfWVpx4W9WWcG387)

## 1. Objetivo
Como analista, quero cadastrar e manter projetos numa tela com o novo padrão, para ter uma ferramenta apresentável.

## 2. Escopo
**Inclui:**
- Lista de projetos com os componentes da SPEC-010: cabeçalho "Projetos" com o botão "Novo projeto" e tabela com projeto (nome e descrição), analista, Notion (selos Página, Stakeholders, Roadmap) e ações Editar e Excluir.
- Formulário de novo projeto e de edição com o componente de campo (rótulo e mensagem de erro no próprio campo).
- Tela de confirmação de exclusão com botão destrutivo e o aviso de que as análises também serão apagadas (RN08).
- Lista vazia com mensagem e o botão "Novo projeto".

**Não inclui:**
- Mudar comportamento, validação ou dados do cadastro (SPEC-006 a SPEC-009 continuam valendo).
- Coluna "Último ciclo" do mock: depende do Ciclo de FUP (FTE-003 / Sprint 03).
- Busca, filtros e paginação.
- Bloqueio de edição com Ciclo aberto (RN09): vale na sprint que criar o Ciclo de FUP.

## 3. Regras de negócio
- RN04, RN05, RN06, RN07, RN10: mesmas validações e mensagens do cadastro, agora no componente de erro do padrão.
- RN08: confirmação antes de excluir, avisando que as análises do projeto também serão apagadas.

## 4. Fluxo esperado
1. Analista clica em "Projetos" no menu e vê a tabela de projetos.
2. Clica em "Novo projeto", preenche e salva; com erro, vê a mensagem no campo; com sucesso, volta à lista.
3. Clica em "Editar", altera e salva, com as mesmas mensagens.
4. Clica em "Excluir", lê o aviso, confirma (ou cancela) e volta à lista.

## 5. Dados
- Lê, cria, altera e exclui Projeto exatamente como hoje. Nenhum campo novo; nenhuma migração.

## 6. Critérios de aceite
- [x] [auto] Dado as checagens da Sprint 01 (cadastrar, editar, excluir, extrair ID), quando rodo `testar` e `testar:completo`, então todas continuam passando.
- [x] Dado projetos cadastrados, quando abro Projetos, então vejo a tabela no novo padrão com nome, descrição, analista, selos do Notion e as ações.
- [x] Dado nenhum projeto, quando abro Projetos, então vejo a mensagem de lista vazia e o botão "Novo projeto".
- [x] Dado um link inválido ou campo vazio, quando salvo, então a mensagem aparece no próprio campo, no padrão da SPEC-010, e nada é gravado.
- [x] Dado a tela de exclusão, quando a abro, então o botão de excluir é o destrutivo e o aviso das análises aparece antes de confirmar.

## 7. Requisitos não funcionais
- Só componentes e valores da SPEC-010; nenhuma cor ou fonte nova.
- Tabela larga rola na horizontal em tela pequena, sem quebrar a página.

## 8. Casos de borda
- Nome ou descrição no limite (120 e 1.000 caracteres, RN10): quebra de linha na tabela, sem invadir outras colunas.
- Muitos projetos: a tabela cresce para baixo; sem paginação no MVP.

## 9. Perguntas em aberto
N/A
