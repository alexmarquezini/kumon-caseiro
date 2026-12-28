import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { materias, trilhas } from "../src/lib/conteudo";
import { assuntos } from "../src/lib/conteudo/assuntos";
import { montarRetomada } from "../src/lib/conteudo/retomada";
import { gerarPdf } from "../src/lib/pdf";

const folhas = materias.flatMap((m) => trilhas[m].flatMap((s) => s.folhas));
const semanais = folhas.filter((f) => !f.diagnostica);
const paginas = async (folha: (typeof folhas)[number], versao: number, gabarito: boolean) =>
  (await PDFDocument.load(await gerarPdf([{ folha, versao }], "Aluna", gabarito))).getPageCount();

it.each(semanais.map((f) => [f.id, f] as const))("%s cabe em uma página, com gabarito em outra", async (_, folha) => {
  for (const versao of [1, 2, 3]) {
    expect(await paginas(folha, versao, false)).toBe(1);
    expect(await paginas(folha, versao, true)).toBe(1);
  }
});

it("aceita nomes longos ou com caracteres incomuns", async () => {
  await expect(gerarPdf([{ folha: folhas[0], versao: 1 }], "Żółć 🌟 Maria Antonieta de Albuquerque", false)).resolves.toBeTruthy();
});

it("a revisão cabe em frente e verso", async () => {
  for (const f of folhas.filter((x) => x.diagnostica)) {
    expect(await paginas(f, 1, false), f.id).toBeLessThanOrEqual(2);
    expect(await paginas(f, 1, true), f.id).toBe(1);
  }
});

it("qualquer retomada cabe em uma página", async () => {
  for (const m of materias) {
    const ids = assuntos.filter((a) => a.materia === m && a.sortear).map((a) => a.id);
    for (const [k, id] of ids.entries())
      for (const lista of [[id], [id, ids[(k + 1) % ids.length], ids[(k + 5) % ids.length]]])
        expect(await paginas(montarRetomada(m, 3, lista)!, 1, false), lista.join()).toBe(1);
  }
});
