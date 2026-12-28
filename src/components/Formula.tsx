import { lerMarcacao } from "@/lib/marcacao";

export function Formula({ children }: { children: string }) {
  return lerMarcacao(children).map((p, i) =>
    p.tipo === "texto" ? <span key={i}>{p.valor}</span> : (
      <span key={i} className="fracao" role="img" aria-label={`${p.n} sobre ${p.d}`}><span>{p.n}</span><span>{p.d}</span></span>
    ));
}
