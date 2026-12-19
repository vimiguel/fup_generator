import { DICA_CANVA, type CanvaNaLista } from "@/lib/ciclo/lista";

// SPEC-043: "Abrir no Canva" deixa claro que abre o report no Canva, em nova aba; sem link, desligado com o motivo.
export function AbrirNoCanva({ canva, variante = "secundario" }: { canva: CanvaNaLista; variante?: "primario" | "secundario" }) {
  if ("motivo" in canva) {
    return (
      <span className="botao botao-secundario" aria-disabled="true" title={canva.motivo}>
        {canva.motivo}
      </span>
    );
  }
  return (
    <a
      className={`botao botao-${variante}`}
      href={canva.link}
      target="_blank"
      rel="noopener noreferrer"
      title={DICA_CANVA}
      aria-label={`Abrir no Canva. ${DICA_CANVA}`}
    >
      Abrir no Canva <span aria-hidden="true">↗</span>
    </a>
  );
}
