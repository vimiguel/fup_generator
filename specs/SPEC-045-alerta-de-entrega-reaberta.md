# SPEC-045: Alerta de entrega reaberta

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Origem:** FTE-017
**Sprint:** — (a FTE-017 não está em nenhuma sprint do Roadmap)
**Depende de:** SPEC-044, SPEC-038, SPEC-039, SPEC-040
**Referências:** RN39, RN46, RN48, D3, D13, prompt `agente-comparador`

## 1. Objetivo
Como analista, quero ser avisado quando uma entrega já comunicada como Entregue for reaberta, para tratar isso como risco antes da reunião.

## 2. Escopo
**Inclui:**
- A aplicação identifica as entregas reabertas: já comunicadas (RN46) e agora com outro status.
- O agente comparador recebe a lista das reabertas e a das já comunicadas, como descrito no prompt aprovado.
- Novo ponto de atenção "Entrega reaberta" na revisão da análise, contado na etiqueta da lista de projetos do ciclo.
- Se o agente não escrever o ponto de atenção de uma entrega reaberta, a aplicação acrescenta um texto padrão: "Já comunicada como Entregue; status atual: <status>".
- Entrega reaberta não aparece como entrega nova, mesmo que não estivesse na última FUP.
- Trazer do Notion o prompt atualizado do agente comparador (`/sincronizar prompts`), na mesma branch do código.

**Não inclui:**
- Mostrar o alerta no report do Canva (RN39).
- Explicar o motivo da reabertura quando ele não estiver nos dados.
- Mudar os prompts dos agentes de sinais, redator e revisor.

## 3. Regras de negócio
- RN48: entrega já comunicada que deixa de estar Entregue volta para a FUP e gera o ponto de atenção.
- RN46: define o que é "já comunicada".
- RN39: o ponto de atenção fica só no app.
- D3: quem identifica a reabertura é a aplicação; o agente só escreve o texto, e a aplicação garante que o alerta exista.

## 4. Fluxo esperado
1. Uma entrega comunicada como Entregue volta para "Em andamento" no Notion.
2. O analista gera a análise do projeto no ciclo seguinte.
3. A entrega volta para o quadro de entregas, com o status atual.
4. Na revisão, o analista vê o ponto de atenção "Entrega reaberta", com o nome da entrega e o status atual. Se o agente não o escreveu, aparece o texto padrão.

## 5. Dados
- Lê o histórico de entregas comunicadas (SPEC-044).
- Grava as entregas reabertas dentro de `comparacao` da Análise. Sem campo novo no banco e sem migração.

## 6. Critérios de aceite
- [x] [auto] Dada uma entrega já comunicada e agora Em andamento, quando a comparação é calculada, então ela está na lista de reabertas com o status atual.
- [x] [auto] Dada uma entrega comunicada na FUP 1, ausente da FUP 2 e reaberta na FUP 3, quando a comparação é calculada, então ela está em reabertas e não em entregas novas.
- [x] [auto] Dada uma entrega que nunca foi comunicada como Entregue, quando ela muda de status, então não é tratada como reaberta.
- [x] [auto] Dada uma resposta do comparador com o tipo "entrega reaberta", quando ela é conferida, então é aceita e a tela mostra o rótulo "Entrega reaberta".
- [x] [auto] Dada uma entrega reaberta sem ponto de atenção na resposta do comparador, quando a análise é gerada, então a aplicação acrescenta o ponto com o texto padrão; se o agente já o escreveu, não duplica.
- [x] [auto] Dada uma entrega reaberta que apareceu numa FUP finalizada e foi concluída de novo, quando o Notion é lido, então ela entra como Entregue.
- [x] Dada uma entrega reaberta num projeto de teste, quando a análise é gerada com o agente real, então o ponto de atenção aparece uma única vez e a entrega não é citada como avanço nem novidade.

## 7. Requisitos não funcionais
- Sem chamada de IA nova. O comparador recebe só duas listas curtas a mais.

## 8. Casos de borda
- Entrega reaberta e também atrasada ou parada: os dois pontos de atenção podem aparecer, porque são riscos diferentes.
- Entrega já comunicada que ficou sem status no Notion: tratada como reaberta, com "sem status" no texto.
- Entrega já comunicada que foi apagada do Notion: não é reaberta nem gera alerta.
- Análises antigas, sem a lista de reabertas: a tela abre normalmente.

## 9. Perguntas em aberto
N/A

_Registro:_
- **O que fazer se o agente deixar de escrever o ponto de atenção de uma entrega reaberta?** Recomendação: a aplicação acrescenta um texto padrão, por exemplo "Já comunicada como Entregue; status atual: Em andamento". Assim o alerta não depende só da IA.
Resposta: podemos seguir a recomendação
Resolvido: seções 2, 3, 4 e 6.

## 10. Ajustes durante a implementação
N/A
