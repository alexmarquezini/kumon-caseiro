import { describe, expect, it } from "vitest";
import { conferirSenha, gerarHash, HASH_FALSO } from "../src/lib/senha";
import { dataValida } from "../src/lib/site";

describe("senha", () => {
  it("confere só a senha certa", async () => {
    const hash = await gerarHash("folha-verde");
    expect(await conferirSenha("folha-verde", hash)).toBe(true);
    expect(await conferirSenha("folha-azul", hash)).toBe(false);
  });
  it("o hash falso nunca confere", async () => expect(await conferirSenha("", HASH_FALSO)).toBe(false));
});

describe("dataValida", () => {
  it.each(["2026-02-28", "2028-02-29"])("aceita %s", (d) => expect(dataValida(d)).toBe(true));
  it.each(["2026-02-31", "2026-13-01", "2026-1-1", "", "ontem"])("recusa %s", (d) => expect(dataValida(d)).toBe(false));
});
