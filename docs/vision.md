# Visão

> Sincronizado do Notion pelo `/sincronizar`. Não edite à mão.

## Objetivo
Gerar reports executivos a partir de atualizações da documentação de cada projeto ou funcionalidade.

## Problema
Hoje existem dois trabalhos: atualizar a documentação e montar um report executivo. Quando um stakeholder precisa de visibilidade da evolução de um projeto, o analista responsável precisa:

- Criar um novo documento, para que o outro não seja excluído e as atualizações não se percam
- Coletar informações importantes nas ferramentas de gestão (Monday, Notion, Google Docs etc.)
- Filtrar a comunicação tática, criar o entendimento e transformar em linguagem executiva
- Popular o documento criado com as atualizações
- Revisar o documento e ajustar os layouts
- Entregar

Problema central: esse ciclo manual consome muito tempo do analista, que gasta mais tempo operacionalizando o processo do que definindo como levar informações aos stakeholders de forma estruturada.

## Visão do Produto
Uma ferramenta que coleta o contexto de um projeto cadastrado a partir de uma documentação estruturada, faz a curadoria e a estruturação de um report executivo considerando contexto e dados, compara reports, aponta erros, é propositiva na exposição da informação e, por fim, gera o documento a ser apresentado aos stakeholders.

## Público-alvo
- Analistas e gerentes de projetos que precisam criar reports executivos dos projetos pelos quais são responsáveis.
- PMOs, GPMs e Heads que precisam levar uma visão consolidada de todos os projetos de uma área.

## Objetivos do MVP
- Coletar informação tática e desestruturada de um Notion.
- Cadastrar um projeto com as informações importantes.
- A partir da informação coletada, estruturar de forma padronizada uma atualização executiva e estratégica.
- Comparar a análise atual com uma análise feita no passado e estruturar os pontos de melhoria.
- Gerar um report executivo no Canva com um modelo padronizado.

**Não fazem parte do MVP:**
- Acesso concedido por analista (cada analista gera o seu report e o líder consolida em outras FUPs).
- Acesso a outras ferramentas de contexto (Monday, Google Docs etc.).
- Gerar reports executivos fora do Canva.
- Ajustar o report proposto pelo agente (editar a proposta ou conversar com o LLM para alterá-la).

## Princípios do Projeto
- **Spec Driven Development:** nenhuma funcionalidade é implementada sem uma Spec correspondente.
- **Simplicidade:** sempre a solução mais simples que resolva o problema.
- **Evolução incremental:** o projeto é desenvolvido por ciclos; cada ciclo entrega valor funcional.
- **Baixo acoplamento:** integrações desacopladas do restante da aplicação; cada uma evolui de forma independente.

## Fontes de Dados
- Banco de dados da própria aplicação.

## Critérios de Sucesso
### Critérios de aceite do MVP
- É possível ter um fluxo que começa num Notion preenchido e termina num Canva de report executivo, tendo como principal trabalho o preenchimento do Notion.
- A transformação da informação tática em executiva é feita por um LLM; consultas a outras ferramentas são feitas pela aplicação.

### Impacto mensurável
Usei em 1 caso real, de um projeto cadastrado, e as jornadas principais foram criadas.

## Fora do Escopo
O sistema não tem como objetivo:
- Criar informações e dados por conta própria.
- Criar layouts por conta própria.
