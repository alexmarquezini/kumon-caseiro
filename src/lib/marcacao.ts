export type Pedaco = { tipo: "texto"; valor: string } | { tipo: "fracao"; n: string; d: string };

/** Separa "{3/4} + 1" em pedaços de texto e frações. */
export function lerMarcacao(t: string): Pedaco[] {
  const saida: Pedaco[] = [];
  let fim = 0;
  for (const m of t.matchAll(/\{([^/{}]+)\/([^/{}]+)\}/g)) {
    if (m.index > fim) saida.push({ tipo: "texto", valor: t.slice(fim, m.index) });
    saida.push({ tipo: "fracao", n: m[1], d: m[2] });
    fim = m.index + m[0].length;
  }
  if (fim < t.length) saida.push({ tipo: "texto", valor: t.slice(fim) });
  return saida;
}
