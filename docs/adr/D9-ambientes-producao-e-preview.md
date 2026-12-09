# D9: Ambientes: produção e preview por PR

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 09/12/2026

## Contexto
O template prevê uma branch por spec e PR para a main. É preciso definir onde testar antes de publicar.

## Decisão
Dois ambientes: produção (main) e preview automático da Vercel para cada PR, sem homologação dedicada.

- Banco: um banco de produção e uma branch do Neon para desenvolvimento/preview.
- Homologação ganha ADR própria quando houver usuários reais (v1).

## Consequências
- Custo zero e fluxo simples.
- O preview usa o banco de desenvolvimento, não dados reais.
