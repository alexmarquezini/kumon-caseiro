import { decidirSemana, situacao, type Situacao, type Tentativa } from "./avaliacao";
import { acharSemana, folhasDaSemana, materias, type Folha, type Materia, type Retomadas } from "./conteudo";
import type { Dia } from "./conteudo/tipos";

export type Item = { folha: Folha; s: Situacao };
export const dias: Dia[] = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];

export const itensDaMateria = (materia: Materia, semana: number, tentativas: Tentativa[], retomadas: Retomadas): Item[] =>
  folhasDaSemana(materia, semana, retomadas).map((folha) => ({ folha, s: situacao(folha, tentativas) }));

type Trilha = { semanas: Record<Materia, number>; retomadas: Retomadas };

/** As folhas da semana atual de todas as matérias, na ordem dos dias. */
export const itensDaSemana = ({ semanas, retomadas }: Trilha, tentativas: Tentativa[]): Item[] =>
  materias.flatMap((m) => itensDaMateria(m, semanas[m], tentativas, retomadas))
    .sort((a, b) => dias.indexOf(a.folha.dia) - dias.indexOf(b.folha.dia));

/** Depende da criança: fora ficam as que passaram, as entregues e as que pedem ajuda de um adulto. */
export const estaComAluno = ({ s }: Item) => !s.concluida && s.estado !== "corrigir" && s.estado !== "travou";

/** Primeiro as folhas inéditas, na ordem dos dias; depois as repetições. */
export function proximaFolha(itens: Item[]): Item | undefined {
  return itens.find(({ s }) => s.estado === "a-fazer") ?? itens.find(estaComAluno);
}

/** O que depende do responsável. */
export function pendencias(itens: Item[]) {
  const daMateria = (m: Materia) => itens.filter((i) => i.folha.materia === m).map((i) => i.s);
  return {
    corrigir: itens.filter(({ s }) => s.estado === "corrigir"),
    ajudar: itens.filter(({ s }) => s.estado === "reforcar" || s.estado === "travou"),
    avancar: materias.filter((m) => {
      const s = daMateria(m);
      const atual = itens.find((i) => i.folha.materia === m)?.folha.semana;
      return s.length > 0 && decidirSemana(s) === "avancar" && acharSemana(m, atual! + 1) !== undefined;
    }),
  };
}

const diasEntre = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 86400000);

/** Ritmo dos últimos 7 dias, contando hoje. */
export function ritmo(tentativas: Tentativa[], hoje: string) {
  const recentes = tentativas.filter((t) => { const d = diasEntre(t.data, hoje); return d >= 0 && d < 7; });
  return {
    folhas: recentes.length,
    minutos: recentes.reduce((soma, t) => soma + (t.minutos ?? 0), 0),
    ultima: tentativas.reduce<string | null>((maior, t) => (!maior || t.data > maior ? t.data : maior), null),
  };
}

export function dataRelativa(data: string, hoje: string) {
  const d = diasEntre(data, hoje);
  if (d === 0) return "hoje";
  if (d === 1) return "ontem";
  if (d > 1 && d < 7) return `há ${d} dias`;
  return data.split("-").reverse().join("/");
}
