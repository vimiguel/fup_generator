# D15: Geração do report do ciclo no Canva: preencher, ajustar e juntar

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 14/12/2026 · **Substitui:** atualiza D10

> Proposta a partir da prova SPEC-027 (14/12/2026). Resultado em `scripts/prova-report-ciclo/RESULTADO.md`.

## Contexto
O report é um documento único por ciclo, com uma página por projeto (RN34). A linha do tempo tem barras posicionadas e dimensionadas pela aplicação (RN32), que continuam blocos editáveis no Canva. O quadro de entregas tem até 10 linhas, e as que sobram somem (RN33). O preenchimento automático do Canva só troca textos e imagens.

## Decisão
Gerar o report em 3 etapas, um projeto por vez:

1. **Preencher:** cada projeto vira uma página pelo preenchimento automático do modelo FUP (como na SPEC-005).
2. **Ajustar:** a edição do Canva (servidor MCP do Canva) posiciona e redimensiona as barras e a marca de hoje, apaga barras e linhas do quadro que sobram e aproxima os blocos de baixo.
3. **Juntar:** a API de junção do Canva (`merges`) junta as páginas num design só, na ordem do ciclo. O link permanente do design vai para o Ciclo.

## Consequências
- **Falta provar** que o servidor da aplicação acessa a edição do Canva com o login do Canva (na prova, a edição foi feita pela conexão do Canva da sessão de desenvolvimento). Primeira tarefa da FTE-009. Se não for possível: plano B é um app dentro do editor do Canva, acionado pelo analista.
- A junção (`merges`) está em preview no Canva: pode mudar. Risco aceito, como na D11.
- O modelo FUP muda: 10 barras identificáveis, faixa para o pino de hoje, quadro com 10 linhas, selos Crítica, Em homologação e Parado.
- Tempo: gerar um projeto por vez com progresso na tela, para caber no limite da Vercel (D11).

_Alternativas descartadas:_ grade de semanas no modelo (barra vira vários pedaços); arquivo de apresentação importado (refaz o layout em código e pede biblioteca nova); versões do modelo por quantidade de entregas (a edição remove as linhas que sobram).
