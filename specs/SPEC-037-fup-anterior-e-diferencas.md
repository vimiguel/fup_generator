# SPEC-037: Achar a FUP anterior e calcular o que mudou

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-013
**Sprint:** 05
**Depende de:** N/A
**Referências:** RN03, RN19, RN21, RN29, RN37, RN38, RN39, RN41, D3, D6, D7, Entidades (`Analise.analise_anterior_id`, `Analise.comparacao`)

## 1. Objetivo
Como analista, quero que a aplicação ache sozinha a última FUP do projeto e calcule o que mudou desde ela, para os pontos de atenção não dependerem da minha memória. Na primeira FUP do projeto, quero gerar a análise normalmente, sem comparação.

## 2. Escopo
**Inclui:**
- Ao gerar a análise, buscar a **FUP anterior** (RN37, RN38): a Análise aprovada do mesmo Projeto no último Ciclo **finalizado** em que ele teve Análise aprovada, com o mesmo Trimestre (RN19) do ciclo atual. "Último" é pela data de referência do ciclo.
- **Período da análise (RN41):** com FUP anterior, a leitura do Notion começa na data de aprovação dela, mesmo havendo aprovação mais recente em ciclo aberto; sem FUP anterior, segue a RN03.
- Calcular as **diferenças sem LLM** (D3) entre o `pacote` da FUP anterior e o atual:
  - entregas novas e que saíram;
  - mudanças de status (de → para);
  - mudanças de prazo vigente (replanejado ou prazo), com `replanejou_de_novo` quando a FUP anterior já tinha replanejamento e a data mudou outra vez;
  - épicos novos, que saíram e com prazo alterado;
  - entregas não entregues sem card no período (`entregas_sem_card`);
  - `sem_atualizacao_no_notion`: nenhum card no período e nenhuma diferença nas entregas e épicos.
- Gravar `analise_anterior_id` e `comparacao` (com a FUP anterior usada e as diferenças) junto com a análise, na mesma transação; gerar de novo recalcula (RN29, RN39).
- Sem FUP anterior: `analise_anterior_id` vazio e `comparacao` marca "primeira FUP".
- Migração do banco (2 campos na Análise) e checagens com banco.

**Não inclui:**
- O texto do agente comparador (SPEC-038) e a tela (FTE-014).
- Comparar com mais de uma FUP anterior; comparação no report do Canva (RN39).

## 3. Regras de negócio
- RN37, RN38: qual é a FUP anterior. RN41 (complementa a RN03): início do período. RN21: mudanças pela data de edição do Notion. RN29: gerar de novo substitui. RN39: nada vai para o Canva. D3: diferença é cálculo da aplicação.

## 4. Fluxo esperado
1. O analista gera a análise de um projeto no ciclo.
2. A aplicação acha a FUP anterior (ou conclui que é a primeira FUP).
3. A aplicação compara os dois pacotes e grava as diferenças com a análise.

## 5. Dados
- `Analise.analise_anterior_id` (opcional, aponta para outra Análise; se ela for apagada, fica vazio).
- `Analise.comparacao` (JSON): `primeira_fup`, `fup_anterior` (id, ciclo, data de referência), `diferencas`, `texto` (vazio até a SPEC-038).
- A migração não pode apagar o índice `analise_uma_aprovada_por_projeto_ciclo`.

## 6. Critérios de aceite
- [x] [auto] FUP anterior: ignora ciclos abertos; pula ciclos finalizados em que o projeto não esteve; ignora outro trimestre (`testar:completo`).
- [x] [auto] Sem FUP anterior: análise gerada, `primeira_fup` verdadeiro.
- [x] [auto] Dado FUP anterior aprovada em 01/12 (ciclo finalizado) e outra aprovação em 08/12 (ciclo aberto), quando o Notion é lido, então o período começa em 01/12; sem FUP anterior, começa pela RN03.
- [x] [auto] Dados dois ciclos finalizados com o projeto, quando a FUP anterior é buscada, então vale o de data de referência mais recente.
- [x] [auto] Diferenças: entrega nova, entrega que saiu, status alterado, prazo alterado, replanejou de novo, épico alterado, sem card, sem atualização.
- [x] Teste com os dados de teste (base = ciclo de 16/12, 16/12/2026, ciclo de teste 31/12 sem IA): Onboarding com 2 mudanças de status; Cobrança com `replanejou_de_novo` na Retentativa e prazo alterado na Visa; App do Cliente com entrega nova e Teleconsulta → Parado; Antifraude com `sem_atualizacao_no_notion`.

## 7. Requisitos não funcionais
- Sem chamada de LLM e sem nova leitura do Notion: usa os pacotes já guardados.

## 8. Casos de borda
- FUP anterior com pacote no formato v1 (sem `no_backlog`): compara entregas e épicos normalmente.
- Entrega renomeada no Notion aparece como uma que saiu e uma nova (comparação pelo nome).
- Ciclo finalizado com data de referência posterior à do ciclo atual não conta.

## 9. Perguntas em aberto
N/A

_Registro:_
- O período da análise (RN03) começa na última análise aprovada **de qualquer ciclo**, inclusive aberto; a FUP anterior (RN37) só conta ciclo finalizado. Se houver aprovação num ciclo aberto depois da FUP anterior, mudanças entre as duas ficam fora do período. Recomendação: o período passa a começar na aprovação da FUP anterior (nova RN41, substitui a parte de RN03 sobre o início); sem FUP anterior, segue a semana corrente.
Resposta: seguiremos a recomendação
Resposta (PMO no chat, 16/12/2026, ajusta a anterior): gravar com o ajuste: sem FUP anterior, vale a RN03 (e não só a semana corrente). Registrada no Notion como RN41.
Resolvido: RN41 registrada no Notion e sincronizada; seções 2, 3 e 6
- "Mais recente" entre ciclos finalizados: pela data de referência do ciclo ou pela data de fechamento? Recomendação: pela data de referência.
Resposta: data de referência
Resolvido: seções 2 e 6
