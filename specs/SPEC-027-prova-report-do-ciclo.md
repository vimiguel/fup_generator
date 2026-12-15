# SPEC-027: Prova do report do ciclo (documento único e linha do tempo)

**Status:** implementada
**Feature:** N/A (infraestrutura, exceção do CLAUDE.md com ok do PMO em 14/12/2026)
**Sprint:** 04
**Depende de:** SPEC-005
**Referências:** RN26, D2, D10, `scripts/prova-canva/RESULTADO.md`, `docs/artefatos/fup-template.md`, Miro: N/A

## 1. Objetivo
Como PMO, quero provar se a API de edição do Canva permite gerar **um documento único por ciclo**, com uma página por projeto e a **linha do tempo dos épicos montada pela aplicação**, para decidir o caminho de saída (ADR) antes de escrever as features da Sprint 04.

## 2. Escopo
**Inclui:**
- **Exigências a provar** (decisões do PMO em 14/12/2026):
  - E1. Um só design por ciclo, com uma página por projeto (ciclo típico: 4 projetos), para envio prévio aos participantes da FUP.
  - E2. Cada épico é uma barra com início, largura e ordem calculados pela aplicação a partir do Prazo (RN26), com o nome dentro da barra; até 10 épicos por página. A marca de "hoje" (pino + linha) é posicionada pela aplicação.
  - E3. No Canva, cada barra continua um bloco único que o analista consegue redimensionar e mover.
- **Só o caminho 1, API de edição do Canva:** verificar na documentação e na prática se a Connect API, no plano Pro, permite:
  - mover e redimensionar elementos de um design já preenchido (barras e marca de hoje);
  - adicionar páginas ou juntar designs num design só.
- Modelo de teste: cópia da página de report do template, com 10 barras na linha do tempo e a marca de hoje identificáveis pela API.
- Script local `scripts/prova-report-ciclo/` com JSON fixo de 4 projetos: um com 10 épicos de durações diferentes e 6 entregas; os outros com 3 a 7 épicos.
- **Ampliação (ok do PMO em 14/12/2026):** com a Análise aprovada real do Antifraude Q4 (lida do banco, só leitura), gerar um design só com esse projeto e redimensionar e posicionar as barras da linha do tempo (e a marca de hoje) pelas ferramentas de edição do Canva (servidor MCP do Canva: `position_element`, `resize_element`, `delete_element`). A edição só é salva após o PMO ver a prévia.
- Resultado em `scripts/prova-report-ciclo/RESULTADO.md`: por exigência (E1, E2, E3) funcionou / parcial / não funcionou, com o link do design gerado e a proposta de ADR.

**Não inclui:**
- Caminhos 2 (grade de semanas) e 3 (arquivo de apresentação importado): ficam como alternativas para o PMO decidir se o caminho 1 falhar.
- Tela, rota, token no banco, botão no ciclo (features da Sprint 04).
- Converter a Análise v2 real para o modelo (feature da Sprint 04); a prova usa JSON fixo.
- Regra para muitas entregas (decidida depois da prova).
- Alterar o template oficial `DAHc_YYyfxc`: a prova trabalha em cópias.

## 3. Regras de negócio
- RN26: barra posicionada pelo início e fim do Prazo nos 3 meses do trimestre; épicos mais curtos primeiro; marca de hoje. Cálculo sem LLM (já existe em `Roadmap` da Análise v2).
- D2: tudo do Canva fica no módulo `lib/canva`; o script só chama o módulo.
- D10: o resultado atualiza a D10 (ou gera ADR nova) com o caminho escolhido.

## 4. Fluxo esperado
1. Dev confere na documentação do Canva o que a API de edição permite; se nada permitir mover/redimensionar elementos, a prova termina aqui com "não funcionou" e a fonte.
2. Dev roda o script com o JSON fixo (login no Canva como na SPEC-005).
3. O script gera o design do ciclo com as 4 páginas, posiciona as barras e a marca de hoje e imprime o link.
4. PMO abre o design, confere E1, E2 e E3 (tenta redimensionar uma barra) e registra o veredito.
5. PMO decide o caminho; a decisão vai para o Notion como ADR antes de `/spec` das features.

## 5. Dados
- JSON fixo fictício no formato `ConteudoAnaliseV2` (`lib/analise/conteudo.ts`), 4 projetos. Nenhuma entidade do banco é lida ou gravada.

## 6. Critérios de aceite
- [x] Documentado o que a API permite (mover, redimensionar, adicionar/juntar páginas), com a fonte (documentação ou resposta da API).
- [x] Se a API permitir: link de um design com as 4 páginas de projeto, e veredito por E1, E2, E3.
- [x] Barras na ordem da RN26 (mais curtas primeiro), com início e fim batendo com o Prazo do JSON; projeto com 10 épicos sem barra sobreposta.
- [ ] Registrado o limite do nome do épico dentro da barra mais curta, e o que acontece quando passa. _Parcial: medido com nome curto e estimado para longos (ver RESULTADO.md); fica para a spec da linha do tempo._
- [x] [auto] Dado o JSON fixo, quando calculo posição e largura das barras em medidas do Canva, então cada épico sai como esperado (teste unitário do cálculo).
- [x] `RESULTADO.md` com veredito, link e proposta de ADR.

## 7. Requisitos não funcionais
- Tokens e credenciais só em `.env.local`; nunca no git nem em log.
- Respeitar 60 chamadas/min do Canva.
- Timebox: 1 dia. Estourou, decide com o que tiver.
- Nada exclusivo de hospedagem (D1). Sem biblioteca nova.

## 8. Casos de borda
- Épico com Prazo sem início ou fim: fica fora das barras (já é `sem_prazo` na Análise v2); conferir que a página não quebra.
- Épico que começa antes ou termina depois do trimestre: barra cortada nos limites.
- Data de hoje fora do trimestre: sem marca.
- Projeto com menos de 10 épicos: barras que sobram não aparecem (apagadas ou escondidas pela API; registrar como).
- API exige plano acima do Pro: resultado "não funcionou", com a fonte.

## 9. Perguntas em aberto
- N/A. Respostas do PMO (14/12/2026): prova só com o caminho 1 (API de edição); até 10 épicos por página; ciclo típico de 4 projetos.
