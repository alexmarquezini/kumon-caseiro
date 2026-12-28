import type { Bloco, Dia, Folha, Questao, Semana } from "./tipos";
import * as c from "./contas";
import { Sorteio, conta, contas, divisores, equivalente, gerar, irredutivel, reduzida, somaFracoes } from "./contas";

type Montagem = (s: Sorteio) => Bloco[];

/**
 * `primeira` fixa as questões da versão 1 (as folhas que já existiam em papel);
 * nas repetições, `outras` sorteia números novos com a mesma dificuldade.
 */
function folha(
  semana: number,
  n: number,
  dia: Dia,
  titulo: string,
  meta: [number, number],
  dica: string,
  outras: Montagem,
  primeira?: () => Bloco[],
): Folha {
  const id = `m${semana}-${n}`;
  const blocos = (versao: number) => (versao === 1 && primeira ? primeira() : outras(new Sorteio(`${id}:${versao}`)));
  const total = blocos(1).reduce((t, b) => t + b.questoes.length, 0);
  return { id, materia: "matematica", semana, dia, titulo, dica, meta, precisaoMinima: 0.9, tempoConta: true, total, blocos };
}

const grade = (questoes: Questao[], titulo?: string, extra: Partial<Bloco> = {}): Bloco => ({
  titulo,
  colunas: 2,
  questoes,
  ...extra,
});

const mistura = (s: Sorteio, ...grupos: Questao[][]) => s.embaralhar(grupos.flat());

const D_PARES = "Para achar divisores, procure os pares que multiplicados dão o número: 1 e 36, 2 e 18, 3 e 12, 4 e 9, 6 e 6.";
const D_FRACAO = "Em frações equivalentes, multiplique ou divida em cima e embaixo pelo mesmo número. Nunca some.";

