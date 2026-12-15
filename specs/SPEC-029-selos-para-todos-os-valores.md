# SPEC-029: Selos de cor para todos os valores

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-009
**Sprint:** 04
**Depende de:** SPEC-028
**Referências:** RN02, RN25, D2, D14, Entidades (ConexaoCanva.selos)

## 1. Objetivo
Como analista, quero que Prioridade e Status saiam com a cor certa para todos os valores do Notion, para o quadro de entregas ficar completo.

## 2. Escopo
**Inclui:**
- Selos para os 10 valores: Crítica, Alta, Média, Baixa (prioridade); Entregue, Em homologação, Em andamento, Parado, Backlog (status); e vazio.
- Imagens novas de Crítica, Em homologação e Parado, no estilo das 7 atuais, geradas a partir dos selos que o PMO desenhou no modelo FUP do Canva (`DAHc_YYyfxc`, página 2): Crítica em vermelho com texto branco, Em homologação em azul-turquesa e Parado em cinza.
- Na primeira geração, os selos que faltam são enviados ao Canva e guardados em `ConexaoCanva.selos` (valor → imagem); depois são reaproveitados (hoje o cache é um arquivo local).
- Valor sem selo: usa o selo vazio e a tela de revisão avisa qual valor está sem cor.
- Cor nova = cadastrar a imagem do selo; o código não lista valores fixos.

**Não inclui:**
- Gerar o report (FTE-012). Cor do Prazo vencido.
- Tela para cadastrar selos (a imagem nova entra pela pasta de selos do projeto).

## 3. Regras de negócio
- RN02: Status e Prioridade copiados da fonte, sem LLM.
- RN25: valores de status e prioridade do quadro de entregas.
- D14: selos guardados junto da conexão do Canva (mesma conta).

## 4. Fluxo esperado
1. Ao gerar, a aplicação lista os valores de Status e Prioridade da Análise.
2. Para cada valor sem selo guardado na ConexaoCanva, envia a imagem ao Canva e guarda a referência.
3. Valor sem imagem cadastrada usa o selo vazio.
4. Na revisão da Análise, o analista vê o aviso "Sem cor no Canva: <valor>".

## 5. Dados
- Lê e altera `ConexaoCanva.selos` (já previsto em Entidades). Sem campo novo.

## 6. Critérios de aceite
- [x] [auto] Dado cada um dos 10 valores, quando a aplicação escolhe o selo, então usa a imagem daquele valor.
- [x] [auto] Dado um valor desconhecido (ex.: "Cancelado"), então usa o selo vazio e o valor aparece na lista de avisos.
- [x] [auto] Dado um selo já guardado, quando gera de novo, então não envia a imagem outra vez.
- [x] Dada a análise do Antifraude (Crítica, Em homologação), quando gerada, então as duas células saem coloridas. _Conferido em 15/12/2026: https://www.canva.com/design/DAHd1FJq-Mw/edit_

## 7. Requisitos não funcionais
- Respeitar o limite de chamadas por minuto do Canva ao enviar selos (um por vez).

## 8. Casos de borda
- ConexaoCanva reconectada com outra conta: selos guardados não valem; enviar de novo.
- Valor com grafia diferente (maiúsculas, acento): comparar sem diferenciar maiúsculas nem acentos. _Ajuste aprovado pelo PMO na implementação (15/12/2026): mantém o comportamento dos selos atuais ("Media" e "Média" usam o mesmo selo)._

## 9. Perguntas em aberto
N/A

_Registro:_
- Quem faz as 3 imagens novas (Crítica, Em homologação, Parado)? Recomendação: o PMO desenha no Canva no estilo das 7 atuais e a aplicação gera os arquivos a partir delas.
Resposta: sim, ja foi adicionada aqui: https://www.canva.com/design/DAHc_YYyfxc/JTIlpYz7lzCb18bWlr1zWg/edit os modelos
Resolvido: seção 2 (imagens novas a partir do modelo)
- Cores: Crítica, Em homologação e Parado. Recomendação: Crítica em vermelho escuro (acima de Alta), Em homologação em azul claro (entre Em andamento e Entregue), Parado em cinza escuro.
Resposta (no chat, 15/12/2026): "eu adicionei um link em uma das resposta, que é esse aqui https://www.canva.com/design/DAHc_YYyfxc/JTIlpYz7lzCb18bWlr1zWg/edit onde tem o modelo de como fica a prioridade critica e como fica outros dois status (Homologação e parado)"
Resolvido: seção 2 (cores conforme o modelo, página 2)
