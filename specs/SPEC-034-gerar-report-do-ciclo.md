# SPEC-034: Gerar o report do ciclo

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-012
**Sprint:** 04
**Depende de:** SPEC-028, SPEC-029, SPEC-031, SPEC-032, SPEC-033
**Referências:** RN34, RN33, RN36, D7, D11, D14, D15 (proposta, no Notion)

## 1. Objetivo
Como analista, quero gerar o report do ciclo com um clique e acompanhar o progresso por projeto, para enviar o documento antes da FUP.

## 2. Escopo
**Inclui:**
- Botão "Gerar report do ciclo" na tela do ciclo aberto, ativo só com o Canva conectado e todas as análises do ciclo aprovadas (RN34). Desativado: o motivo aparece ao lado.
- Geração projeto a projeto, na ordem do ciclo, uma chamada ao servidor por projeto (D11): cada chamada monta a página do projeto (SPEC-031 a SPEC-033).
- Progresso na tela: "Gerando 2 de 4: <projeto>", com ✓ nos projetos prontos.
- Ao fim, uma chamada junta as páginas num design só, na ordem do ciclo, com o título "FUP · dd/mm/aaaa" (data de referência do ciclo), e salva o link permanente em `CicloFUP.canva_link`.
- "Abrir no Canva" aparece na tela do ciclo com o link salvo.
- Mensagens claras para: Canva desconectado, mais de 10 entregas (RN33), texto acima do limite (RN36) e falha do Canva no meio.
- Falha no meio: a geração para e recomeça do zero no próximo clique. O que ficou pela metade fica no Canva, sem link no ciclo.
- Gerar de novo com o link já salvo: cria um design novo e troca o link.

**Não inclui:**
- Desfazer aprovação apagando o link, "Fechar ciclo" exigindo o report e teste de ponta a ponta (SPEC-035).
- Exportar PDF, editar o report pelo app, pasta organizada no Canva, comparação com a FUP anterior (Sprint 05).
- Apagar do Canva os designs de cada projeto depois da junção.

## 3. Regras de negócio
- RN34: um design por ciclo, uma página por projeto, na ordem do ciclo; só com todas as análises aprovadas.
- RN33: acima de 10 entregas, a página não é gerada.
- RN36: texto acima do limite não é gerado.

## 4. Fluxo esperado
1. Analista abre o ciclo com todas as análises aprovadas e o Canva conectado.
2. Clica em "Gerar report do ciclo".
3. A tela mostra o progresso projeto a projeto.
4. Ao terminar, aparece "Report gerado" e o botão "Abrir no Canva".
5. Se algo falhar, a tela diz o projeto e o motivo, e o botão volta a "Gerar report do ciclo".

## 5. Dados
- Lê: CicloFUP, ProjetoCiclo (ordem do ciclo), Analise aprovada de cada projeto, ConexaoCanva.
- Altera: `CicloFUP.canva_link` (link permanente do design juntado). Sem campo novo.
- O link temporário do Canva (com credencial) nunca é guardado.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo com uma análise em rascunho ou com o Canva desconectado, quando o servidor recebe o pedido de gerar, então recusa com o motivo e não chama o Canva.
- [x] [auto] Dado um ciclo com 4 projetos, quando a geração termina, então as páginas são juntadas na ordem do ciclo, o título é "FUP · dd/mm/aaaa" e só o link permanente é salvo no ciclo.
- [x] [auto] Dado que a montagem do 3º projeto falha, quando o erro volta, então nenhum link é salvo e a mensagem diz o projeto e o motivo.
- [x] Dado o ciclo de teste com os 4 projetos aprovados, quando clico em "Gerar report do ciclo", então vejo o progresso, "Abrir no Canva" abre um design com 4 páginas na ordem do ciclo. _Conferido em 16/12/2026: ciclo "FUP de 15/12/2026", cerca de 2 minutos (1º projeto ~56 s, demais ~18 s, junção ~16 s); design https://www.canva.com/design/DAHd5D_67yg/edit, título "FUP · 15/12/2026", 4 páginas na ordem do ciclo._

_Ajustes na implementação:_ a ordem do ciclo é a da tela (projetos por nome). O link salvo é montado pelo id do design; os links que o Canva devolve na junção são temporários e não são guardados. O link só é salvo se, no fim, o ciclo continua aberto e com tudo aprovado (conferido com a linha do ciclo travada).

## 7. Requisitos não funcionais
- Cada chamada ao servidor monta um só projeto, para caber no limite de tempo da Vercel (D11).
- Sem chamada a IA: o report usa o texto já aprovado.

## 8. Casos de borda
- Ciclo sem projetos: botão desativado.
- Canva cai no meio (token recusado): mensagem "Conecte o Canva de novo" e nenhum link salvo.
- Página fechada no meio da geração: nada é salvo; o próximo clique recomeça do zero.

## 9. Perguntas em aberto
N/A

_Registro:_
- Título do design: "FUP · dd/mm/aaaa" com a data de referência (FTE-012, seção 9).
- Falha no meio: recomeçar do zero (FTE-012, seção 9).