const semana1: Semana = {
  numero: 1,
  materia: "matematica",
  titulo: "Operações, frações e divisores",
  objetivo: "Retomar as quatro operações e apresentar frações equivalentes.",
  folhas: [
    folha(1, 1, "Segunda", "Adição e subtração com reagrupamento", [15, 20],
      "Travou em uma conta por mais de 1 minuto? Circule, siga em frente e volte no final.",
      (s) => [
        grade([
          ...gerar(s, 5, c.gSoma(25, 99)), ...gerar(s, 5, c.gSoma(120, 880)),
          ...gerar(s, 10, c.gSub(120, 900)),
          ...gerar(s, 2, (r) => conta(`${r.inteiro(120, 300)} + ${r.inteiro(25, 90)} - ${r.inteiro(15, 90)}`)),
          ...gerar(s, 4, (r) => conta(`${r.inteiro(21, 55) * 10} + ${r.inteiro(12, 38) * 10}`)),
          ...gerar(s, 4, c.gSubZeros),
        ]),
      ],
      () => [grade(contas(
        "48 + 37", "65 + 29", "84 + 58", "127 + 45", "236 + 78", "349 + 182", "415 + 297", "582 + 349", "708 + 195", "864 + 377",
        "95 - 38", "82 - 47", "71 - 36", "104 - 49", "132 - 75", "210 - 86", "305 - 148", "423 - 267", "500 - 234", "612 - 385",
        "145 + 56 - 32", "230 - 45 + 18", "350 + 170", "420 - 180", "540 + 290", "610 - 270", "83 + 67", "154 - 68", "700 - 345", "1000 - 472",
      ))]),
    folha(1, 2, "Terça", "Multiplicação direta e tabuada", [10, 15],
      "Nas contas maiores, separe: 24 × 3 é 20 × 3 mais 4 × 3.",
      (s) => [grade([
        ...gerar(s, 10, c.gMul([6, 9], [3, 9])), ...gerar(s, 8, c.gMul([24, 98], [2, 6])),
        ...gerar(s, 4, c.gMul([110, 250], [3, 6])), ...gerar(s, 3, c.gMulDezenas),
      ])],
      () => [grade(contas(
        "7 × 8", "9 × 6", "8 × 6", "7 × 7", "9 × 8", "8 × 4", "9 × 7", "6 × 7", "8 × 8", "9 × 9", "24 × 3", "35 × 4", "42 × 5",
        "56 × 2", "63 × 3", "74 × 4", "85 × 6", "92 × 5", "115 × 3", "124 × 4", "230 × 3", "150 × 6", "45 × 20", "60 × 70", "80 × 90",
      ))]),
    folha(1, 3, "Quarta", "Divisão exata e divisores", [15, 20], D_PARES,
      (s) => [
        grade([...gerar(s, 8, c.gDiv([6, 9], [6, 9])), ...gerar(s, 12, c.gDiv([3, 9], [12, 60]))], "Divisões"),
        grade(gerar(s, 5, c.gDivisores([12, 16, 18, 20, 24, 28, 30, 32, 36, 40])), "Escreva todos os divisores", { colunas: 1 }),
      ],
      () => [
        grade(contas(
          "72 ÷ 8", "56 ÷ 7", "81 ÷ 9", "64 ÷ 8", "54 ÷ 6", "96 ÷ 3", "84 ÷ 4", "75 ÷ 5", "108 ÷ 9", "132 ÷ 6",
          "144 ÷ 12", "175 ÷ 5", "216 ÷ 4", "280 ÷ 7", "360 ÷ 6", "450 ÷ 9", "500 ÷ 25", "640 ÷ 8", "720 ÷ 9", "900 ÷ 30",
        ), "Divisões"),
        grade([12, 18, 24, 30, 36].map(divisores), "Escreva todos os divisores", { colunas: 1 }),
      ]),
    folha(1, 4, "Quinta", "Frações equivalentes e simplificação", [10, 15], D_FRACAO,
      (s) => [
        grade([...gerar(s, 8, c.gEquivalente), ...gerar(s, 6, c.gReduzida)], "Descubra o número que falta"),
        grade(gerar(s, 6, c.gIrredutivel), "Simplifique até não dar mais"),
      ],
      () => [
        grade([
          equivalente(1, 2, 4, "n"), equivalente(2, 3, 3, "n"), equivalente(3, 4, 4, "n"), equivalente(1, 5, 4, "n"),
          equivalente(4, 5, 3, "n"), equivalente(2, 7, 3, "n"), equivalente(3, 8, 3, "n"), equivalente(5, 6, 3, "n"),
          reduzida(6, 10, 2, "d"), reduzida(8, 12, 4, "d"), reduzida(10, 25, 5, "d"), reduzida(14, 21, 7, "d"),
          reduzida(15, 20, 5, "n"), reduzida(18, 24, 6, "d"),
        ], "Descubra o número que falta"),
        grade([irredutivel(6, 8), irredutivel(10, 15), irredutivel(12, 16), irredutivel(14, 28), irredutivel(20, 30), irredutivel(25, 100)],
          "Simplifique até não dar mais"),
      ]),
    folha(1, 5, "Sexta", "Desafio misto", [10, 15],
      "Para somar ou subtrair frações com o mesmo denominador, mantenha o de baixo e opere só o de cima.",
      (s) => [
        grade(mistura(s, gerar(s, 3, c.gSoma(120, 480)), gerar(s, 2, c.gSubZeros), gerar(s, 3, c.gMul([12, 45], [4, 7])), gerar(s, 2, c.gDiv([4, 9], [12, 40]))), "Cálculo"),
        grade(gerar(s, 10, c.gFracMesmoDen), "Frações com o mesmo denominador"),
      ],
      () => [
        grade(contas("250 + 380", "500 - 185", "12 × 7", "84 ÷ 7", "15 × 6", "144 ÷ 12", "320 ÷ 4", "45 × 4", "630 - 270", "90 × 40"), "Cálculo"),
        grade([
          somaFracoes(2, 7, "+", 3, 7), somaFracoes(1, 5, "+", 2, 5), somaFracoes(4, 9, "+", 3, 9), somaFracoes(5, 8, "-", 2, 8),
          somaFracoes(7, 10, "-", 4, 10), somaFracoes(6, 11, "+", 4, 11), somaFracoes(8, 15, "-", 3, 15), somaFracoes(1, 4, "+", 2, 4),
          somaFracoes(9, 12, "-", 5, 12), somaFracoes(3, 6, "+", 2, 6),
        ], "Frações com o mesmo denominador"),
      ]),
  ],
};

