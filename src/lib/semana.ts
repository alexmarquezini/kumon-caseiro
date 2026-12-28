import { avaliar, decidirSemana, LIMITES, situacao, type Resultado, type Situacao, type Tentativa } from "./avaliacao";
import { acharSemana, materias, type Folha, type Materia } from "./conteudo";
import type { Dia } from "./conteudo/tipos";

export type Item = { folha: Folha; s: Situacao };
export const dias: Dia[] = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];

export const itensDaMateria = (materia: Materia, semana: number, tentativas: Tentativa[]): Item[] =>
  acharSemana(materia, semana)!.folhas.map((folha) => ({ folha, s: situacao(folha, tentativas) }));

/** As folhas da semana atual de todas as matérias, na ordem dos dias. */
export const itensDaSemana = (semanas: Record<Materia, number>, tentativas: Tentativa[]): Item[] =>
  materias.flatMap((m) => itensDaMateria(m, semanas[m], tentativas))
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

/** Diz em uma frase por que o resultado passa ou não. */
export function explicar(
  folha: Pick<Folha, "meta" | "precisaoMinima" | "tempoConta">,
  t: { acertos: number; total: number; minutos: number | null },
): { resultado: Resultado; frase: string } {
  const resultado = avaliar(folha, t);
  const minimo = Math.ceil(t.total * folha.precisaoMinima - 1e-9);
  const limite = Math.floor(folha.meta[1] * LIMITES.folgaTempo);
  const frase = {
    dominou: folha.tempoConta && t.minutos !== null ? "Passa, com tempo dentro da meta." : "Passa.",
    passou: "Passa, mas com tempo acima da meta.",
    repetir: t.acertos < minimo
      ? `Volta para repetir: passa com ${minimo} acertos ou mais.`
      : `Os acertos bastam, mas o tempo passou do limite de ${limite} min.`,
    reforcar: `Explique a ideia antes de repetir: passa com ${minimo} acertos ou mais.`,
  }[resultado];
  return { resultado, frase };
}
