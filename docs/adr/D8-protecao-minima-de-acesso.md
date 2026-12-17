# D8: Proteção mínima de acesso no MVP

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

> ⚠️ **Substituída pela [D16](D16-usuario-e-acesso-por-email.md)** (16/12/2026): login por e-mail e senha gerada. Mantida só como histórico.

**Status:** Substituída · **Data:** 09/12/2026

## Contexto
A aplicação fica em uma URL pública da Vercel, exibe dados da empresa e tem botões que gastam tokens. Gestão de acesso por usuário ficou para a v1.

## Decisão
Uma senha única, guardada em variável de ambiente, protege todas as telas e rotas até a v1.

## Consequências
- Sem identificação de quem gerou cada análise no MVP.
- Solução descartável quando a v1 trouxer login.

_Alternativa descartada:_ proteção por senha da própria Vercel (recurso pago e exclusivo da hospedagem).
