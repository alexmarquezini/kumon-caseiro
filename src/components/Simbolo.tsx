import { FOLHA, HASTE } from "@/lib/marca";

/** Fica sempre ao lado do nome do site, então o leitor de tela não precisa dele. As cores vêm do CSS. */
export function Simbolo() {
  return (
    <svg className="simbolo" viewBox="9 3 48 58" aria-hidden="true">
      <path className="haste" d={HASTE} />
      <path className="folhinha" d={FOLHA} />
    </svg>
  );
}
