# SPEC-020: Dados estruturados da análise, sem LLM

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-007
**Sprint:** 03
**Depende de:** SPEC-019
**Referências:** RN01, RN02, RN20, RN24, RN25, RN26, RN27, D3, D5, D13, artefato "Como estruturar o conteúdo de uma análise"

## 1. Objetivo
Como analista, quero que a parte fixa da análise (cabeçalho, roadmap, quadro de entregas, backlog e links) seja montada a partir do pacote do Notion sem LLM, para ter dados exatos e gastar tokens só com o texto.

## 2. Escopo
**Inclui:**
- Função em `lib/analise` que recebe o pacote guardado (SPEC-019) e devolve a parte estruturada do `conteudo`:
  - **Cabeçalho (D5):** projeto, analista, KRs, foco, prioridades, stakeholders e os 3 meses do trimestre.
  - **Roadmap (RN26):** cada épico como barra pelo início e fim do Prazo nos 3 meses do trimestre; épicos mais curtos primeiro; posição da data da geração. Épico sem início ou sem fim fica de fora da barra e marcado.
  - **Quadro de entregas (RN25):** todas as entregas do pacote com prioridade, status, prazo, replanejamento e data de entrega, ordenadas por status e depois por prioridade. Status atual (RN24).
  - **Backlog (RN27):** nomes dos épicos com status Backlog no Roadmap (a descrição é do redator, SPEC-021).
  - **Links:** página do trimestre e tabelas no Notion.
- Formato do `conteudo` em nova versão (`versao_formato` 2), com `roadmap`, `alertas` e os campos que os agentes preencherão vazios; a v1 continua legível e o preenchimento no Canva fica para a Sprint 04.
- Ajuste do pacote (SPEC-018) para trazer o status do épico só para identificar o backlog; ele continua fora do report (RN20).

**Não inclui:**
- Texto dos destaques, outras entregas, próximos passos e descrição do backlog (SPEC-021).
- Cores e regras visuais, como atraso em vermelho (Sprint 04).
- Gravar o resultado e a tela (SPEC-023).

## 3. Regras de negócio
- RN01, RN02: dados copiados da fonte; vazio marcado.
- RN20, RN24: status, prioridade e datas são da entrega; vale o status atual.
- RN25: ordem do quadro (Entregue, Em homologação, Em andamento, Parado, Backlog; depois Crítica, Alta, Média, Baixa).
- RN26: barras do roadmap pelo Prazo de-até, mais curtos primeiro, marca de hoje.
- RN27: backlog = épicos com status Backlog.

## 4. Fluxo esperado
1. A aplicação recebe o pacote guardado e a data da geração.
2. Monta cabeçalho, roadmap, quadro, backlog e links.
3. Devolve a parte estruturada para a geração (SPEC-023).

## 5. Dados
- Lê: Analise.pacote, Projeto (nome, analista), TrimestreProjeto (ano, trimestre, IDs).
- Não grava nada nesta spec.

## 6. Critérios de aceite
- [x] [auto] Dado entregas com status e prioridades misturados, quando monto o quadro, então a ordem segue a RN25; status fora da lista vai para o fim.
- [x] [auto] Dado épicos com prazos de tamanhos diferentes no Q4, quando monto o roadmap, então os mais curtos vêm primeiro e cada barra tem início e fim dentro de outubro a dezembro.
- [x] [auto] Dado um épico com Prazo sem fim, quando monto o roadmap, então ele fica fora das barras e aparece como vazio.
- [x] [auto] Dado épicos com status Backlog, quando monto o backlog, então só eles entram, pelo nome do Notion.
- [x] [auto] Dado o pacote, quando monto o cabeçalho, então KRs, foco, prioridades e stakeholders são cópia exata do pacote (RN02).
- [x] Dado o pacote do Antifraude, quando monto os dados, então o quadro e o roadmap batem com o Notion. _Conferido com o pacote real: 6 entregas na ordem da RN25, 3 barras (mais curta primeiro), épico do bureau (2027, status Backlog) fora das barras e no backlog._

## 7. Requisitos não funcionais
- Sem LLM e sem chamada ao Notion: roda em milissegundos.

## 8. Casos de borda
- Épico com prazo fora do trimestre: a barra é cortada nos limites do trimestre.
- Nenhuma entrega: quadro vazio, marcado.

## 9. Perguntas em aberto
N/A

_Registro:_
- O formato do Canva (v1) não tem roadmap. Recomendação: criar a versão 2 do `conteudo` com `roadmap` e `alertas`, mantendo a v1 legível; o preenchimento no Canva fica para a Sprint 04.
Resposta: sim, versão 2
Resolvido: seção 2 (formato do `conteudo`)
- A posição de "hoje" usa a data da geração ou a data de referência do ciclo? Recomendação: a data da geração (o report é "atualizado em").
Resposta: data de geração
Resolvido: seção 2 (roadmap) e seção 4 (passo 1)
