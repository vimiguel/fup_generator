# SPEC-024: Ver a análise no formato do report

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-008
**Sprint:** 03
**Depende de:** SPEC-023
**Referências:** RN01, RN02, RN25, RN26, RN27, RN28, D3, D7, SPEC-005 (nomes dos campos do Canva), SPEC-010, SPEC-012, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero ver a análise gerada organizada como o report do Canva, sabendo onde cada texto vai cair, e ver alertas e campos vazios em destaque, para conferir com o Notion antes de aprovar, sem gerar o Canva.

## 2. Escopo
**Inclui:**
- No painel do projeto do ciclo, com a análise gerada ("Para revisar" ou "Aprovada"): o conteúdo gravado (`conteudo` v2), na ordem do report, reaproveitando o padrão visual (SPEC-010) e a tela de revisão (SPEC-012).
- Cada bloco com o destino no modelo do Canva, pelos nomes da SPEC-005: cabeçalho (PROJETO_NOME, ATUALIZACAO, KRS, FOCO, PRIORIDADES, STAKEHOLDERS, MES_1 a MES_3), quadro de entregas (E1 a E5, com as colunas), DESTAQUES, OUTRAS_ENTREGAS, PROXIMOS_PASSOS, BACKLOG e LINKS. Ex.: "Destaque 1 → bloco Destaques, linha 1".
- Mais de 5 entregas: todas aparecem; da 6ª em diante, marcadas "sem linha no modelo atual — ajuste do layout na Sprint 04". Nada é cortado.
- Prévia do roadmap: barras dos épicos nos 3 meses do trimestre, em cascata (RN26), com a marca de hoje; épicos sem prazo completo listados à parte. Destino: "Roadmap (campo criado no modelo na Sprint 04)".
- Quadro de entregas na ordem da FUP (RN25), como está gravado.
- Em destaque, no topo do painel: os alertas (`conteudo.alertas`) e o que veio vazio do Notion (`pacote.vazios`), marcados "Só para conferência — não vai para o report".
- Separação visível entre o que vai para o Canva (com o destino de cada texto) e o que é só da tela de revisão (alertas, vazios e, na SPEC-025, a revisão), para o analista nunca ter dúvida do que o C-level vai ler.

**Não inclui:**
- Resultado do agente revisor e da conferência (SPEC-025); aprovar e desfazer (SPEC-026).
- Editar o texto na tela (Visão); gerar o Canva e as cores do report (Sprint 04); comparar com a FUP anterior (Sprint 05).

## 3. Regras de negócio
- RN02: cabeçalho, quadro, roadmap e backlog vêm como gravados (sem LLM).
- RN25, RN26, RN27: ordem do quadro, roadmap em barras e backlog.
- RN01: campo vazio aparece sinalizado, nunca preenchido.

## 4. Fluxo esperado
1. Analista abre o ciclo e clica num projeto "Para revisar".
2. Vê, no painel, os alertas e vazios no topo e, abaixo, a análise bloco a bloco com o destino no Canva.

## 5. Dados
- Lê: Analise (`conteudo`, `pacote`) do projeto no ciclo. Não grava nada.

## 6. Critérios de aceite
- [x] [auto] Dado um conteúdo v2 gravado, quando monto a prévia, então cada bloco traz o nome do campo do Canva e a posição (ex.: destaque 2 → DESTAQUES, linha 2; entrega 3 → E3).
- [x] [auto] Dado um campo vazio (ex.: foco), quando monto a prévia, então ele aparece marcado como vazio, não com "-".
- [x] [auto] Dado um pacote com vazios e um conteúdo com alertas, quando monto a prévia, então os dois aparecem na lista em destaque, marcados "não vai para o report" e sem destino no Canva.
- [x] [auto] Dado um roadmap gravado, quando monto a prévia, então as barras saem na ordem gravada, com início, fim, a marca de hoje e o destino "Roadmap (Sprint 04)".
- [x] [auto] Dado 7 entregas, quando monto a prévia, então as 7 aparecem; E1 a E5 com destino e a 6ª e a 7ª marcadas "sem linha no modelo atual".
- [ ] Dado o Antifraude gerado, quando abro o painel, então confiro bloco a bloco com o Notion. _Prévia gerada em 12/12/2026 (`previa-antifraude.md`, fora do git) para o PMO conferir com o Notion; a tela não foi aberta no navegador._

## 7. Requisitos não funcionais
- Só leitura; abre sem chamar o Notion nem a IA.

## 8. Casos de borda
- Análise "Notion lido" (sem texto): continua o painel atual, com o botão de gerar.
- Conteúdo v1 (antigo, sem roadmap e alertas): mostra o que existe e avisa que a análise é de formato antigo.

## 9. Perguntas em aberto
N/A

_Registro:_
- O modelo do Canva tem 5 linhas de entregas (SPEC-005, LINHAS_ENTREGAS). Com mais de 5, a FTE-008 diz que o Canva não pode limitar o número. Recomendação: mostrar todas; da 6ª em diante, marcar "sem linha no modelo atual — ajuste do layout na Sprint 04". Nada é cortado.
Resposta: aprovado, segue a recomendação
Resolvido: seção 2 e 5º critério
- O roadmap terá campo no modelo do Canva (PMO, 12/12/2026), mas o modelo atual da SPEC-005 ainda não tem esse campo. Recomendação: mostrar a prévia na tela com o destino "Roadmap (campo criado no modelo na Sprint 04)".
Resposta:aceito, seguiremos a recomandação
Resolvido: seção 2 (prévia do roadmap) e 4º critério
- Alertas são avisos para o analista, escritos pelo redator a partir dos sinais. Eles vão para o report do Canva ou ficam só na tela de revisão? Recomendação: só na tela de revisão, como lista de conferência do analista.
Resposta (conversa de 12/12/2026): "isso mesmo, eles ficam só na tela, não vão pro canva, mas precisamos deixar claro para o analista o que vai para o canva e para onde vai" aprovado
Resolvido: seção 2 (alertas marcados e separação visível) e 3º critério
