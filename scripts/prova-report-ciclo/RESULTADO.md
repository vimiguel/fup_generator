# Resultado da prova do report do ciclo (SPEC-027)

> Caminho 1 (API do Canva). Rodadas de 14/12/2026; veredito do documento único confirmado pelo PMO.

**Data:** 14/12/2026
**Design do ciclo (4 projetos fictícios):** gerado por `npm run prova:ciclo`, título "FUP · ciclo de teste · 16/11/2026 (SPEC-027)" (link temporário não guardado: leva credencial).
**Design do Antifraude real (ampliação):** https://www.canva.com/design/DAHduokdEtM/edit

## O que o Canva permite
| Capacidade | Como | Situação |
|---|---|---|
| Juntar páginas de vários designs num só | API REST `POST /v1/merges` (`insert_pages`; 1 operação por chamada) | **Funciona**, em preview. Apps públicos com preview não passam na revisão; o nosso é privado. |
| Mover, redimensionar e apagar elementos; trocar texto | Ferramentas de edição do **servidor MCP do Canva** (`position_element`, `resize_element`, `delete_element`, `replace_text`), numa transação que só vale depois de salva | **Funciona** (provado no Antifraude). A API REST pública não oferece isso. |

Fontes: canva.dev (referência de `merges`) e a própria execução das ferramentas de edição nesta prova.

## Por exigência
| Exigência | Resultado | Observação |
|---|---|---|
| E1. Um design por ciclo, uma página por projeto | **funcionou** | 4 páginas geradas pelo preenchimento automático e juntadas, na ordem. Conferido pelo PMO. |
| E2. Barras e marca de hoje posicionadas pela aplicação | **funcionou** | Antifraude real: 3 barras com início e largura pelo Prazo, marca de hoje em 13/12, 4 barras sobrando apagadas. Medidas pelo cálculo de `lib/canva/linha-do-tempo.ts`. |
| E3. Barra continua um bloco redimensionável | **funcionou** | Cada barra segue como grupo (retângulo + texto) editável à mão no Canva. |

## Ordem das barras: nova regra (RN32, substitui a RN26)
Na prévia, o PMO decidiu a ordem em cascata: de cima para baixo pela data de início; com a mesma data de início, a de menor duração primeiro. Registrada no Notion e sincronizada em 14/12/2026. **O código de `montarRoadmap` ainda segue a RN26** (mais curtas primeiro): a troca entra numa spec da Sprint 04.

## Limite do nome do épico na barra
Medido só com nomes reais curtos: "Painel de chargebacks" (21 caracteres) coube na barra mais curta (174 px, 25 dias). Estimativa pela fonte do modelo (~10,6 px): cerca de 30 caracteres por 174 px; acima disso o texto quebra em 2 linhas e passa da altura da barra. Não testado com nome longo: fica para a spec da linha do tempo.

## O que a prova mostrou no modelo (para as features)
- Pino de "hoje" fica na altura da 1ª barra: pode cobrir o nome dela. Com a ordem da RN32 o problema diminui; ainda assim, reservar uma faixa acima das barras.
- Com poucos épicos sobra espaço até o quadro de entregas, e a linha de hoje continua longa: ajustar na mesma edição.
- Selos Crítica, Em homologação e Parado não existem (linha sem cor no quadro). Já previsto na FTE-009.
- Entrega com mais de ~32 caracteres quebra e encosta na linha de baixo (limite já conhecido da SPEC-005).
- O modelo atual mostra só 5 entregas (a 6ª do Antifraude ficou de fora).
- Não havia análise **aprovada** do Antifraude Q4 no banco de desenvolvimento: a prova usou o rascunho (mesma estrutura).

## Proposta de ADR (para o PMO registrar no Notion)
**Geração do report do ciclo no Canva:**
1. Cada projeto vira uma página pelo preenchimento automático (como hoje).
2. A aplicação ajusta a linha do tempo pela edição do Canva (servidor MCP): posiciona e redimensiona as barras, posiciona a marca de hoje e apaga as barras que sobram.
3. As páginas são juntadas num design só pela API `merges`.
4. Riscos aceitos: `merges` está em preview; a edição passa pelo servidor MCP do Canva, e a aplicação precisa chamá-lo pelo servidor com o login do Canva. **Falta provar esse acesso pelo servidor da aplicação** (nesta prova a edição foi feita pela conexão do Canva desta sessão): primeira tarefa da feature de conectar o Canva.