const semana2: Semana = {
  numero: 2,
  materia: "matematica",
  titulo: "Ritmo na subtração e nas frações",
  objetivo: "Automatizar a subtração com reagrupamento e firmar a ideia de fator nas frações equivalentes.",
  folhas: [
    folha(2, 1, "Segunda", "Subtração com reagrupamento", [10, 15],
      "Confira somando de volta: em 52 - 27 = 25, 25 + 27 tem que dar 52.",
      (s) => [grade([...gerar(s, 6, c.gSub(50, 99)), ...gerar(s, 8, c.gSub(104, 480)), ...gerar(s, 6, c.gSubZeros)])],
      () => [grade(contas(
        "52 - 27", "74 - 38", "81 - 46", "93 - 57", "105 - 48", "124 - 69", "153 - 76", "215 - 88", "304 - 127", "412 - 245",
        "500 - 168", "603 - 275", "710 - 384", "800 - 437", "905 - 548", "1000 - 625", "240 - 75", "450 - 185", "630 - 275", "820 - 365",
      ))]),
    folha(2, 2, "Terça", "Multiplicação ágil", [8, 12],
      "Esqueceu 7 × 8? Parta de um vizinho que você sabe: 7 × 7 = 49, mais 7.",
      (s) => [grade([...gerar(s, 8, c.gMul([6, 9], [6, 9])), ...gerar(s, 7, c.gMul([32, 98], [2, 6])), ...gerar(s, 3, c.gMul([110, 260], [3, 5])), ...gerar(s, 2, c.gMulDezenas)])],
      () => [grade(contas(
        "8 × 7", "9 × 8", "7 × 6", "9 × 7", "8 × 8", "9 × 9", "6 × 9", "7 × 8", "36 × 3", "45 × 4",
        "52 × 5", "64 × 3", "78 × 2", "83 × 4", "95 × 3", "120 × 5", "140 × 4", "250 × 3", "40 × 50", "70 × 80",
      ))]),
    folha(2, 3, "Quarta", "Divisão e divisores em pares", [10, 15], D_PARES,
      (s) => [
        grade([...gerar(s, 12, c.gDiv([4, 9], [9, 60])), ...gerar(s, 3, c.gDiv([25, 25], [12, 40]))], "Divisões"),
        grade(gerar(s, 5, c.gDivisores([16, 20, 24, 28, 30, 36, 40, 42, 45, 48])), "Escreva todos os divisores", { colunas: 1 }),
      ],
      () => [
        grade(contas("96 ÷ 8", "84 ÷ 7", "72 ÷ 6", "108 ÷ 12", "125 ÷ 5", "168 ÷ 4", "196 ÷ 7", "225 ÷ 5", "280 ÷ 4", "360 ÷ 9", "480 ÷ 6", "540 ÷ 9", "600 ÷ 25", "750 ÷ 25", "1000 ÷ 50"), "Divisões"),
        grade([16, 20, 28, 36, 40].map(divisores), "Escreva todos os divisores", { colunas: 1 }),
      ]),
    folha(2, 4, "Quinta", "Frações equivalentes pelo fator", [10, 15], D_FRACAO,
      (s) => [
        grade(gerar(s, 10, c.gEquivalente), "Multiplique para descobrir o número que falta"),
        grade(gerar(s, 6, c.gReduzida), "Divida para descobrir o número que falta"),
        grade(gerar(s, 4, c.gIrredutivel), "Simplifique até não dar mais"),
      ],
      () => [
        grade([
          equivalente(1, 3, 3, "n"), equivalente(2, 5, 3, "n"), equivalente(3, 4, 4, "n"), equivalente(2, 7, 3, "n"), equivalente(3, 8, 3, "n"),
          equivalente(5, 6, 5, "n"), equivalente(4, 9, 3, "n"), equivalente(3, 5, 5, "n"), equivalente(5, 8, 5, "n"), equivalente(7, 10, 5, "n"),
        ], "Multiplique para descobrir o número que falta"),
        grade([reduzida(6, 12, 6, "d"), reduzida(8, 16, 8, "d"), reduzida(9, 15, 3, "d"), reduzida(10, 25, 5, "d"), reduzida(12, 20, 4, "d"), reduzida(14, 35, 7, "d")],
          "Divida para descobrir o número que falta"),
        grade([irredutivel(8, 12), irredutivel(15, 25), irredutivel(18, 24), irredutivel(24, 36)], "Simplifique até não dar mais"),
      ]),
    folha(2, 5, "Sexta", "Desafio misto", [10, 15], "Depois de somar ou subtrair as frações, veja se ainda dá para simplificar.",
      (s) => [
        grade(mistura(s, gerar(s, 2, c.gSoma(120, 480)), gerar(s, 2, c.gSubZeros), gerar(s, 3, c.gMul([12, 35], [4, 7])), gerar(s, 3, c.gDiv([6, 9], [11, 80]))), "Cálculo"),
        grade(gerar(s, 10, c.gFracMesmoDen), "Frações com o mesmo denominador"),
      ],
      () => [
        grade(contas("180 + 240", "410 - 160", "14 × 5", "96 ÷ 6", "16 × 4", "120 ÷ 8", "450 - 190", "25 × 6", "560 ÷ 7", "80 × 60"), "Cálculo"),
        grade([
          somaFracoes(3, 8, "+", 4, 8), somaFracoes(2, 9, "+", 5, 9), somaFracoes(4, 11, "+", 5, 11), somaFracoes(7, 12, "-", 2, 12), somaFracoes(8, 15, "-", 3, 15),
          somaFracoes(1, 6, "+", 3, 6), somaFracoes(9, 14, "-", 3, 14), somaFracoes(5, 10, "+", 3, 10), somaFracoes(11, 20, "-", 3, 20), somaFracoes(2, 5, "+", 2, 5),
        ], "Frações com o mesmo denominador"),
      ]),
  ],
};

