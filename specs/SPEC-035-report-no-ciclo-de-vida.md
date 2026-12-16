# SPEC-035: Report no ciclo de vida

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-012
**Sprint:** 04
**Depende de:** SPEC-034
**Referências:** RN11, RN34, RN35, D7

## 1. Objetivo
Como analista, quero corrigir uma análise depois de gerar o report, para responder às dúvidas antes da reunião. Como PMO, quero que o ciclo só feche com o report gerado, para o histórico ficar completo.

## 2. Escopo
**Inclui:**
- O ciclo continua aberto depois de gerar o report.
- Desfazer a aprovação de uma análise apaga `CicloFUP.canva_link` (RN35). O design antigo continua no Canva. Com tudo aprovado de novo, "Gerar report do ciclo" volta a funcionar.
- "Fechar ciclo" ativo só com o report gerado (RN34). Sem link: desativado, com o motivo.
- "Abrir no Canva" também no ciclo fechado.
- Nomes de épico longos na linha do tempo: quando o nome não cabe em uma linha na sua caixa de texto, a fonte daquele nome diminui até caber, sem invadir a barra de baixo e sem cortar texto (FTE-012, decisão do PMO de 16/12/2026).
- Teste de ponta a ponta: ciclo real com os 4 projetos de teste aprovados → report gerado → ciclo fechado → os 4 projetos abertos no link, sem texto invadindo outro bloco.

**Não inclui:**
- A geração do report (SPEC-034).
- Reabrir ciclo fechado (RN11).
- Apagar do Canva o design antigo.

## 3. Regras de negócio
- RN11: desfazer aprovação só com o ciclo aberto.
- RN34: o ciclo só é finalizado com o report gerado.
- RN35: desfazer aprovação depois do report apaga o link.

## 4. Fluxo esperado
1. Report gerado; o analista envia o link antes da FUP.
2. Surge uma dúvida: o analista desfaz a aprovação da análise. O link some da tela do ciclo e "Fechar ciclo" fica desativado.
3. Corrige, gera a análise de novo, aprova e gera o report outra vez.
4. Depois da FUP, o PMO clica em "Fechar ciclo". O ciclo fechado mostra "Abrir no Canva".

## 5. Dados
- Altera: `CicloFUP.canva_link` (apagado ao desfazer aprovação), `CicloFUP.status` e `finalizado_em` (ao fechar; `finalizado_em` = data em que o ciclo foi fechado, conforme Entidades).
- Sem campo novo.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo com report gerado, quando a aprovação de uma análise é desfeita, então `canva_link` fica vazio na mesma operação.
- [x] [auto] Dado um ciclo aberto sem `canva_link`, quando o servidor recebe o pedido de fechar, então recusa com o motivo e o ciclo continua aberto.
- [x] [auto] Dado um ciclo com report gerado, quando é fechado, então o status vira finalizado e o link é mantido.
- [x] [auto] Dado um nome de épico que não cabe em uma linha na caixa da barra, quando a linha do tempo é montada, então só esse nome recebe fonte menor; nome que cabe não muda.
- [x] Dado o teste de ponta a ponta da seção 2, quando abro o link do ciclo fechado, então vejo os 4 projetos sem texto invadindo outro bloco.
  _Conferido em 16/12/2026 no ciclo "FUP de 15/12/2026": desfazer a aprovação da Cobrança apagou o link e desativou "Fechar ciclo"; aprovada de novo, o report foi gerado outra vez (https://www.canva.com/design/DAHd5Las8S4/edit) e o ciclo fechou com "Abrir no Canva". Destaques, próximos passos, backlog, links e quadro cabem nos 4 projetos. Na linha do tempo, nomes de épico longos quebravam em 2 linhas e invadiam a barra de baixo (Cobrança e Onboarding); corrigido nesta spec (decisão do PMO). Novo ciclo "FUP de 16/12/2026" com os 4 projetos: análises geradas no app, report gerado (https://www.canva.com/design/DAHd5LWXzW8/edit) com os nomes de épico em uma linha, ciclo fechado com "Abrir no Canva". Nenhum texto invade outro bloco._

_Ajustes na implementação:_ a caixa de texto de cada barra tem largura fixa no modelo e o Canva não a alarga pela edição; a fonte do nome é calculada pela largura da caixa (~0,53 px por ponto por caractere, medido no Canva: 55 caracteres em 206 px pedem fonte 7), com mínimo 6. O botão "Fechar ciclo e gerar report" passou a "Fechar ciclo".

## 7. Requisitos não funcionais
- Apagar o link e desfazer a aprovação acontecem juntos: ou os dois, ou nenhum.

## 8. Casos de borda
- Desfazer aprovação sem report gerado: nada muda no link.
- Dois analistas: um desfaz a aprovação enquanto outro gera o report. O link só é salvo se todas as análises ainda estiverem aprovadas no fim.

## 9. Perguntas em aberto
N/A

_Registro:_
- Em Entidades, `finalizado_em` diz "data em que o report foi gerado". Com a RN34, gerar o report e fechar o ciclo são momentos diferentes. Recomendação: `finalizado_em` = data em que o ciclo foi fechado; ajustar o texto em Entidades no Notion antes do `/aprovar`.
Resposta: sim, podemos seguir por esse caminho
Resolvido: seção 5; texto de Entidades ajustado no Notion e sincronizado (16/12/2026)
- Na implementação, nomes de épico longos invadiram a barra de baixo (Cobrança e Onboarding). Corrigir agora ou deixar para a Sprint 05?
Resposta: Corrigir agora
Resolvido: seção 2 e critério 4; linha acrescentada na FTE-012 no Notion (16/12/2026)
