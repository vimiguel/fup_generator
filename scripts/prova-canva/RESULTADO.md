# Resultado da prova do Canva (SPEC-005)

> Preenchido a partir do design gerado; veredito confirmado pelo PMO em 09/12/2026.

**Data:** 09/12/2026 · **Design gerado (link):** https://www.canva.com/design/DAHdRmokP6I/edit

## Por seção
| Seção | Resultado (funcionou / parcial / não funcionou) | Observação |
|---|---|---|
| Cabeçalho (projeto, atualização) | parcial | Nome do projeto com 28 caracteres quebra em 2 linhas na pílula verde. |
| KRs, foco, prioridades, stakeholders | funcionou | |
| Meses da timeline | funcionou | Épicos e barras continuam fixos. Futuro: épicos vêm do Notion e podem durar vários meses (ex.: out→dez), então a largura e a posição da barra variam; precisa de feature própria (linha do tempo dinâmica). |
| Grade de 5 entregas | parcial | Entrega com 41 caracteres quebra em 2 linhas e invade a linha de baixo. Linha vazia sai como "-". |
| Selos de cor (Prioridade e Status, 5 linhas) | funcionou | Cor certa por valor; linha sem entrega fica em branco. |
| Entregas em destaque | funcionou | |
| Outras entregas | funcionou | |
| Próximos passos | funcionou | |
| Backlog | funcionou | |
| Links | funcionou | |

## Limite de caracteres por campo
| Campo | Limite observado |
|---|---|
| `PROJETO_NOME` | ~20 (28 quebra) |
| `E{n}_ENTREGA` | ~32 (32 cabe, 41 quebra) |
| Demais campos | Sem problema com o JSON de exemplo |

## Decisão de cores
Selo pronto (imagem PNG) por valor, enviado ao Canva uma vez e reaproveitado: Alta, Média, Baixa, Entregue, Em andamento, Backlog e vazio. A aplicação escolhe o selo pelo valor. Cor do Prazo fica fixa (fora do escopo).

Aprendizado: o Canva não aceita reaproveitar o nome de um campo com outro tipo (texto → imagem). Por isso os campos de cor se chamam `E{n}_SELO_PRIORIDADE` e `E{n}_SELO_STATUS`.

## Lista final de campos
Ver `camposEsperados()` em `lib/canva/campos.ts`: 34 de texto e 10 de imagem (selos).

## Veredito
- [x] **Segue com Autofill** (confirmado pelo PMO)
- [ ] **Plano B**

Proposta de atualização da D10 (registrar no Notion):
- A prova usa **design comum** (`create_from_design`), não brand template. Funciona na conta Canva Pro.
- Cores condicionais saem por selo de imagem escolhido pela aplicação.
- Limites de caracteres por campo (tabela acima) viram regra para o prompt do LLM.
