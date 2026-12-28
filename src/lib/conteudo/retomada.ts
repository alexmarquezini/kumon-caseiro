import { acharAssunto, type Assunto } from "./assuntos";
import { Sorteio } from "./contas";
import type { Dia, Folha, Materia } from "./tipos";

/** Assuntos de cada folha de retomada do aluno, por id da folha. Vem do banco. */
export type Retomadas = Record<string, string[]>;

export const QUESTOES_RETOMADA = 10;
const dia: Record<Materia, Dia> = { matematica: "Quarta", portugues: "Segunda", ingles: "Terça" };

export const idRetomada = (materia: Materia, semana: number) => `${materia[0]}${semana}-r`;

/**
 * Folha curta que abre espaço, na semana atual, para o que ficou fraco antes.
 * Os assuntos ficam gravados quando a semana começa, para a folha impressa não mudar se um resultado antigo for corrigido.
 */
export function montarRetomada(materia: Materia, semana: number, ids: string[]): Folha | undefined {
  const lista = ids.map(acharAssunto).filter((a): a is Assunto => a?.materia === materia && a.sortear !== undefined);
  if (!lista.length) return undefined;
  const id = idRetomada(materia, semana);
  const base = Math.floor(QUESTOES_RETOMADA / lista.length);
  const sobra = QUESTOES_RETOMADA % lista.length;
  return {
    id, materia, semana, dia: dia[materia],
    titulo: `Retomada: ${lista.map((a) => a.nome).join("; ")}`,
    dica: "Estes assuntos já apareceram e merecem mais um treino. Vá com calma: aqui o tempo não impede de passar.",
    meta: materia === "matematica" ? [8, 14] : [4, 8],
    precisaoMinima: 0.9,
    tempoConta: false,
    total: QUESTOES_RETOMADA,
    blocos: (versao) => {
      const s = new Sorteio(`${id}:${versao}`);
      return lista.map((a, k) => ({ titulo: a.nome, colunas: 2, ...a.bloco, questoes: a.sortear!(s, base + (k < sobra ? 1 : 0)) }));
    },
  };
}
