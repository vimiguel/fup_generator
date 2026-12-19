# SPEC-043: Acesso ao report de ciclo fechado

> Meta: caber em até 1 página. Seção sem conteúdo? Escreva "N/A".

**Status:** implementada
**Feature:** FTE-016
**Sprint:** — (a FTE-016 ainda não está em nenhuma sprint do Roadmap)
**Depende de:** SPEC-035
**Referências:** RN11, RN34, SPEC-016, SPEC-035, feedback "Acesso ao report do Canva depois de fechar o ciclo" (16/12/2026)

## 1. Objetivo
Como quem gera a FUP, quero abrir o report de um ciclo fechado direto da lista de ciclos, para reenviar ou consultar sem procurar no Canva.
Como quem gera a FUP, quero que "Ver análises" de um ciclo fechado me leve à tela de ciclo fechado, para ver o resultado do ciclo e o report.

## 2. Escopo
**Inclui:**
- Lista de ciclos (`/ciclos`): o "Abrir no Canva" de um ciclo fechado abre o link do report (`canva_link`) em nova aba quando ele existe. O botão deixa claro que abre o Canva: ícone de link externo (↗) no rótulo e dica "Abre o report no Canva, em nova aba". O mesmo vale para o botão da tela de ciclo fechado.
- Ciclo fechado sem link (fechado antes da SPEC-035, como o de 12/12/2026): o botão fica desligado e mostra o motivo "Report não encontrado".
- Lista de ciclos: "Ver análises" (nome mantido) de um ciclo fechado leva à tela de ciclo fechado (`/ciclos/<id>/fechado`).
- Tela do ciclo (`/ciclos/<id>`) de um ciclo fechado redireciona para a tela de ciclo fechado (links antigos ou salvos).

**Não inclui:**
- Reabrir ciclo fechado (RN11).
- Gerar report para ciclos antigos que não têm link.

## 3. Regras de negócio
- RN11: Ciclo de FUP finalizado não é reaberto.
- RN34: o report do ciclo é um único design no Canva; o ciclo só é finalizado com o report gerado.
- Nenhuma regra nova.

## 4. Fluxo esperado
1. Usuário abre Ciclos de FUP.
2. Num ciclo fechado com report, clica "Abrir no Canva": o report abre numa nova aba.
3. Num ciclo fechado sem report, vê o botão desligado com o motivo "Report não encontrado".
4. Clica "Ver análises": vai para a tela de ciclo fechado, que já tem o "Abrir no Canva" (SPEC-035).
5. Abre um link antigo `/ciclos/<id>` de um ciclo fechado: é levado à tela de ciclo fechado.

## 5. Dados
- Lê `CicloFUP.canva_link` (já existe). Nada é criado ou alterado. Sem migração.

## 6. Critérios de aceite
- [x] [auto] Dado um ciclo finalizado com `canva_link`, quando a lista de ciclos é montada, então o "Abrir no Canva" aponta para esse link, em nova aba, com o ícone ↗ e a dica "Abre o report no Canva, em nova aba".
- [x] [auto] Dado um ciclo finalizado sem `canva_link`, quando a lista é montada, então o botão fica desligado com o motivo "Report não encontrado".
- [x] [auto] Dado um ciclo finalizado, quando a lista é montada, então "Ver análises" aponta para `/ciclos/<id>/fechado`.
- [x] Dado um ciclo finalizado, quando se abre `/ciclos/<id>`, então a página redireciona para `/ciclos/<id>/fechado`.
- [x] Na tela de ciclo fechado, o "Abrir no Canva" tem o mesmo ícone ↗ e a mesma dica.
- [x] Ciclo aberto continua sem "Abrir no Canva" na lista e com "Abrir ciclo" levando a `/ciclos/<id>`.
- [ ] Em produção, o ciclo de 12/12/2026 mostra "Report não encontrado" e um ciclo fechado depois da SPEC-035 abre o report. _(conferir após o deploy; no banco de desenvolvimento não há ciclo fechado sem link)_

## 7. Requisitos não funcionais
- Link externo abre com `rel="noopener noreferrer"`, como na tela de ciclo fechado.
- A lista continua exigindo usuário logado (D16).

## 8. Casos de borda
- Link do report apagado por aprovação desfeita (RN35): só acontece com ciclo aberto; na lista, ciclo aberto não mostra o botão.
- Ciclo excluído ou id inválido na tela de ciclo fechado: já volta à lista com "Ciclo não encontrado" (SPEC-016).

## 9. Perguntas em aberto
N/A

_Registro:_
- **Nome do botão "Ver análises":** a tela de ciclo fechado mostra o report e o "O que mudou" de cada projeto, não as análises completas. Manter o nome? Recomendação: manter "Ver análises", como no feedback.
Resposta: Pode mandar o "ver analises", mas o botão que leva ao Canva precisa deixar claro que ao clicar, o link do canva será aberto
Resolvido: seção 2 (nome mantido; ícone ↗ e dica no "Abrir no Canva" da lista e da tela de ciclo fechado) e seção 6.

- **Links antigos para `/ciclos/<id>` de ciclo fechado:** hoje abrem a tela do ciclo. Levar também à tela de ciclo fechado? Recomendação: sim, com redirecionamento; fica fora do escopo até sua resposta.
Resposta: sim
Resolvido: seções 2, 4 e 6 (redirecionamento de `/ciclos/<id>` para `/ciclos/<id>/fechado`).
