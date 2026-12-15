# D14: Token do Canva: uma conta, guardado no banco com criptografia

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

**Status:** Aprovada · **Data:** 14/12/2026 · **Substitui:** complementa D10

> Decidida pelo PMO em 14/12/2026, no refinamento da Sprint 04.

## Contexto
Na prova (SPEC-005) o login do Canva ficava num script local, com o token num arquivo da máquina. Em produção, a aplicação precisa gerar o report sem depender da máquina de ninguém. O token de renovação do Canva vale uma vez só: a cada uso vem um novo.

## Decisão
- Uma conta do Canva para toda a aplicação: a do PMO (Canva Pro), a mesma do modelo FUP.
- Login pelo próprio app (botão "Conectar Canva"), uma vez.
- Token guardado no banco, criptografado com uma chave em variável de ambiente. Nunca em log.
- A cada uso, o token novo substitui o anterior. Gerações são feitas uma de cada vez.
- Se o token falhar, a tela pede para conectar o Canva de novo.

## Consequências
- Nova variável de ambiente para a chave de criptografia, na Vercel e no `.env.example`.
- Endereço de retorno do login cadastrado no app do Canva Developers (produção e localhost); o preview por PR não conecta ao Canva.
- Conta pessoal do PMO: rever quando houver usuários reais (como a D11).

_Alternativas descartadas:_ uma conta por analista (não há usuários no MVP, D8); token em variável de ambiente (muda a cada uso, não dá para gravar de volta).
