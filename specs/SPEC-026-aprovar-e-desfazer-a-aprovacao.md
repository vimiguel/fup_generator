# SPEC-026: Aprovar e desfazer a aprovação

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-008
**Sprint:** 03
**Depende de:** SPEC-024
**Referências:** RN03, RN11, RN29, RN31, D7, SPEC-016, SPEC-019, SPEC-023, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero aprovar a análise para que a versão final fique salva e pronta para o Canva, e desfazer uma aprovação feita por engano enquanto o ciclo estiver aberto.

## 2. Escopo
**Inclui:**
- Botão "Aprovar análise" no painel do projeto "Para revisar", com o ciclo aberto. Aprovar grava status "aprovada" e a data de aprovação (D7: no máximo uma aprovada por projeto no ciclo).
- Aviso antes de confirmar quando o revisor diz "não pronta" ou a conferência acha citação sem fonte (decisão da FTE-008): ex.: "O revisor indicou 3 ajustes de criticidade alta. Aprovar mesmo assim?". O analista pode aprovar.
- Depois de aprovar: o painel mostra "Aprovada em <data>" com a versão final (SPEC-024); o progresso do ciclo conta a aprovação; com todos aprovados, "Fechar ciclo" fica disponível (SPEC-016).
- Botão "Desfazer aprovação" com o ciclo aberto (RN11): volta para "Para revisar" e apaga a data de aprovação.
- "Ler o Notion de novo" e "Gerar de novo" continuam no painel para "Para revisar" (SPEC-019, SPEC-023); ficam ocultos na aprovada.

**Não inclui:**
- Guardar versões anteriores: só a última (RN29). Gerar o Canva (Sprint 04).

## 3. Regras de negócio
- D7: no máximo uma análise aprovada por projeto em cada ciclo.
- RN11: desfazer só com o ciclo aberto; ciclo finalizado não muda.
- RN03: a data de aprovação marca o início do período da próxima análise do projeto.
- RN31: "Gerar todas" não toca em análise aprovada.

## 4. Fluxo esperado
1. Analista confere a análise e a revisão e clica em "Aprovar análise".
2. Se houver aviso, confirma ou cancela.
3. O projeto passa a "Aprovada"; com todos aprovados, fecha o ciclo.

## 5. Dados
- Atualiza: Analise (`status`, `aprovada_em`) do projeto no ciclo. Sem mudança no schema.

## 6. Critérios de aceite
- [x] [auto] Dado um rascunho gerado e o ciclo aberto, quando aprovo, então ele fica "aprovada" com a data, e continua 1 Análise do projeto no ciclo.
- [x] [auto] Dado um rascunho sem texto (só "Notion lido") ou o ciclo finalizado, quando aprovo, então nada muda, com aviso.
- [x] [auto] Dado uma análise aprovada e o ciclo aberto, quando desfaço, então volta para rascunho e a data é apagada; com o ciclo finalizado, nada muda.
- [x] [auto] Dado a revisão "não pronta" ou com citação sem fonte, quando monto a confirmação, então o aviso cita o motivo (ex.: número de ajustes de criticidade alta).
- [x] [auto] Dado todos os projetos do ciclo aprovados, quando abro o ciclo, então "Fechar ciclo" fica disponível.
- [ ] Dado o Antifraude gerado, quando aprovo e desfaço pela tela, então o status e o progresso do ciclo acompanham. _Regra coberta pelos testes com banco; a tela não foi conferida no navegador._

## 7. Requisitos não funcionais
- Botões travados enquanto gravam.

## 8. Casos de borda
- Dois cliques em "Aprovar": continua 1 aprovada (índice do banco, D7).
- Aprovar enquanto uma geração do mesmo projeto está rodando: o botão fica travado até a geração terminar.

## 9. Perguntas em aberto
N/A
