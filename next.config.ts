import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prompts dos agentes (SPEC-021) são lidos do disco no servidor: precisam ir junto na publicação.
  outputFileTracingIncludes: { "/**": ["./prompts/**/*.md"] },
};

export default nextConfig;