const semana3: Semana = {
  numero: 3,
  materia: "matematica",
  titulo: "Contas armadas e critérios de divisibilidade",
  objetivo: "Multiplicar por dois algarismos, dividir com resto e reconhecer divisores sem fazer a conta.",
  folhas: [
    folha(3, 1, "Segunda", "Multiplicação por dois algarismos", [12, 18],
      "Arme a conta: primeiro multiplique pelas unidades, depois pelas dezenas, e some.",
      (s) => [grade(gerar(s, 12, c.gMul([23, 89], [12, 48])), undefined, { colunas: 3, altura: 128 })]),
    folha(3, 2, "Terça", "Divisão com resto", [12, 18],
      "O resto é sempre menor que o divisor. Confira: quociente × divisor + resto.",
      (s) => [grade([...gerar(s, 8, c.gDivResto([3, 9], [6, 19])), ...gerar(s, 7, c.gDivResto([4, 9], [21, 98]))], undefined, { colunas: 3, altura: 104 })]),
    folha(3, 3, "Quarta", "Critérios de divisibilidade", [8, 12],
      "Por 2: termina em par. Por 5: termina em 0 ou 5. Por 10: termina em 0. Por 3 e por 9: some os algarismos.",
      (s) => [grade(gerar(s, 20, c.gCriterios), undefined, { instrucao: "Circule os números pelos quais dá para dividir sem deixar resto." })]),
    folha(3, 4, "Quinta", "Frações: ampliar e simplificar", [10, 14], D_FRACAO,
      (s) => [
        grade(mistura(s, gerar(s, 6, c.gEquivalente), gerar(s, 6, c.gReduzida)), "Descubra o número que falta"),
        grade(gerar(s, 8, c.gIrredutivel), "Simplifique até não dar mais"),
      ]),
    folha(3, 5, "Sexta", "Misto com revisão das semanas 1 e 2", [12, 18],
      "Antes de cada questão, pense: que tipo de conta é esta?",
      (s) => [grade(mistura(s, gerar(s, 4, c.gSubZeros), gerar(s, 4, c.gMul([24, 89], [3, 9])), gerar(s, 4, c.gDiv([6, 9], [12, 60])), gerar(s, 4, c.gFracMesmoDen), gerar(s, 4, c.gIrredutivel)))]),
  ],
};

const semana4: Semana = {
  numero: 4,
  materia: "matematica",
  titulo: "Múltiplos, primos e comparação de frações",
  objetivo: "Chegar ao mínimo múltiplo comum, que é a base para somar frações diferentes.",
  folhas: [
    folha(4, 1, "Segunda", "Múltiplos e mínimo múltiplo comum", [10, 15],
      "Liste os múltiplos do maior número e pare no primeiro que também é múltiplo do menor.",
      (s) => [
        grade(gerar(s, 6, c.gMultiplos), "Complete os primeiros múltiplos", { colunas: 1, altura: 32 }),
        grade(gerar(s, 10, c.gMmc), "Calcule o mínimo múltiplo comum"),
      ]),
    folha(4, 2, "Terça", "Números primos e fatoração", [12, 18],
      "Primo só divide por 1 e por ele mesmo. Para fatorar, divida por 2 enquanto der, depois por 3, por 5 e por 7.",
      (s) => [
        grade(gerar(s, 10, c.gPrimo), "Primo ou composto?"),
        grade(gerar(s, 8, c.gFatorar), "Escreva como multiplicação de primos", { altura: 62 }),
      ]),
    folha(4, 3, "Quarta", "Comparação de frações", [10, 15],
      "Deixe as duas com o mesmo denominador e compare só os numeradores.",
      (s) => [grade(gerar(s, 20, c.gComparar), undefined, { instrucao: "Complete com >, < ou =." })]),
    folha(4, 4, "Quinta", "Soma e subtração com o mesmo denominador", [10, 15],
      "Mantenha o denominador, opere os numeradores e simplifique no final.",
      (s) => [grade(gerar(s, 20, c.gFracMesmoDen))]),
    folha(4, 5, "Sexta", "Misto com revisão das semanas 1 a 3", [12, 18],
      "Antes de cada questão, pense: que tipo de conta é esta?",
      (s) => [grade(mistura(s, gerar(s, 3, c.gSubZeros), gerar(s, 3, c.gDivResto([4, 9], [8, 40])), gerar(s, 3, c.gCriterios), gerar(s, 4, c.gMmc), gerar(s, 4, c.gComparar), gerar(s, 3, c.gReduzida)), undefined, { instrucao: "Nas questões com 2, 3, 5, 9 e 10, circule os números pelos quais dá para dividir." })]),
  ],
};

