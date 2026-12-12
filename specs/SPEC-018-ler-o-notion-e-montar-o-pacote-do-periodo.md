# SPEC-018: Ler o Notion do trimestre e montar o pacote do período

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-006
**Sprint:** 03
**Depende de:** SPEC-014
**Referências:** RN01, RN02, RN03, RN20, RN21, D3, D4, D5, D6, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero que a aplicação busque sozinha as informações do Notion do trimestre do projeto, para não copiar nada à mão e para os agentes receberem um pacote pequeno e padronizado.

## 2. Escopo
**Inclui:**
- Módulo de leitura em `lib/notion` (D2), só leitura, pela API, a partir dos IDs do Trimestre do projeto, sem LLM (D3):
  - **Cabeçalho (D5):** KRs, Foco e Prioridades da seção Direcionadores da página.
  - **Stakeholders:** papel e nome, da tabela de Stakeholders.
  - **Épicos (Roadmap):** nome, prazo de-até, prioridade, replanejamento e data de entrega. O status do épico não entra (RN20).
  - **Entregas:** encontradas pelo vínculo da tabela de Evoluções (D4), com nome, épico, status, prioridade, prazo, replanejado para e data de entrega (RN20).
  - **Cards do período:** cards de Evoluções editados no período, pela data de edição do Notion (RN21), com título, entrega, semana, mês, data de edição e o texto (Evolução e Visão de futuro).
- Toda entrega ainda não entregue entra no pacote, mesmo sem card no período (RN21).
- Campo vazio ou não encontrado fica marcado no pacote como vazio, com o nome do campo (RN01).
- Pacote em formato fixo (JSON com versão), pronto para ser guardado (SPEC-019) e lido pelos agentes (FTE-007).
- Consulta direta às tabelas do trimestre, sem depender da busca do Notion (risco da seção 9 da feature).

**Não inclui:**
- Guardar o pacote e mostrar avisos na tela (SPEC-019).
- Texto executivo e julgamento de atraso (FTE-007, RN23).
- Comparar com a análise anterior (Sprint 05); avisos automáticos do Notion (webhooks).

## 3. Regras de negócio
- RN01: nada é inventado; campo sem informação fica vazio e marcado.
- RN02: status, prazos, prioridades e stakeholders são copiados da fonte.
- RN03: o período começa na última análise aprovada do projeto e termina na geração; sem anterior, a semana corrente, de segunda-feira da semana da geração até a data da geração.
- RN20: status, prioridade, prazo, replanejamento e data de entrega pertencem à Entrega; o status do épico não vai para a FUP.
- RN21: "mudou no período" usa a data de edição do Notion; toda entrega não entregue entra.

## 4. Fluxo esperado
1. A aplicação recebe o trimestre do projeto e o período (só a aplicação lê o Notion; nenhum LLM nesta etapa).
2. Lê página, Stakeholders, Roadmap, Evoluções e Entregas.
3. Devolve o pacote com o que foi lido e a lista do que veio vazio.

## 5. Dados
- Lê só do Notion. Nada é gravado nesta spec.
- Formato do pacote: `versao`, `periodo`, `cabecalho`, `stakeholders`, `epicos`, `entregas` (cada uma com os seus cards do período) e `vazios`.

## 6. Critérios de aceite
- [x] [auto] Dado respostas simuladas do Notion completas, quando monto o pacote, então ele traz cabeçalho, stakeholders, épicos, entregas e cards, sem vazios.
- [x] [auto] Dado um card editado antes do início do período, quando monto o pacote, então ele não entra; editado dentro do período, entra.
- [x] [auto] Dado uma entrega "Em andamento" sem card no período, quando monto o pacote, então ela entra sem cards; uma "Entregue" sem card no período não entra.
- [x] [auto] Dado um épico, quando monto o pacote, então ele não traz o status do épico.
- [x] [auto] Dado a seção Direcionadores ausente ou uma entrega sem prazo, quando monto o pacote, então o campo fica vazio e aparece em `vazios` com o nome.
- [x] [auto] Dado Notion fora do ar ou chave ausente, quando monto o pacote, então recebo o erro de conexão ou de configuração, sem pacote parcial.
- [ ] Dado os 4 projetos de teste, quando monto o pacote de cada um, então sai em poucos segundos e bate com o que está no Notion. _Parcial: os 4 batem com o Notion (cabeçalho, 7 stakeholders, 4 épicos, entregas e cards), mas a leitura leva 15 a 18 s por projeto, o mínimo no limite de ~3 chamadas/s com um card por chamada._

## 7. Requisitos não funcionais
- Respeita o limite de ~3 chamadas por segundo do Notion; leitura de um projeto em poucos segundos.
- A chave nunca aparece em tela, log ou mensagem. Testes sem internet (respostas simuladas).

## 8. Casos de borda
- Tabela de Evoluções vazia: pacote só com as entregas não entregues.
- Card sem entrega: entra numa lista à parte, marcado em `vazios`.
- Tabela com mais de 100 linhas: lida em páginas, sem perder linhas.
- Texto do card muito longo: entra inteiro; o corte, se houver, é decisão da FTE-007.

## 9. Perguntas em aberto
N/A

_Registro:_
- O Miro diz "Aplicação e LLM buscam a página do Notion"; a feature, a D3 e a D4 dizem que só a aplicação lê, sem LLM. Recomendação: seguir a feature (só a aplicação lê) e atualizar o frame do Miro.
Resposta: isso mesmo, só a aplicação lê
Resolvido: seção 2 (já sem LLM) e seção 4 (passo 1)
- "Semana corrente" (RN03, sem análise anterior): de segunda-feira da semana da geração até a data da geração? Recomendação: sim, de segunda até hoje.
Resposta: sim, de segunda até hoje, conforme a recomendação 
Resolvido: seção 3 (RN03)
