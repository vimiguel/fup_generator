# SPEC-023: Gerar a análise no ciclo

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-007
**Sprint:** 03
**Depende de:** SPEC-022
**Referências:** RN01, RN19, RN29, RN31, D7, D11, D13, Miro (frame "Gerar a primeira análise para um projeto")

## 1. Objetivo
Como analista, quero gerar a análise executiva de um projeto do ciclo, ou de todos de uma vez, acompanhando as etapas, para receber rascunhos prontos para revisar sem esperar um projeto depois do outro.

## 2. Escopo
**Inclui:**
- **Botão por projeto** "Gerar análise", no painel do projeto do ciclo aberto, com o Notion lido. Gera só aquele projeto; se ele já tem rascunho gerado, gera de novo e substitui (RN29). Serve para quando um Notion foi atualizado e os outros não.
- **Botão no ciclo** "Gerar todas as análises": gera, ao mesmo tempo, só os projetos do ciclo que ainda não têm análise gerada (RN31). Projeto com análise já gerada ou aprovada é mantido. Projeto sem o Notion lido: a aplicação lê o Notion antes de gerar (mesma leitura da SPEC-019). Projeto com o Notion já lido: usa o pacote guardado, sem ler de novo (para atualizar, "Ler o Notion de novo" no projeto). O botão do projeto continua exigindo o Notion lido antes.
- Paralelo: uma geração por projeto, disparada pela tela ao mesmo tempo; cada uma é uma requisição própria, com tempo máximo de 300 s (plano Hobby da Vercel, D11). Erro em um projeto não afeta os outros.
- Cada geração junta as etapas: dados estruturados (SPEC-020), sinais e redator (SPEC-021), revisor e conferência (SPEC-022).
- Progresso por etapas na tela, por projeto: "Lendo o Notion" (só no "Gerar todas", para quem não tinha leitura), "Montando os dados", "Analisando as entregas", "Escrevendo", "Revisando".
- Grava `conteudo` (v2) e `revisao` no rascunho, numa transação; o projeto passa a "Para revisar".
- Erro ou tempo esgotado em qualquer etapa: nada é gravado (RN01); aviso "A geração passou do tempo limite. Gere de novo." (ou o erro da etapa); botão liberado; o pacote continua guardado.
- Registro de tokens e tempo de cada etapa dentro do `revisao` (campo `custo`), sem tabela nova (D13).
- Raciocínio do revisor configurável; teste do Antifraude com raciocínio médio, comparado com a revisão de 12/12 (`revisao-antifraude.md`). Se a qualidade se mantiver, o médio vira o padrão.

**Não inclui:**
- Tela de revisão com o conteúdo e aprovar (FTE-008).
- Fila em segundo plano: a geração roda enquanto a tela está aberta.

## 3. Regras de negócio
- RN01: falha sem texto parcial.
- RN19: usa o trimestre do ciclo (já no pacote).
- RN29: gerar de novo (botão do projeto) substitui o rascunho.
- **RN31:** "Gerar todas as análises" gera só os projetos do ciclo sem análise gerada; os que já têm análise gerada ou aprovada são mantidos. Para gerar de novo um projeto, usa-se o botão do projeto. Análise aprovada nunca é gerada de novo.

## 4. Fluxo esperado
1. Analista abre o ciclo e clica em "Gerar todas as análises" (ou em "Gerar análise" de um projeto).
2. Vê as etapas avançando em cada projeto, ao mesmo tempo.
3. Ao fim, cada projeto aparece como "Para revisar"; o que falhou mostra o aviso e o seu botão.

## 5. Dados
- Atualiza: Analise (conteudo, revisao, versao_formato) do rascunho do projeto no ciclo.
- Altera o schema: campo `revisao` (JSON) da Análise, já previsto em `docs/entidades.md`.

