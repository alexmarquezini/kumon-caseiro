import { describe, expect, it } from "vitest";
import { balanco, planejar } from "../src/lib/adaptacao";
import { situacao, type Tentativa } from "../src/lib/avaliacao";
import { acharFolha, type Retomadas } from "../src/lib/conteudo";

let id = 0;
/** Folha corrigida em que só as questões dos `assuntos` saíram erradas. */
function erraTudoDe(folhaId: string, assuntos: string[], extra: Partial<Tentativa> = {}, retomadas: Retomadas = {}): Tentativa {
  const folha = acharFolha(folhaId, retomadas)!;
  const erradas = folha.blocos(extra.versao ?? 1).flatMap((b) => b.questoes).flatMap((q, i) => (assuntos.includes(q.assunto!) ? [i + 1] : []));
  return { id: ++id, folhaId, versao: 1, data: "2026-03-10", minutos: 1, acertos: folha.total - erradas.length, total: folha.total, erradas, observacao: null, ...extra };
}
const nomes = (lista: { id: string }[]) => lista.map((a) => a.id);
const voltam = (tentativas: Tentativa[], materia: "matematica" | "portugues" | "ingles" = "matematica") =>
  balanco(materia, tentativas, {}).filter((b) => b.volta).map((b) => b.assunto.id);

describe("balanco", () => {
  it("aponta só o assunto errado de uma folha mista", () => {
    expect(voltam([erraTudoDe("m4-5", ["mmc"])])).toEqual(["mmc"]);
    expect(voltam([erraTudoDe("m4-5", [])])).toEqual([]);
  });
  it("ignora folha sem correção e de outra matéria", () => {
    expect(balanco("matematica", [erraTudoDe("m1-1", [], { acertos: null }), erraTudoDe("p1-a", [])], {})).toEqual([]);
  });
  it("olha só as duas folhas mais recentes do assunto", () => {
    const ruim = erraTudoDe("m2-1", ["subtracao"]);
    const boa = (versao: number) => erraTudoDe("m2-1", [], { versao });
    expect(voltam([ruim, boa(2)])).toEqual(["subtracao"]);
    expect(voltam([ruim, boa(2), boa(3)])).toEqual([]);
  });
  it("um deslize em muitas questões não traz o assunto de volta", () => {
    expect(voltam([erraTudoDe("m2-1", [], { acertos: 18, erradas: [3, 7] })])).toEqual([]);
  });
  it("sem as questões marcadas, divide os erros por igual", () => {
    const b = balanco("matematica", [erraTudoDe("m1-4", [], { acertos: 10 })], {});
    expect(b.reduce((n, x) => n + x.erros, 0)).toBeCloseTo(10);
    expect(b.every((x) => x.volta)).toBe(true);
  });
  it("tempo acima da meta traz de volta só o assunto principal, e só onde o tempo conta", () => {
    expect(voltam([erraTudoDe("m4-4", [], { minutos: 16 })])).toEqual(["fracoes-mesmo"]);
    expect(voltam([erraTudoDe("m4-5", [], { minutos: 19 })])).toEqual([]);
    expect(voltam([erraTudoDe("p1-a", [], { minutos: 60 })], "portugues")).toEqual([]);
  });
  it("na revisão, um erro pesa mais do que os acertos anteriores", () => {
    expect(voltam([erraTudoDe("m4-1", []), erraTudoDe("m7-rev", ["mmc"])])).toEqual(["mmc"]);
    expect(voltam([erraTudoDe("m4-1", ["mmc"]), erraTudoDe("m7-rev", [])])).toEqual([]);
  });
});

describe("planejar", () => {
  it("não repete o que a próxima semana já treina", () => {
    const { retomar, jaTreina } = planejar("matematica", 2, [erraTudoDe("m1-1", ["subtracao", "soma"])], {});
    expect(nomes(jaTreina)).toEqual(["subtracao"]);
    expect(nomes(retomar)).toEqual(["soma"]);
  });
  it("leva no máximo três, dos mais fracos para os menos", () => {
    const t = [erraTudoDe("m4-5", ["mmc", "comparar", "criterios", "divisao-resto", "subtracao"]), erraTudoDe("m4-1", [], { data: "2026-03-11" })];
    const { retomar } = planejar("matematica", 5, t, {});
    expect(retomar).toHaveLength(3);
    expect(nomes(retomar)).not.toContain("mmc");
  });
  it("deixa a leitura de fora e não cria retomada na revisão", () => {
    expect(planejar("portugues", 2, [erraTudoDe("p1-b", ["leitura-pt"])], {}).retomar).toEqual([]);
    expect(planejar("matematica", 7, [erraTudoDe("m6-4", ["porcentagem"])], {}).retomar).toEqual([]);
  });
  it("abre o Ciclo 2 pelo que a revisão mostrou", () => {
    expect(nomes(planejar("matematica", 8, [erraTudoDe("m7-rev", ["mmc", "decimais"])], {}).retomar).sort()).toEqual(["decimais", "mmc"]);
  });
  it("quem vai bem na retomada deixa de ver o assunto; quem vai mal vê de novo", () => {
    const r = { "p2-r": ["mas-mais"] };
    const antes = [erraTudoDe("p1-a", ["mas-mais"])];
    expect(nomes(planejar("portugues", 2, antes, {}).retomar)).toEqual(["mas-mais"]);
    const boa = [1, 2].map((versao) => erraTudoDe("p2-r", [], { versao }, r));
    expect(planejar("portugues", 3, [...antes, ...boa], r).retomar).toEqual([]);
    expect(nomes(planejar("portugues", 3, [...antes, erraTudoDe("p2-r", ["mas-mais"], {}, r)], r).retomar)).toEqual(["mas-mais"]);
  });
});

it("a revisão termina com qualquer resultado", () => {
  const rev = acharFolha("m7-rev")!;
  expect(situacao(rev, [erraTudoDe("m7-rev", ["mmc"], { acertos: 3 })])).toMatchObject({ estado: "revisada", concluida: true });
  expect(situacao(rev, [erraTudoDe("m7-rev", [], { acertos: null })])).toMatchObject({ estado: "corrigir", concluida: false });
});
