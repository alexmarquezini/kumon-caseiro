import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { materias, trilhas } from "../src/lib/conteudo";
import { gerarPdf } from "../src/lib/pdf";

const folhas = materias.flatMap((m) => trilhas[m].flatMap((s) => s.folhas));

it.each(folhas.map((f) => [f.id, f] as const))("%s cabe em uma página, com gabarito em outra", async (_, folha) => {
  for (const versao of [1, 2, 3]) {
    expect((await PDFDocument.load(await gerarPdf([{ folha, versao }], "Aluna", false))).getPageCount()).toBe(1);
    expect((await PDFDocument.load(await gerarPdf([{ folha, versao }], "Aluna", true))).getPageCount()).toBe(1);
  }
});

it("aceita nomes longos ou com caracteres incomuns", async () => {
  await expect(gerarPdf([{ folha: folhas[0], versao: 1 }], "Żółć 🌟 Maria Antonieta de Albuquerque", false)).resolves.toBeTruthy();
});
