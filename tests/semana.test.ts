import { describe, expect, it } from "vitest";
import { avaliar, explicar, type Tentativa } from "../src/lib/avaliacao";
import { acharFolha, acharSemana } from "../src/lib/conteudo";
import { dataRelativa, dias, itensDaSemana, pendencias, proximaFolha, ritmo } from "../src/lib/semana";

const trilha = { semanas: { matematica: 1, portugues: 1, ingles: 1 }, retomadas: {} };
let id = 0;
const t = (folhaId: string, acertos: number | null, extra: Partial<Tentativa> = {}): Tentativa => ({
  id: ++id, folhaId, versao: 1, data: "2026-03-10", minutos: 5, acertos, total: acharFolha(folhaId)!.total, erradas: [], observacao: null, ...extra,
});
const itens = itensDaSemana(trilha, []);

describe("itensDaSemana", () => {
  it("junta as matérias na ordem dos dias", () => {
    const ordem = itens.map((i) => dias.indexOf(i.folha.dia));
    expect(ordem).toEqual([...ordem].sort());
    expect(new Set(itens.map((i) => i.folha.materia)).size).toBe(3);
  });
});

describe("proximaFolha", () => {
  const [a, b] = itens.map((i) => i.folha);
  const todas = (acertos: (total: number) => number | null) => itens.map(({ folha: f }) => t(f.id, acertos(f.total)));
  it("começa pela primeira da semana", () => expect(proximaFolha(itens)?.folha.id).toBe(a.id));
  it("pula a que espera correção", () => expect(proximaFolha(itensDaSemana(trilha, [t(a.id, null)]))?.folha.id).toBe(b.id));
  it("deixa a repetição para depois das inéditas", () => {
    expect(proximaFolha(itensDaSemana(trilha, [t(a.id, 0)]))?.folha.id).toBe(b.id);
    const soFaltaRepetir = todas((n) => n).map((x) => (x.folhaId === a.id ? { ...x, acertos: 0 } : x));
    expect(proximaFolha(itensDaSemana(trilha, soFaltaRepetir))?.folha.id).toBe(a.id);
  });
  it("não sugere folha travada, entregue nem concluída", () => {
    expect(proximaFolha(itensDaSemana(trilha, todas(() => null)))).toBeUndefined();
    expect(proximaFolha(itensDaSemana(trilha, todas((n) => n)))).toBeUndefined();
    const travada = todas((n) => n).filter((x) => x.folhaId !== a.id).concat([1, 2, 3].map((versao) => t(a.id, 0, { versao })));
    expect(proximaFolha(itensDaSemana(trilha, travada))).toBeUndefined();
    expect(pendencias(itensDaSemana(trilha, travada)).ajudar.map((i) => i.folha.id)).toEqual([a.id]);
  });
});

describe("pendencias", () => {
  it("separa o que corrigir e o que pode avançar", () => {
    const mat = acharSemana("matematica", 1)!.folhas.map((f) => t(f.id, f.total));
    const p = pendencias(itensDaSemana(trilha, [...mat, t("p1-a", null)]));
    expect(p.avancar).toEqual(["matematica"]);
    expect(p.corrigir.map((i) => i.folha.id)).toEqual(["p1-a"]);
  });
  it("da semana 6 vai para a revisão, e dela não passa enquanto não houver outro ciclo", () => {
    const avancar = (n: number) => pendencias(itensDaSemana({ ...trilha, semanas: { ...trilha.semanas, matematica: n } },
      acharSemana("matematica", n)!.folhas.map((f) => t(f.id, f.total)))).avancar;
    expect(avancar(6)).toEqual(["matematica"]);
    expect(avancar(7)).toEqual([]);
  });
});

it("ritmo conta sete dias, com hoje", () => {
  const lista = ["2026-03-10", "2026-03-04", "2026-03-03"].map((data) => t("m1-1", 1, { data }));
  expect(ritmo(lista, "2026-03-10")).toEqual({ folhas: 2, minutos: 10, ultima: "2026-03-10" });
  expect(ritmo([], "2026-03-10").ultima).toBeNull();
});

it("dataRelativa", () => {
  expect(["2026-03-01", "2026-02-28", "2026-02-26", "2026-02-01"].map((d) => dataRelativa(d, "2026-03-01")))
    .toEqual(["hoje", "ontem", "há 3 dias", "01/02/2026"]);
});

it("explicar cita o mínimo que realmente passa", () => {
  const f = acharFolha("m2-1")!; // 20 questões, meta de 10 a 15 min
  expect(explicar(f, { acertos: 17, total: 20, minutos: 12 }).frase).toContain("18 acertos");
  expect(explicar(f, { acertos: 20, total: 20, minutos: 23 }).frase).toContain("22 min");
  for (const total of [5, 10, 20, 25, 30]) {
    const frase = explicar(f, { acertos: 0, total, minutos: 1 }).frase;
    const minimo = Number(/(\d+) acertos/.exec(frase)![1]);
    expect(avaliar(f, { acertos: minimo, total, minutos: 1 })).toBe("dominou");
    expect(avaliar(f, { acertos: minimo - 1, total, minutos: 1 })).not.toBe("dominou");
  }
});
