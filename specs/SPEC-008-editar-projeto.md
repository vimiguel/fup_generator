# SPEC-008: Editar projeto

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-001
**Sprint:** 01
**Depende de:** SPEC-007
**Referências:** RN04, RN05, RN06, RN07, RN10, D4

## 1. Objetivo
Como analista, quero editar um projeto, inclusive trocar os links do Notion na virada do quarter (D4), para manter o cadastro atualizado.

## 2. Escopo
**Inclui:**
- Na lista de projetos, ação "Editar" que abre o mesmo formulário da SPEC-007 já preenchido.
- Como o link não é guardado (RN04), os campos de link vêm preenchidos com um link montado a partir do ID: `https://app.notion.com/p/<id>`. O analista pode manter ou colar um link novo.
- Ao salvar: as mesmas validações da SPEC-007 (RN05, RN06, RN07, RN10); `atualizado_em` é atualizado.

**Não inclui:**
- Histórico de alterações (quem mudou o quê).
- Excluir (SPEC-009).
- Acessar o Notion (Sprint 03).
- Bloquear a edição com Ciclo de FUP aberto (RN09): vale na sprint que criar o Ciclo de FUP.

## 3. Regras de negócio
- RN04: continua guardando só os IDs.
- RN05: os mesmos campos obrigatórios do cadastro.
- RN06: a página do Notion não pode ser a de outro projeto; manter a própria é permitido.
- RN07: link inválido é recusado com campo e motivo.
- RN10: os três links devem ser diferentes entre si; nome até 120 caracteres, descrição até 1.000.

## 4. Fluxo esperado
1. Analista clica em "Editar" no projeto.
2. Vê o formulário preenchido, altera o que precisa (ex.: os três links do novo quarter) e salva.
3. Se houver erro, vê a mensagem no campo; se der certo, volta para a lista com os dados novos.

## 5. Dados
- Altera Projeto: qualquer um dos seis campos; `atualizado_em` muda sozinho.
- Nenhum campo novo; nenhuma migração.

## 6. Critérios de aceite
- [x] [auto] Dado um projeto, quando troco os três links por links de outro quarter e salvo, então os três IDs mudam e `atualizado_em` é atualizado.
- [x] [auto] Dado um projeto, quando salvo sem mudar nada, então ele continua igual e não há erro de duplicidade com ele mesmo.
- [x] [auto] Dado o link de página de outro projeto já cadastrado, quando salvo, então nada é gravado e a mensagem cita o projeto que já usa a página.
- [x] [auto] Dado o link montado `https://app.notion.com/p/<id>`, quando a SPEC-006 extrai o ID, então o ID é o mesmo do banco.
- [ ] Dado um campo esvaziado ou link inválido, quando salvo, então nada é gravado e a mensagem aponta o campo.

## 7. Requisitos não funcionais
- Mesma tela e mesmo layout simples da SPEC-007.

## 8. Casos de borda
- Projeto excluído por outra aba enquanto era editado: mensagem "projeto não encontrado" e volta para a lista.
- Editar um projeto que já tem análises: permitido; as análises antigas continuam ligadas ao projeto.

## 9. Perguntas em aberto
N/A
