import { matematica } from "./matematica";
import { portugues } from "./portugues";
import type { Folha, Materia, Semana } from "./tipos";

export type { Bloco, Folha, Materia, Questao, Semana } from "./tipos";

export const trilhas: Record<Materia, Semana[]> = { matematica, portugues };
export const nomeMateria: Record<Materia, string> = { matematica: "Matemática", portugues: "Português" };
export const materias: Materia[] = ["matematica", "portugues"];

const porId = new Map<string, Folha>(
  materias.flatMap((m) => trilhas[m].flatMap((s) => s.folhas.map((f) => [f.id, f] as const))),
);

export const acharFolha = (id: string) => porId.get(id);
export const acharSemana = (m: Materia, n: number) => trilhas[m].find((s) => s.numero === n);
