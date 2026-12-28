import { describe, expect, it } from "vitest";
import { materias, trilhas } from "../src/lib/conteudo";
import { conta, decimal, gFracDecimal, gPotencia10, irredutivel, somaFracoes, Sorteio } from "../src/lib/conteudo/contas";

const folhas = materias.flatMap((m) => trilhas[m].flatMap((s) => s.folhas));

describe("folhas", () => {
  it("têm ids únicos e seis semanas por matéria", () => {
    expect(new Set(folhas.map((f) => f.id)).size).toBe(folhas.length);
    for (const m of materias) expect(trilhas[m].map((s) => s.numero)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it.each(folhas.map((f) => [f.id, f] as const))("%s mantém o total e não repete questões em 40 versões", (_, f) => {
    for (let v = 1; v <= 40; v++) {
      const qs = f.blocos(v).flatMap((b) => b.questoes);
      expect(qs).toHaveLength(f.total);
      expect(new Set(qs.map((q) => q.enunciado)).size).toBe(f.total);
      for (const q of qs) {
        expect(q.resposta).toBeTruthy();
        expect(q.resposta + q.enunciado).not.toMatch(/NaN|undefined|Infinity|\d\.\d/);
      }
      expect(f.blocos(v)).toEqual(f.blocos(v));
    }
  });

  it("em Matemática, a repetição traz números novos", () => {
    for (const s of trilhas.matematica)
      for (const f of s.folhas) expect(f.blocos(2)).not.toEqual(f.blocos(3));
  });

  // Recalcula por outro caminho (ponto flutuante) as questões de conta e de fração.
  it("o gabarito bate com um cálculo independente", () => {
    const valor = (t: string) =>
      Function(`"use strict";return (${t
        .replace(/(\d+) \{(\d+)\/(\d+)\}/g, "($1+$2/$3)")
        .replace(/\{(\d+)\/(\d+)\}/g, "($1/$2)")
        .replace(/(\d+)% de (\d+)/g, "($1/100*$2)")
        .replace(/ de /g, "*").replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/")})`)() as number;
    let conferidas = 0;
    for (const f of trilhas.matematica.flatMap((s) => s.folhas))
      for (let v = 1; v <= 40; v++)
        for (const { enunciado, resposta } of f.blocos(v).flatMap((b) => b.questoes)) {
          const falta = enunciado.match(/^(\{.*\}) = (\{.*\?.*\})$/);
          if (falta) expect(valor(falta[2].replace("?", resposta)), enunciado).toBeCloseTo(valor(falta[1]), 9);
          else if (/^[\d ,{}/+\-×÷%de]+ =$/.test(enunciado) && !resposta.includes("resto")) {
            const esperado = valor(enunciado.slice(0, -2));
            for (const parte of resposta.split(" = ")) expect(valor(parte), enunciado).toBeCloseTo(esperado, 9);
          } else continue;
          conferidas++;
        }
    expect(conferidas).toBeGreaterThan(15000);
  });
});

describe("Inglês", () => {
  it("cobra cada palavra da lista uma vez e muda a ordem na repetição", () => {
    for (const f of trilhas.ingles.map((s) => s.folhas[0])) {
      const [a, b] = f.blocos(1);
      const lista = a.texto!.paragrafos[0].slice(0, -1).split(";  ").map((p) => p.split(" = ")[0]);
      const cobradas = [...a.questoes, ...b.questoes].map((q) => q.resposta.toLowerCase());
      expect(cobradas.sort()).toEqual(lista.sort());
      expect(f.blocos(2)).not.toEqual(f.blocos(1));
    }
  });
});

describe("contas", () => {
  it("calcula da esquerda para a direita", () => expect(conta("230 - 45 + 18").resposta).toBe("203"));
  it("mostra a forma irredutível da soma", () => {
    expect(somaFracoes(9, 12, "-", 5, 12).resposta).toBe("{4/12} = {1/3}");
    expect(somaFracoes(1, 2, "+", 1, 2).resposta).toBe("{2/2} = 1");
    expect(somaFracoes(1, 2, "+", 1, 3).resposta).toBe("{5/6}");
    expect(irredutivel(24, 36).resposta).toBe("{2/3}");
  });
  it("escreve decimais com vírgula", () => {
    expect(decimal(1250, 2)).toBe("12,5");
    expect(decimal(7, 3)).toBe("0,007");
    expect(decimal(35, -2)).toBe("3500");
  });
  it("não gera divisão decimal inválida", () => {
    const s = new Sorteio("x");
    for (let i = 0; i < 500; i++) expect(gPotencia10(s).resposta + gFracDecimal(s).resposta).toMatch(/^[\d,]+$/);
  });
});
