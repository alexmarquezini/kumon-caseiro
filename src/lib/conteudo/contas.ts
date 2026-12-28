import type { Questao } from "./tipos";

/** Gerador pseudoaleatório com semente: a mesma folha e versão produzem sempre as mesmas questões. */
export class Sorteio {
  private estado: number;
  constructor(semente: string) {
    let h = 2166136261;
    for (const c of semente) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    this.estado = h >>> 0;
  }
  private proximo() {
    this.estado = (this.estado + 0x6d2b79f5) >>> 0;
    let t = this.estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  inteiro(min: number, max: number) {
    return min + Math.floor(this.proximo() * (max - min + 1));
  }
  um<T>(itens: readonly T[]): T {
    return itens[this.inteiro(0, itens.length - 1)];
  }
  embaralhar<T>(itens: readonly T[]): T[] {
    const r = [...itens];
    for (let i = r.length - 1; i > 0; i--) {
      const j = this.inteiro(0, i);
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }
}

export type Gerador = (s: Sorteio) => Questao;

/** Sorteia `n` questões sem repetir enunciado. */
export function gerar(s: Sorteio, n: number, g: Gerador): Questao[] {
  const vistas = new Set<string>();
  const saida: Questao[] = [];
  for (let i = 0; saida.length < n; i++) {
    if (i > 5000) throw new Error("Gerador sem questões distintas suficientes");
    const q = g(s);
    if (vistas.has(q.enunciado)) continue;
    vistas.add(q.enunciado);
    saida.push(q);
  }
  return saida;
}

export const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
export const mmc = (a: number, b: number) => (a * b) / mdc(a, b);

/** Número com vírgula decimal, a partir de um inteiro e da quantidade de casas. */
export function decimal(inteiro: number, casas: number) {
  if (casas <= 0) return String(inteiro * 10 ** -casas);
  const s = String(inteiro).padStart(casas + 1, "0");
  const frac = s.slice(-casas).replace(/0+$/, "");
  return s.slice(0, -casas) + (frac ? "," + frac : "");
}

/** Resultado de fração: mostra a forma obtida e, se for diferente, a irredutível. */
export function resultadoFracao(n: number, d: number) {
  const m = mdc(n, d);
  const rn = n / m;
  const rd = d / m;
  const irredutivel = rd === 1 ? String(rn) : `{${rn}/${rd}}`;
  return m === 1 ? irredutivel : `{${n}/${d}} = ${irredutivel}`;
}

/** O assunto sai da própria conta, para valer também nas folhas mistas. */
function assuntoDaConta(partes: string[]) {
  if (partes.includes("÷")) return "divisao";
  if (partes.includes("×")) return [partes[0], partes[2]].every((n) => Number(n) > 10 && Number(n) % 10 !== 0) ? "multiplicacao-armada" : "multiplicacao";
  return partes.includes("-") ? "subtracao" : "soma";
}

/** Conta escrita à mão, resolvida da esquerda para a direita. Não misture + e − com × e ÷. */
export function conta(expressao: string): Questao {
  const partes = expressao.split(" ");
  let v = Number(partes[0]);
  for (let i = 1; i < partes.length; i += 2) {
    const n = Number(partes[i + 1]);
    if (partes[i] === "+") v += n;
    else if (partes[i] === "-") v -= n;
    else if (partes[i] === "×") v *= n;
    else if (partes[i] === "÷") v /= n;
    else throw new Error(`Operador desconhecido em "${expressao}"`);
  }
  if (!Number.isInteger(v) || v < 0) throw new Error(`Resultado inválido em "${expressao}"`);
  return { enunciado: `${expressao} =`, resposta: String(v), assunto: assuntoDaConta(partes) };
}
export const contas = (...e: string[]) => e.map(conta);

export function divisores(n: number): Questao {
  const d = Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
  return { enunciado: `D(${n}) = ______________________`, resposta: d.join(", "), assunto: "divisores" };
}

/** Fração equivalente com um termo faltando. Ex.: equivalente(1, 3, 3, "n") → {1/3} = {?/9}. */
export function equivalente(n: number, d: number, fator: number, falta: "n" | "d"): Questao {
  return falta === "n"
    ? { enunciado: `{${n}/${d}} = {?/${d * fator}}`, resposta: String(n * fator), assunto: "equivalentes" }
    : { enunciado: `{${n}/${d}} = {${n * fator}/?}`, resposta: String(d * fator), assunto: "equivalentes" };
}

/** Igual a `equivalente`, mas dividindo: parte da fração grande. */
export function reduzida(n: number, d: number, divisor: number, falta: "n" | "d"): Questao {
  return falta === "n"
    ? { enunciado: `{${n}/${d}} = {?/${d / divisor}}`, resposta: String(n / divisor), assunto: "equivalentes" }
    : { enunciado: `{${n}/${d}} = {${n / divisor}/?}`, resposta: String(d / divisor), assunto: "equivalentes" };
}

export function irredutivel(n: number, d: number): Questao {
  const m = mdc(n, d);
  return { enunciado: `{${n}/${d}} =`, resposta: `{${n / m}/${d / m}}`, assunto: "simplificar" };
}

export function somaFracoes(a: number, b: number, op: "+" | "-", c: number, d: number): Questao {
  const den = mmc(b, d);
  const num = (a * den) / b + (op === "+" ? 1 : -1) * ((c * den) / d);
  if (num <= 0) throw new Error("Resultado de frações deve ser positivo");
  return { enunciado: `{${a}/${b}} ${op} {${c}/${d}} =`, resposta: resultadoFracao(num, den), assunto: b === d ? "fracoes-mesmo" : "fracoes-diferentes" };
}

// ---------- geradores ----------

const reagrupa = (a: number, b: number) => {
  while (b > 0) {
    if (a % 10 < b % 10) return true;
    a = Math.floor(a / 10);
    b = Math.floor(b / 10);
  }
  return false;
};

export const gSoma = (min: number, max: number): Gerador => (s) =>
  conta(`${s.inteiro(min, max)} + ${s.inteiro(min, max)}`);

/** Subtração que sempre exige reagrupamento. */
export const gSub = (min: number, max: number): Gerador => (s) => {
  for (;;) {
    const a = s.inteiro(min, max);
    const b = s.inteiro(Math.ceil(a * 0.25), Math.floor(a * 0.8));
    if (reagrupa(a, b)) return conta(`${a} - ${b}`);
  }
};
/** Subtração a partir de números com zeros, onde o "empresta" atravessa casas. */
export const gSubZeros: Gerador = (s) => {
  const a = s.um([300, 400, 500, 600, 700, 800, 900, 1000, 304, 405, 502, 603, 705, 804, 902]);
  for (;;) {
    const b = s.inteiro(118, a - 45);
    if (reagrupa(a, b)) return conta(`${a} - ${b}`);
  }
};
export const gMul = (a: [number, number], b: [number, number]): Gerador => (s) =>
  conta(`${s.inteiro(...a)} × ${s.inteiro(...b)}`);
/** Dois algarismos por dois algarismos, sem dezena exata, para sempre exigir a conta armada. */
export const gMulArmada: Gerador = (s) => conta(`${s.inteiro(2, 8) * 10 + s.inteiro(2, 9)} × ${s.inteiro(1, 3) * 10 + s.inteiro(2, 9)}`);
export const gMulDezenas: Gerador = (s) => conta(`${s.inteiro(2, 9) * 10} × ${s.inteiro(2, 9) * 10}`);
export const gDiv = (divisor: [number, number], quociente: [number, number]): Gerador => (s) => {
  const d = s.inteiro(...divisor);
  return conta(`${d * s.inteiro(...quociente)} ÷ ${d}`);
};
export const gDivResto = (divisor: [number, number], quociente: [number, number]): Gerador => (s) => {
  const d = s.inteiro(...divisor);
  const q = s.inteiro(...quociente);
  const r = s.inteiro(1, d - 1);
  return { enunciado: `${d * q + r} ÷ ${d} =`, resposta: `${q}, resto ${r}`, assunto: "divisao-resto" };
};
export const gDivisores = (opcoes: number[]): Gerador => (s) => divisores(s.um(opcoes));

/** Fração própria e irredutível. */
export function propria(s: Sorteio, dens: readonly number[]): [number, number] {
  for (;;) {
    const d = s.um(dens);
    const n = s.inteiro(1, d - 1);
    if (mdc(n, d) === 1) return [n, d];
  }
}
export const gEquivalente: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  return equivalente(n, d, s.inteiro(2, 6), s.um(["n", "d"] as const));
};
export const gReduzida: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 7, 8]);
  const f = s.inteiro(2, 6);
  return reduzida(n * f, d * f, f, s.um(["n", "d"] as const));
};
export const gIrredutivel: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 7, 8, 9]);
  const f = s.inteiro(2, 9);
  return irredutivel(n * f, d * f);
};
export const gFracMesmoDen: Gerador = (s) => {
  const d = s.inteiro(5, 20);
  if (s.um([true, false])) {
    const a = s.inteiro(1, d - 2);
    return somaFracoes(a, d, "+", s.inteiro(1, d - 1 - a), d);
  }
  const a = s.inteiro(2, d - 1);
  return somaFracoes(a, d, "-", s.inteiro(1, a - 1), d);
};
/** Um denominador é múltiplo do outro. */
export const gFracMultiplos: Gerador = (s) => {
  const b = s.inteiro(2, 6);
  const d = b * s.inteiro(2, 4);
  const [a] = propria(s, [b]);
  const [c] = propria(s, [d]);
  if (a / b > c / d && s.um([true, false])) return somaFracoes(a, b, "-", c, d);
  return somaFracoes(a, b, "+", c, d);
};
/** Nenhum denominador é múltiplo do outro. */
export const gFracQuaisquer: Gerador = (s) => {
  for (;;) {
    const [a, b] = propria(s, [2, 3, 4, 5, 6, 8, 9, 10]);
    const [c, d] = propria(s, [2, 3, 4, 5, 6, 8, 9, 10]);
    if (b % d === 0 || d % b === 0 || mmc(b, d) > 40) continue;
    if (a / b > c / d && s.um([true, false])) return somaFracoes(a, b, "-", c, d);
    return somaFracoes(a, b, "+", c, d);
  }
};
export const gComparar: Gerador = (s) => {
  const [a, b] = propria(s, [2, 3, 4, 5, 6, 8, 10]);
  const f = s.inteiro(2, 4);
  const [c, d]: [number, number] = s.inteiro(1, 5) === 1 ? [a * f, b * f] : propria(s, [2, 3, 4, 5, 6, 8, 10, 12]);
  if (a === c && b === d) return gComparar(s);
  const dif = a * d - c * b;
  return { enunciado: `{${a}/${b}}  ___  {${c}/${d}}`, resposta: dif > 0 ? ">" : dif < 0 ? "<" : "=", assunto: "comparar" };
};
export const gCriterios: Gerador = (s) => {
  const base = s.um([6, 9, 10, 15, 18, 30, 45, 90, 2, 5, 3]);
  const n = base * s.inteiro(Math.ceil(100 / base), Math.floor(999 / base));
  return { enunciado: `${n}:   2   3   5   9   10`, resposta: [2, 3, 5, 9, 10].filter((k) => n % k === 0).join(", "), assunto: "criterios" };
};
export const gMultiplos: Gerador = (s) => {
  const n = s.inteiro(3, 15);
  return { enunciado: `M(${n}) = 0, ____, ____, ____, ____`, resposta: [1, 2, 3, 4].map((k) => k * n).join(", "), assunto: "mmc" };
};
export const gMmc: Gerador = (s) => {
  for (;;) {
    const a = s.inteiro(2, 12);
    const b = s.inteiro(a + 1, 20);
    if (mmc(a, b) <= 72) return { enunciado: `mmc(${a}, ${b}) =`, resposta: String(mmc(a, b)), assunto: "mmc" };
  }
};
export const ehPrimo = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
export const gPrimo: Gerador = (s) => {
  const n = s.um([...Array(79)].map((_, i) => i + 11).filter((n) => ehPrimo(n) || n % 2 === 1));
  return { enunciado: `${n} é ______________`, resposta: ehPrimo(n) ? "primo" : "composto", assunto: "primos" };
};
export const gFatorar: Gerador = (s) => {
  const n = s.um([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60, 63, 66, 70, 72, 75, 80, 84, 90, 100]);
  const f: number[] = [];
  for (let r = n, p = 2; r > 1; ) r % p === 0 ? (f.push(p), (r /= p)) : p++;
  return { enunciado: `${n} =`, resposta: f.join(" × "), assunto: "primos" };
};
export const gFracDe: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 8, 10]);
  const q = s.inteiro(2, 12);
  return { enunciado: `{${n}/${d}} de ${d * q} =`, resposta: String(n * q), assunto: "fracao-de" };
};
export const gParaMisto: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 7, 8, 9]);
  const i = s.inteiro(1, 6);
  return { enunciado: `{${i * d + n}/${d}} =`, resposta: `${i} {${n}/${d}}`, assunto: "mistos" };
};
export const gParaImpropria: Gerador = (s) => {
  const [n, d] = propria(s, [2, 3, 4, 5, 6, 7, 8, 9]);
  const i = s.inteiro(1, 6);
  return { enunciado: `${i} {${n}/${d}} =`, resposta: `{${i * d + n}/${d}}`, assunto: "mistos" };
};
export const gSomaDecimal: Gerador = (s) => {
  const x = s.inteiro(105, 4999);
  const y = s.inteiro(11, 499) * s.um([1, 10]);
  const [a, b] = x > y ? [x, y] : [y, x];
  if (s.um([true, false]) && a !== b)
    return { enunciado: `${decimal(a, 2)} - ${decimal(b, 2)} =`, resposta: decimal(a - b, 2), assunto: "decimais" };
  return { enunciado: `${decimal(a, 2)} + ${decimal(b, 2)} =`, resposta: decimal(a + b, 2), assunto: "decimais" };
};
export const gPotencia10: Gerador = (s) => {
  const v = s.inteiro(11, 999);
  const casas = s.inteiro(0, 2);
  const p = s.inteiro(1, 3);
  return s.um([true, false])
    ? { enunciado: `${decimal(v, casas)} × ${10 ** p} =`, resposta: decimal(v, casas - p), assunto: "potencia-10" }
    : { enunciado: `${decimal(v, casas)} ÷ ${10 ** p} =`, resposta: decimal(v, casas + p), assunto: "potencia-10" };
};
export const gFracDecimal: Gerador = (s) => {
  const [n, d] = propria(s, [2, 4, 5, 10, 20, 25, 50, 100]);
  return { enunciado: `{${n}/${d}} =`, resposta: decimal((n * 100) / d, 2), assunto: "fracao-decimal" };
};
export const gPorcentagem: Gerador = (s) => {
  const p = s.um([10, 20, 25, 30, 50, 75]);
  const n = s.inteiro(2, 30) * 20;
  return { enunciado: `${p}% de ${n} =`, resposta: String((p * n) / 100), assunto: "porcentagem" };
};
