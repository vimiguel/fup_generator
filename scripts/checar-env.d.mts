export declare const OBRIGATORIAS: string[];
export declare function variaveisFaltando(
  env: Record<string, string | undefined>,
  nomes?: string[],
): string[];
export declare function mensagemDeErro(faltando: string[]): string;
