# SPEC-015: Criar ciclo com os projetos selecionados

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-005
**Sprint:** 03
**Depende de:** SPEC-013
**Referências:** RN12, RN19, D7, D12, Miro (frame "Selecionar os projetos")

## 1. Objetivo
Como analista, quero criar um ciclo de FUP com data de referência e escolher os projetos que entram nele, para organizar a rodada de reports com dados reais.

## 2. Escopo
**Inclui:**
- Tela **Novo ciclo** (a da SPEC-012, sem mudar o design): data de referência e cartões dos projetos cadastrados (nome, descrição, último ciclo de FUP) para marcar.
- **Último ciclo de FUP** real no cartão: data de referência do ciclo mais recente em que o projeto entrou; "Nenhum" se nunca entrou.
- **RN19:** cartão de projeto sem Trimestre que contenha a data de referência fica sem marcação, com o aviso "Sem trimestre cadastrado para <ano Qn>" e o atalho para a tela do projeto. Trocar a data refaz a conferência.
- **Iniciar ciclo** grava o Ciclo de FUP (status aberto) e um Projeto do ciclo para cada projeto marcado, tudo de uma vez; depois leva à tela do ciclo.
- Nova tabela do Projeto do ciclo (migração), espelhando `docs/entidades.md`.
- Excluir um projeto (SPEC-009) também o tira dos ciclos em que está; o ciclo continua, mesmo que fique sem projetos. O "pelo menos 1 projeto" vale para iniciar o ciclo.

**Não inclui:**
- Lista de ciclos e jornada com dados reais (SPEC-016); bloqueio de edição de projeto (SPEC-017).
- Gerar a análise (FTE-006 e FTE-007); Canva (Sprint 04).
- Adicionar ou tirar projetos de um ciclo já iniciado.

## 3. Regras de negócio
- D7: o ciclo tem pelo menos um projeto; o projeto aparece uma vez em cada ciclo.
- RN12: um projeto pode estar em mais de um ciclo aberto.
- RN19: o ciclo usa, de cada projeto, o Trimestre que contém a data de referência (abr–jun = Q2 etc.); projeto sem esse Trimestre não pode ser selecionado, e o analista é avisado.

## 4. Fluxo esperado
1. Ciclos de FUP → Novo ciclo. A data vem preenchida com hoje.
2. Os cartões mostram os projetos; os sem trimestre para a data aparecem com o aviso, sem marcação.
3. Analista marca um ou mais projetos → Iniciar ciclo.
4. O ciclo é gravado e a tela do ciclo abre com os projetos escolhidos.

## 5. Dados
- Cria: CicloFUP (data_referencia, status aberto) e ProjetoCiclo (ciclo, projeto).
- Lê: Projeto e TrimestreProjeto (RN19); ProjetoCiclo e CicloFUP (último ciclo).
- Migração nova: tabela do Projeto do ciclo, com "projeto não se repete no ciclo".

## 6. Critérios de aceite
- [x] [auto] Dado 2 projetos marcados, quando inicio o ciclo, então são gravados 1 ciclo aberto e 2 projetos do ciclo.
- [x] [auto] Dado nenhum projeto marcado ou data inválida, quando inicio, então nada é gravado.
- [x] [auto] Dado um projeto sem trimestre para a data, quando tento iniciar com ele (mesmo forçando o envio), então o ciclo não é gravado e o aviso cita o projeto.
- [x] [auto] Dado a data 15/11/2026, quando confiro o trimestre, então é 2026 Q4; 31/03 é Q1 e 01/04 é Q2.
- [x] [auto] Dado o mesmo projeto enviado duas vezes, quando inicio, então ele entra uma só vez.
- [x] [auto] Dado um projeto em dois ciclos, quando abro Novo ciclo, então o "último ciclo" é a data do mais recente.
- [x] [auto] Dado o único projeto de um ciclo, quando o excluo, então ele sai do ciclo e o ciclo continua gravado, sem projetos.
- [x] Dado os 4 projetos de teste (2026 Q4) e a data de hoje, quando abro Novo ciclo, então os 4 podem ser marcados; com uma data de 2026 Q3, todos aparecem com o aviso. _(Regra conferida com os trimestres reais do banco de desenvolvimento; a tela não foi aberta no navegador.)_

## 7. Requisitos não funcionais
- Gravação do ciclo e dos projetos numa única transação: ou tudo, ou nada.
- A regra RN19 é conferida no servidor, não só na tela.

## 8. Casos de borda
- Nenhum projeto cadastrado: Novo ciclo mostra o vazio com atalho para cadastrar projeto.
- Projeto excluído entre abrir a tela e iniciar: o ciclo não é gravado, com aviso para atualizar a tela.
- Duas abas iniciando ciclos iguais: viram dois ciclos (permitido pela RN12).

## 9. Perguntas em aberto
N/A

_Registro:_
- Excluir um projeto que está em um ciclo: o projeto sai do ciclo junto (como a RN08 já faz com as análises) e o ciclo continua, mesmo que fique sem projetos? Recomendação: sim, o projeto sai do ciclo; ciclo sem projetos continua, como a decisão provisória da SPEC-009 para ciclo sem análises.
Resposta: sim ciclo sem projetos continua, mas precisa ter pelo menos 1 projeto no ciclo.
Esclarecimento do PMO no /aprovar: Opção A (o projeto sai do ciclo; se era o único, o ciclo continua sem projetos; "pelo menos 1 projeto" vale para iniciar o ciclo).
Resolvido: seção 2 (Inclui) e seção 6 (critério novo)
- A data de referência pode ser no futuro ou no passado? Recomendação: qualquer data, desde que os projetos tenham trimestre para ela (RN19).
Resposta: siga a recomendação mesmo
Resolvido: seção 3 (RN19) e seção 4, sem mudança de texto: qualquer data com trimestre para ela
