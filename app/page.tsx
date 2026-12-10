import { redirect } from "next/navigation";

// Página inicial abre direto em Projetos até existir a tela de Ciclos (SPEC-010).
export default function Inicio() {
  redirect("/projetos");
}
