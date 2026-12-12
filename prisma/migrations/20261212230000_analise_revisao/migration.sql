-- SPEC-023: resultado do agente revisor e da conferência, com tokens e tempo (D13). Só acrescenta a coluna;
-- não toca no índice analise_uma_aprovada_por_projeto_ciclo.
ALTER TABLE "analise" ADD COLUMN "revisao" JSONB;