## 6. Critérios de aceite
- [x] [auto] Dado um rascunho só com o pacote e o modelo simulado, quando gero, então o rascunho ganha `conteudo` e `revisao` (com `custo`) e o projeto passa a "Para revisar".
- [x] [auto] Dado um rascunho já gerado, quando gero de novo pelo botão do projeto, então o conteúdo é substituído e continua 1 Análise.
- [x] [auto] Dado um ciclo com 1 projeto já gerado, 1 aprovado e 2 sem análise gerada, quando clico em "Gerar todas", então só os 2 são gerados e os outros ficam iguais (RN31).
- [x] [auto] Dado um ciclo com 1 projeto sem o Notion lido e 1 com o Notion lido, quando clico em "Gerar todas", então o primeiro tem o Notion lido e gerado, e o segundo é gerado com o pacote guardado, sem nova leitura.
- [x] [auto] Dado falha de um agente em um projeto, quando gero todas, então nada muda no rascunho desse projeto, ele mostra o aviso e os outros são gerados.
- [x] [auto] Dado projeto sem pacote, ciclo finalizado ou análise aprovada, quando gero pelo botão do projeto, então nada é gravado, com aviso.
- [ ] Dado os 4 projetos de teste com Notion lido, quando clico em "Gerar todas", então vejo as etapas de cada um e, em até ~3,5 min, todos ficam "Para revisar"; tempo e tokens ficam registrados. _Rodada de 12/12/2026 (`geracao-ciclo.md`, fora do git): os 4 gerados e com tempo e tokens registrados, mas o ciclo levou 257 s (não 3,5 min): com o revisor em raciocínio alto, o Onboarding chegou a 256 s, perto do limite de 300 s. Aguarda a decisão do PMO sobre o raciocínio do revisor._
- [ ] Dado o Antifraude, quando reviso com raciocínio médio, então o PMO compara com a revisão de 12/12 e decide o padrão. _Feito em 12/12/2026 (`geracao-ciclo.md`): alto 92 s × médio 25 s, 11 ajustes em ambos, os mesmos pontos de criticidade alta. Aguarda a decisão do PMO._

## 7. Requisitos não funcionais
- Cada geração dentro de 300 s (D11); 4 projetos juntos: ~3 a 3,5 min no total, não a soma.
- Botões travados enquanto geram.

## 8. Casos de borda
- Dois cliques ao mesmo tempo no mesmo projeto: uma geração por vez por projeto no ciclo.
- "Gerar todas" sem nenhum projeto pendente: aviso "Todos os projetos já têm análise gerada." e nada roda.
- O analista fecha a tela no meio: cada geração termina ou falha sem deixar texto parcial.

## 9. Perguntas em aberto
N/A

_Registro:_
- O limite de tempo da Vercel no plano atual (D11) não está nos docs. Recomendação: medir na primeira rodada; se passar, dividir a geração em etapas chamadas pela tela.
Resposta: sim, seguiremos a recomendação
Resolvido: medido em 12/12/2026 (~2,5 min por projeto); plano Hobby = 300 s por requisição; seções 2 e 7
- Onde registrar tokens e tempo? Recomendação: dentro do `revisao` (campo `custo`), sem tabela nova.
Resposta: aceito, seguiremos assim
Resolvido: seção 2 e 1º critério
- Como gerar vários projetos do ciclo? Recomendação: uma geração por projeto, disparada em paralelo pela tela, com tempo máximo de 300 s; 4 projetos levam ~3 a 3,5 min no total, não 12.
Resposta (conversa de 12/12/2026): "Prefiro que tenha ambos, um por projeto e um que gere de todos"; ao gerar todos, opção A: não gera de novo o que já foi gerado.
Resolvido: seções 2, 3 (RN31), 4, 6 e 7
- Testar o revisor em raciocínio médio para ganhar folga de tempo?
Resposta: Resposta, pode testar com o raciocinio médio
Resolvido: seção 2 e último critério
- Passou do tempo: o que a tela mostra?
Resposta: Resposta, aprovado, segue a recomendação
Resolvido: seção 2 (aviso, nada gravado, botão liberado)
- O plano Hobby da Vercel costuma ser reservado a uso pessoal e não comercial.
Resposta: ok, seguiremos assim
Resolvido: fica com o PMO conferir os termos; não bloqueia
- RN31 e o botão "Gerar todas as análises" mudam o escopo da FTE-007. Recomendação: atualizar a FTE-007 e registrar a RN31 em Regras de negócio no Notion; você roda `/sincronizar regras` antes do `/aprovar`.
Resposta: ok
Resolvido: FTE-007 atualizada e RN31 sincronizada em `docs/regras-de-negocio.md` (12/12/2026); seção 3 sem "proposta"
- "Gerar todas" pega projeto sem o Notion lido? Recomendação: sim; para esses, a aplicação lê o Notion antes de gerar (mesma leitura da SPEC-019). O botão do projeto continua exigindo o Notion lido antes.
Resposta: Sim, sigo a recomendação
Resolvido: seção 2 (botão no ciclo e etapa "Lendo o Notion") e 4º critério
- Para os projetos que vai gerar, "Gerar todas" lê o Notion de novo, mesmo se já estiver lido? Recomendação: não; usa o pacote guardado.
Resposta: Nãp, sigo a recomendação
Resolvido: seção 2 (botão no ciclo) e 4º critério
