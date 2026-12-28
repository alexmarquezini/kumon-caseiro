import { LIMITES, type Tentativa } from "./avaliacao";
import { acharFolha, etapa, folhasDaSemana, type Folha, type Materia, type Questao, type Retomadas } from "./conteudo";
import { assuntos, type Assunto } from "./conteudo/assuntos";

export type Balanco = {
  assunto: Assunto;
  /** Somados nas folhas mais recentes em que o assunto apareceu. */
  questoes: number;
  erros: number;
  /** A última folha dedicada ao assunto passou da meta de tempo. */
  devagar: boolean;
  volta: boolean;
};

type Aparicao = { questoes: number; erros: number; devagar: boolean; diagnostica: boolean };

const porAssunto = (questoes: Questao[]) => Map.groupBy(questoes.map((q, i) => ({ id: q.assunto, numero: i + 1 })), (q) => q.id);

function aparicoes(folha: Folha, t: Tentativa & { acertos: number }): [string | undefined, Aparicao][] {
  const questoes = folha.blocos(t.versao).flatMap((b) => b.questoes);
  const erradas = new Set(t.erradas);
  // Quem corrige pode digitar só os acertos. Os erros sem número são divididos por igual entre as outras questões.
  const semNumero = Math.max(0, t.total - t.acertos - erradas.size);
  const chance = semNumero ? semNumero / (questoes.length - erradas.size) : 0;
  const acimaDaMeta = folha.tempoConta && t.minutos !== null && t.minutos > folha.meta[1];
  return [...porAssunto(questoes)].map(([id, qs]) => [id, {
    questoes: qs.length,
    erros: qs.reduce((soma, q) => soma + (erradas.has(q.numero) ? 1 : chance), 0),
    // Em folha mista não dá para saber qual assunto demorou.
    devagar: acimaDaMeta && qs.length * 2 >= questoes.length,
    diagnostica: folha.diagnostica === true,
  }]);
}

/** O que cada assunto já visto mostra hoje, dos mais fracos para os mais firmes. */
export function balanco(materia: Materia, tentativas: Tentativa[], retomadas: Retomadas): Balanco[] {
  const historico = new Map<string | undefined, Aparicao[]>();
  for (const t of tentativas) { // já vêm em ordem de data
    const folha = acharFolha(t.folhaId, retomadas);
    if (folha?.materia !== materia || t.acertos === null) continue;
    for (const [id, a] of aparicoes(folha, { ...t, acertos: t.acertos })) historico.set(id, [...(historico.get(id) ?? []), a]);
  }
  return assuntos.flatMap((assunto) => {
    const todas = historico.get(assunto.id);
    if (!todas) return [];
    const ultima = todas.at(-1)!;
    // A revisão é feita sem ajuda e com tudo misturado: o que ela mostra vale mais do que o treino anterior.
    const recentes = ultima.diagnostica ? [ultima] : todas.slice(-LIMITES.folhasPorAssunto);
    const questoes = recentes.reduce((n, a) => n + a.questoes, 0);
    const erros = recentes.reduce((n, a) => n + a.erros, 0);
    return [{ assunto, questoes, erros, devagar: ultima.devagar, volta: erros / questoes > LIMITES.errosParaVoltar || ultima.devagar }];
  }).sort((a, b) => Number(b.volta) - Number(a.volta) || b.erros / b.questoes - a.erros / a.questoes);
}

/**
 * O que levar de volta ao começar a etapa `destino`.
 * `retomar` vira uma folha extra; `jaTreina` são assuntos que as folhas da própria semana já cobrem bem.
 */
export function planejar(materia: Materia, destino: number, tentativas: Tentativa[], retomadas: Retomadas) {
  if (etapa(destino).revisao) return { retomar: [], jaTreina: [] };
  const fracos = balanco(materia, tentativas, retomadas).filter((b) => b.volta && b.assunto.sortear).map((b) => b.assunto);
  const daSemana = porAssunto(folhasDaSemana(materia, destino, {}).flatMap((f) => f.blocos(1).flatMap((b) => b.questoes)));
  const treina = (a: Assunto) => (daSemana.get(a.id)?.length ?? 0) >= LIMITES.questoesQueBastam;
  return {
    retomar: fracos.filter((a) => !treina(a)).slice(0, LIMITES.assuntosPorRetomada),
    jaTreina: fracos.filter(treina),
  };
}
