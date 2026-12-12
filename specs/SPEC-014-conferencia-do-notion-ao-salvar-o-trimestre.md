# SPEC-014: Conferência do Notion ao salvar o trimestre

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-004
**Sprint:** 03
**Depende de:** SPEC-013
**Referências:** RN07, RN17, D2, D4, D12

## 1. Objetivo
Como analista, quero ser avisado ao salvar um trimestre se a integração não acessa um link ou se as tabelas de Evoluções e de Entregas não têm os campos esperados, para corrigir o Notion antes de gerar a FUP.

## 2. Escopo
**Inclui:**
- Módulo de leitura do Notion isolado em `lib/notion` (D2), só leitura, usando a API do Notion com a chave `NOTION_API_KEY`. Sem biblioteca nova.
- Ao salvar um trimestre (novo ou edição, mesmo sem mudar nenhum link), depois da validação da SPEC-013, a aplicação confere:
  - **Acesso:** a página e as tabelas de Stakeholders, Roadmap e Evoluções podem ser lidas pela integração.
  - **Tipo:** os links de Stakeholders, Roadmap e Evoluções são tabelas, não páginas.
  - **Campos de Evoluções:** Entrega (vínculo), Semana e Mês.
  - **Entregas:** a tabela é encontrada pelo vínculo "Entrega" de Evoluções (D4) e tem Status, Prioridade, Prazo, Replanejado para e Data de entrega.
- Mensagens claras no campo do link com problema; nada é salvo enquanto houver erro (RN07, RN17).
- `NOTION_API_KEY` no `.env.example` e na Vercel (Production e Preview).

**Não inclui:**
- Ler o conteúdo para montar a FUP (FTE-006).
- Conferir os campos do Roadmap e de Stakeholders (lidos e marcados como vazios na FTE-006).
- Conferir os trimestres já salvos em lote, sem o analista salvar de novo.

## 3. Regras de negócio
- RN17: link sem acesso é recusado com mensagem que diz qual página conectar à integração "Conexão projeto FUP"; campo faltando é indicado pelo nome.
- RN07: nada é salvo enquanto houver erro.

## 4. Fluxo esperado
1. Analista preenche o trimestre e clica em salvar; a tela mostra "Conferindo o Notion…".
2. Tudo certo: o trimestre é salvo e aparece na lista.
3. Página sem acesso: no campo, "A integração não acessa esta página. No Notion, abra a página, clique em … > Conexões e escolha Conexão projeto FUP."
4. Link de tabela que aponta para uma página: "Este link é de uma página, não de uma tabela."
5. Campo faltando: no campo de Evoluções, "Falta o campo Semana na tabela de Evoluções" (ou "na tabela de Entregas").
6. Notion fora do ar ou lento: aviso geral "Não foi possível falar com o Notion. Tente de novo em instantes." Nada é salvo.

## 5. Dados
- N/A. Só leitura do Notion; nada novo no banco.

## 6. Critérios de aceite
- [x] [auto] Dado respostas simuladas do Notion com tudo certo, quando confiro, então o resultado é ok.
- [x] [auto] Dado "não encontrado" para um dos 4 IDs, quando confiro, então o erro aparece no campo daquele link com a orientação de conectar a página.
- [x] [auto] Dado a tabela de Evoluções sem "Semana", ou a de Entregas sem "Data de entrega", quando confiro, então o erro cita o campo e a tabela.
- [x] [auto] Dado a tabela de Entregas sem "Prioridade", quando confiro, então o erro cita o campo e a tabela.
- [x] [auto] Dado um trimestre salvo cuja página perdeu a conexão, quando salvo a edição sem mudar links, então vejo a orientação de conectar.
- [x] [auto] Dado erro de rede ou demora acima do limite, quando confiro, então recebo o aviso geral e nada é salvo.
- [x] [auto] Dado `NOTION_API_KEY` ausente, quando confiro, então recebo um erro de configuração claro, sem expor valores.
- [x] Dado os 4 projetos de teste, quando salvo o trimestre de cada um com os links reais, então todos passam. _(Conferência real contra o Notion: 4 de 4 ok, de 4 a 5 s cada; tela não aberta no navegador.)_
- [x] Dado uma página de teste não conectada à integração, quando salvo, então vejo a orientação de conectar. _(Conferência real com a página Q2-PIX, não conectada: mensagem de conectar no campo da página.)_

## 7. Requisitos não funcionais
- A chave nunca aparece em tela, log ou mensagem.
- Conferência em poucos segundos: cerca de 6 chamadas, respeitando o limite de 3 por segundo do Notion.
- Testes automáticos sem internet (respostas do Notion simuladas), para rodar em `testar`.

## 8. Casos de borda
- Tabela de Evoluções vazia: aceita (RN14). Só os campos são conferidos.
- Evoluções com o vínculo "Entrega" apontando para uma tabela sem acesso: erro no campo de Evoluções pedindo para conectar a página onde está a tabela de Entregas.
- Campo com o nome certo mas tipo errado (ex.: Prazo como texto): tratado como campo faltando, com o tipo esperado na mensagem.
- Campo com espaço sobrando no nome (ex.: "Status "): tratado como faltando.

## 9. Perguntas em aberto
N/A

_Registro:_
- A tabela de Entregas também deve ter Prioridade conferida? A feature lista só Status, Prazo, Replanejado para e Data de entrega, mas a RN20 diz que a prioridade pertence à Entrega. Recomendação: sim, conferir Prioridade também.
Resposta: sim, conferir prioridade também
Resolvido: seção 2 (campos de Entregas) e seção 6 (critério novo)
- A conferência roda também na edição, mesmo sem mudar nenhum link? Recomendação: sim, é rápida e pega uma conexão removida no Notion.
Resposta: Sim
Resolvido: seção 2 (quando confere) e seção 6 (critério novo)
