import * as c from "./contas";
import { gerar, Sorteio, type Gerador } from "./contas";
import { extras } from "./extras";
import { ingles } from "./ingles";
import { portugues } from "./portugues";
import type { Bloco, Materia, Questao, Semana } from "./tipos";

export type Assunto = {
  id: string;
  materia: Materia;
  nome: string;
  /** Como o bloco aparece na folha de retomada. */
  bloco: Partial<Bloco>;
  /** Ausente na leitura: ela volta sozinha, porque toda semana traz um texto novo. */
  sortear?: (s: Sorteio, n: number) => Questao[];
};

const m = (id: string, nome: string, g: Gerador, bloco: Partial<Bloco> = {}): Assunto =>
  ({ id, materia: "matematica", nome, bloco: { colunas: 2, altura: 44, ...bloco }, sortear: (s, n) => gerar(s, n, g) });
const armada = { colunas: 3, altura: 110 } as const;

/** Junta as questões das folhas da trilha com as extras do mesmo assunto. */
const acervo = (trilha: Semana[], id: string) => [
  ...trilha.flatMap((s) => s.folhas.flatMap((f) => f.blocos(1).flatMap((b) => b.questoes))).filter((q) => q.assunto === id),
  ...(extras[id] ?? []),
].map((q) => ({ ...q, assunto: id }));

const lingua = (materia: Materia, id: string, nome: string, instrucao: string | undefined, questoes: Questao[]): Assunto =>
  ({ id, materia, nome, bloco: { colunas: 1, altura: 30, instrucao }, sortear: (s, n) => s.embaralhar(questoes).slice(0, n) });
const p = (id: string, nome: string, instrucao?: string) => lingua("portugues", id, nome, instrucao, acervo(portugues, id));
const i = (id: string, nome: string, instrucao?: string, questoes = acervo(ingles, id)) => lingua("ingles", id, nome, instrucao, questoes);

/** As dez palavras da lista, tiradas do texto da folha de vocabulário. */
const vocabulario = (semana: Semana): Assunto => {
  const folha = semana.folhas[0];
  const id = `vocabulario-${semana.numero}`;
  const palavras = folha.blocos(1)[0].texto!.paragrafos[0].slice(0, -1).split(";  ").map((x) => x.split(" = "));
  return i(id, folha.titulo, "Escreva em inglês.", palavras.map(([en, pt]) => ({ enunciado: `${pt}: ____________________`, resposta: en, assunto: id })));
};

const leitura = (id: string, materia: Materia): Assunto => ({ id, materia, nome: "Interpretação de texto", bloco: {} });

const lista: Assunto[] = [
  m("soma", "Adição", c.gSoma(120, 880)),
  m("subtracao", "Subtração com reagrupamento", (s) => (s.inteiro(0, 1) ? c.gSubZeros(s) : c.gSub(120, 900)(s))),
  m("multiplicacao", "Multiplicação e tabuada", (s) => (s.inteiro(0, 1) ? c.gMul([6, 9], [6, 9])(s) : c.gMul([24, 98], [3, 9])(s))),
  m("multiplicacao-armada", "Multiplicação por dois algarismos", c.gMulArmada, armada),
  m("divisao", "Divisão exata", c.gDiv([4, 9], [12, 60])),
  m("divisao-resto", "Divisão com resto", c.gDivResto([4, 9], [12, 98]), armada),
  m("divisores", "Divisores", c.gDivisores([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48]), { colunas: 1, instrucao: "Escreva todos os divisores." }),
  m("criterios", "Critérios de divisibilidade", c.gCriterios, { instrucao: "Circule os números pelos quais dá para dividir sem deixar resto." }),
  m("equivalentes", "Frações equivalentes", (s) => (s.inteiro(0, 1) ? c.gEquivalente(s) : c.gReduzida(s)), { instrucao: "Descubra o número que falta." }),
  m("simplificar", "Simplificação de frações", c.gIrredutivel, { instrucao: "Simplifique até não dar mais." }),
  m("mmc", "Mínimo múltiplo comum", c.gMmc),
  m("primos", "Primos e fatoração", c.gFatorar, { altura: 60, instrucao: "Escreva como multiplicação de primos." }),
  m("comparar", "Comparação de frações", c.gComparar, { instrucao: "Complete com >, < ou =." }),
  m("fracoes-mesmo", "Frações com o mesmo denominador", c.gFracMesmoDen),
  m("fracoes-diferentes", "Frações com denominadores diferentes", (s) => (s.inteiro(0, 1) ? c.gFracMultiplos(s) : c.gFracQuaisquer(s)), { altura: 80 }),
  m("fracao-de", "Fração de uma quantidade", c.gFracDe),
  m("mistos", "Números mistos", c.gParaMisto, { instrucao: "Escreva como número misto." }),
  m("decimais", "Soma e subtração de decimais", c.gSomaDecimal, armada),
  m("potencia-10", "Multiplicar e dividir por 10, 100 e 1000", c.gPotencia10),
  m("fracao-decimal", "De fração para decimal", c.gFracDecimal, { instrucao: "Escreva como número decimal." }),
  m("porcentagem", "Porcentagem", c.gPorcentagem),

  p("mas-mais", "Mas ou mais"),
  p("porques", "Porquês", "Complete com por que, porque, por quê ou porquê."),
  p("mal-mau", "Mal ou mau"),
  p("a-ha", "A ou há"),
  p("onde-aonde", "Onde ou aonde"),
  p("s-z-c", "S, ss, z ou ç", "Reescreva a palavra com a letra que falta."),
  p("traz-tras", "Traz ou trás"),
  p("sessao-secao", "Sessão ou seção"),
  p("acento", "Acentuação", "Reescreva com o acento que falta."),
  p("acento-diferencial", "É ou e, tem ou têm, pode ou pôde", "Escolha a palavra certa."),
  p("concordancia", "Concordância", "Escolha a forma certa."),
  p("virgula", "Vírgula", "Reescreva com as vírgulas que faltam."),
  leitura("leitura-pt", "portugues"),

  ...ingles.filter((s) => s.numero <= 6).map(vocabulario),
  i("to-be", "Verbo to be", "Complete com am, is ou are."),
  // As frases da folha original dependem do título do bloco; as extras já dizem o que fazer.
  i("to-be-frases", "To be: negativa e pergunta", "Reescreva a frase como negativa ou como pergunta.", extras["to-be-frases"].map((q) => ({ ...q, assunto: "to-be-frases" }))),
  i("possessivos", "Possessivos", "Complete com My, His, Her, Our ou Their."),
  i("have-has", "Have ou has", "Complete com have ou has."),
  i("presente-simples", "Presente simples", "Escolha a forma certa."),
  i("dont-doesnt", "Don't ou doesn't", "Complete com don't ou doesn't."),
  i("a-an", "A ou an", "Complete com a ou an."),
  i("there-is", "There is ou there are", "Complete com is ou are."),
  i("preposicoes", "Preposições de lugar", "Complete com a preposição em inglês."),
  i("ordens", "Ordens na negativa", "Passe a ordem para a negativa."),
  i("can", "Can ou can't", "Complete com can ou can't."),
  i("presente-continuo", "Presente contínuo", "Escreva o verbo no presente contínuo. Exemplo: She ____ (eat) now. Resposta: is eating."),
  leitura("leitura-en", "ingles"),
];

const porId = new Map(lista.map((a) => [a.id, a]));
export const assuntos = [...porId.values()];
export const acharAssunto = (id: string) => porId.get(id);
