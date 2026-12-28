import { ingles } from "./ingles";
import { matematica } from "./matematica";
import { portugues } from "./portugues";
import { idRetomada, montarRetomada, type Retomadas } from "./retomada";
import { revisoes } from "./revisao";
import type { Folha, Materia, Semana } from "./tipos";

export type { Retomadas } from "./retomada";
export type { Bloco, Folha, Materia, Questao, Semana } from "./tipos";

/**
 * As etapas são numeradas em sequência, e é esse número que fica no banco.
 * Cada ciclo ocupa sete: seis semanas e a revisão. O Ciclo 2 vai de 8 a 14.
 */
export const SEMANAS_POR_CICLO = 6;
export const trilhas: Record<Materia, Semana[]> = {
  matematica: [...matematica, revisoes.matematica],
  portugues: [...portugues, revisoes.portugues],
  ingles: [...ingles, revisoes.ingles],
};
export const nomeMateria: Record<Materia, string> = { matematica: "Matemática", portugues: "Português", ingles: "Inglês" };
export const materias: Materia[] = ["matematica", "portugues", "ingles"];

export function etapa(numero: number) {
  const posicao = (numero - 1) % (SEMANAS_POR_CICLO + 1) + 1;
  const ciclo = Math.floor((numero - 1) / (SEMANAS_POR_CICLO + 1)) + 1;
  const revisao = posicao > SEMANAS_POR_CICLO;
  return { ciclo, semana: posicao, revisao, nome: revisao ? "revisão" : `semana ${posicao}` };
}
/** "Ciclo 1, semana 3" ou "Ciclo 1, revisão". */
export const nomeCompleto = (numero: number) => `Ciclo ${etapa(numero).ciclo}, ${etapa(numero).nome}`;

export const acharSemana = (m: Materia, n: number) => trilhas[m].find((s) => s.numero === n);

/** As folhas da trilha e, se houver, a retomada feita para este aluno. */
export function folhasDaSemana(m: Materia, n: number, retomadas: Retomadas): Folha[] {
  const retomada = montarRetomada(m, n, retomadas[idRetomada(m, n)] ?? []);
  return [...(acharSemana(m, n)?.folhas ?? []), ...(retomada ? [retomada] : [])];
}

const porId = new Map<string, Folha>(
  materias.flatMap((m) => trilhas[m].flatMap((s) => s.folhas.map((f) => [f.id, f] as const))),
);

export function acharFolha(id: string, retomadas: Retomadas = {}) {
  const fixa = porId.get(id);
  if (fixa || !Object.hasOwn(retomadas, id)) return fixa;
  const [, letra, numero] = /^([mpi])(\d+)-r$/.exec(id) ?? [];
  const materia = materias.find((m) => m[0] === letra);
  return materia && montarRetomada(materia, Number(numero), retomadas[id]);
}