const semana5: Semana = {
  numero: 5,
  materia: "matematica",
  titulo: "Frações com denominadores diferentes",
  objetivo: "Somar e subtrair quaisquer frações e calcular a fração de uma quantidade.",
  folhas: [
    folha(5, 1, "Segunda", "Um denominador é múltiplo do outro", [12, 18],
      "Só uma das frações precisa mudar: em {1/2} + {1/4}, transforme {1/2} em {2/4}.",
      (s) => [grade(gerar(s, 16, c.gFracMultiplos), undefined, { altura: 60 })]),
    folha(5, 2, "Terça", "Denominadores quaisquer", [15, 20],
      "Ache o mínimo múltiplo comum dos denominadores e transforme as duas frações.",
      (s) => [grade(gerar(s, 12, c.gFracQuaisquer), undefined, { altura: 84 })]),
    folha(5, 3, "Quarta", "Fração de uma quantidade", [10, 15],
      "Divida pelo de baixo e multiplique pelo de cima: {3/4} de 20 é 20 ÷ 4 × 3.",
      (s) => [grade(gerar(s, 20, c.gFracDe))]),
    folha(5, 4, "Quinta", "Frações impróprias e números mistos", [10, 15],
      "{7/3} são 2 inteiros e sobra {1/3}. No caminho de volta, 2 × 3 + 1 = 7.",
      (s) => [
        grade(gerar(s, 8, c.gParaMisto), "Escreva como número misto"),
        grade(gerar(s, 8, c.gParaImpropria), "Escreva como fração imprópria"),
      ]),
    folha(5, 5, "Sexta", "Misto com revisão das semanas 2 a 4", [15, 20],
      "Antes de cada questão, pense: que tipo de conta é esta?",
      (s) => [grade(mistura(s, gerar(s, 4, c.gFracMultiplos), gerar(s, 4, c.gFracDe), gerar(s, 3, c.gMmc), gerar(s, 3, c.gComparar), gerar(s, 3, c.gSubZeros), gerar(s, 3, c.gMul([23, 68], [12, 25]))), undefined, { altura: 56 })]),
  ],
};

const semana6: Semana = {
  numero: 6,
  materia: "matematica",
  titulo: "Decimais e porcentagem",
  objetivo: "Ligar fração, decimal e porcentagem, a ponte para o 7º ano.",
  folhas: [
    folha(6, 1, "Segunda", "Soma e subtração de decimais", [12, 18],
      "Arme com vírgula embaixo de vírgula e complete com zero o que faltar.",
      (s) => [grade(gerar(s, 15, c.gSomaDecimal), undefined, { colunas: 3, altura: 100 })]),
    folha(6, 2, "Terça", "Multiplicar e dividir por 10, 100 e 1000", [8, 12],
      "Conte os zeros: a vírgula anda para a direita na multiplicação e para a esquerda na divisão.",
      (s) => [grade(gerar(s, 20, c.gPotencia10))]),
    folha(6, 3, "Quarta", "De fração para decimal", [10, 15],
      "Transforme em denominador 10 ou 100: {3/5} = {6/10} = 0,6.",
      (s) => [grade(gerar(s, 16, c.gFracDecimal))]),
    folha(6, 4, "Quinta", "Porcentagem de cabeça", [10, 15],
      "10% é dividir por 10. 50% é a metade. 25% é a metade da metade.",
      (s) => [grade(gerar(s, 20, c.gPorcentagem))]),
    folha(6, 5, "Sexta", "Misto com revisão de toda a trilha", [15, 20],
      "Antes de cada questão, pense: que tipo de conta é esta?",
      (s) => [grade(mistura(s, gerar(s, 4, c.gPorcentagem), gerar(s, 3, c.gFracDecimal), gerar(s, 3, c.gFracQuaisquer), gerar(s, 3, c.gFracDe), gerar(s, 3, c.gSubZeros), gerar(s, 4, c.gDivResto([4, 9], [12, 60]))), undefined, { altura: 56 })]),
  ],
};

export const matematica: Semana[] = [semana1, semana2, semana3, semana4, semana5, semana6];
