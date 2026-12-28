import { describe, expect, it } from "vitest";
import { avaliar, decidirSemana, situacao, type Tentativa } from "../src/lib/avaliacao";
import { acharFolha } from "../src/lib/conteudo";

const conta = acharFolha("m2-1")!; // 20 questões, meta de 10 a 15 min
const texto = acharFolha("p2-b")!; // 5 questões
const t = (versao: number, acertos: number | null, minutos: number | null = 12): Tentativa => ({
  id: versao, folhaId: "m2-1", versao, data: "2026-01-01", minutos, acertos, total: 20, erradas: [], observacao: null,
});

describe("avaliar", () => {
  it.each([
    [20, 15, "dominou"], [18, 15, "dominou"], [18, 16, "passou"], [18, 22, "passou"], [18, 23, "repetir"],
    [17, 10, "repetir"], [16, 10, "repetir"], [15, 10, "reforcar"],
  ])("%i acertos em %i min: %s", (acertos, minutos, r) => expect(avaliar(conta, { acertos, minutos, total: 20 })).toBe(r));
  it("na leitura, 4 de 5 passa e o tempo não conta", () => {
    expect(avaliar(texto, { acertos: 4, total: 5, minutos: 60 })).toBe("dominou");
    expect(avaliar(texto, { acertos: 3, total: 5, minutos: 10 })).toBe("repetir");
    expect(avaliar(texto, { acertos: 2, total: 5, minutos: 10 })).toBe("reforcar");
  });
});

describe("situacao", () => {
  it("segue o ciclo de uma folha", () => {
    expect(situacao(conta, [])).toMatchObject({ estado: "a-fazer", proximaVersao: 1 });
    expect(situacao(conta, [t(1, null)])).toMatchObject({ estado: "corrigir", proximaVersao: 1 });
    expect(situacao(conta, [t(1, 17)])).toMatchObject({ estado: "repetir", proximaVersao: 2, concluida: false });
    expect(situacao(conta, [t(1, 17), t(2, 19)])).toMatchObject({ estado: "dominou", concluida: true });
    expect(situacao(conta, [t(1, 19), t(2, 10)])).toMatchObject({ concluida: true });
    expect(situacao(conta, [t(1, 10), t(2, 12), t(3, 14)])).toMatchObject({ estado: "travou" });
  });
});

describe("decidirSemana", () => {
  const ok = situacao(conta, [t(1, 20)]);
  const repete = situacao(conta, [t(1, 17)]);
  const falta = situacao(conta, []);
  const travou = situacao(conta, [t(1, 10), t(2, 12), t(3, 14)]);
  it("decide pelo conjunto", () => {
    expect(decidirSemana([ok, ok])).toBe("avancar");
    expect(decidirSemana([ok, repete])).toBe("repetir");
    expect(decidirSemana([ok, repete, falta])).toBe("em-andamento");
    expect(decidirSemana([ok, travou, falta])).toBe("mudar");
  });
});
