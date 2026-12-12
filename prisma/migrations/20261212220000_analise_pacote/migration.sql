-- SPEC-019: a Análise guarda o pacote lido do Notion antes de qualquer LLM;
-- o conteúdo fica vazio até a geração do texto (FTE-007).
-- Não mexe no índice analise_uma_aprovada_por_projeto_ciclo.
ALTER TABLE "analise" ADD COLUMN "pacote" JSONB;
ALTER TABLE "analise" ALTER COLUMN "conteudo" DROP NOT NULL;
