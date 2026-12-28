import * as c from "./contas";
import { gerar, Sorteio, type Gerador } from "./contas";
import { aberta, bloco, escolha, folhaDeLingua, sobre, sobre1 } from "./linguagem";
import type { Bloco, Folha, Semana } from "./tipos";

// Folhas que fecham o Ciclo 1. Passam por todos os assuntos das semanas 1 a 6, para ver o que ficou firme.

const semana = 7;
const comum = { semana, precisaoMinima: 0.9, tempoConta: false, diagnostica: true } as const;
const dica = "Esta folha mostra o que já ficou firme. Faça sem ajuda e deixe em branco o que não souber.";

const pedir = (texto: string, g: Gerador): Gerador => (s) => {
  const q = g(s);
  return { ...q, enunciado: `${texto} ${q.enunciado}` };
};

const blocosMatematica = (versao: number): Bloco[] => {
  const s = new Sorteio(`m${semana}-rev:${versao}`);
  const um = (g: Gerador, n = 1) => gerar(s, n, g);
  return [
    {
      titulo: "Calcule", colunas: 2, altura: 72,
      questoes: s.embaralhar([
        ...um(c.gSoma(120, 880)), ...um(c.gSubZeros), ...um(c.gSub(120, 900)), ...um(c.gMul([34, 98], [6, 9])), ...um(c.gMulArmada),
        ...um(c.gDiv([6, 9], [12, 60])), ...um(c.gDivResto([4, 9], [21, 98])), ...um(c.gMmc), ...um(c.gFracMesmoDen), ...um(c.gFracMultiplos), ...um(c.gFracQuaisquer),
        ...um(c.gFracDe), ...um(c.gSomaDecimal), ...um(c.gPotencia10), ...um(c.gPorcentagem, 2),
      ]),
    },
    {
      titulo: "Faça o que cada questão pede", colunas: 1, altura: 60, novaPagina: true,
      questoes: [
        ...um(pedir("Descubra o número que falta:", c.gEquivalente)),
        ...um(pedir("Simplifique até não dar mais:", c.gIrredutivel)),
        ...um(pedir("Complete com >, < ou =:", c.gComparar)),
        ...um(pedir("Escreva como número misto:", c.gParaMisto)),
        ...um(pedir("Escreva como número decimal:", c.gFracDecimal)),
        ...um(pedir("Circule os números pelos quais dá para dividir", c.gCriterios)),
        ...um(pedir("Escreva todos os divisores:", c.gDivisores([24, 28, 30, 32, 36, 40]))),
        ...um(pedir("Escreva como multiplicação de primos:", c.gFatorar)),
      ],
    },
  ];
};

const matematica: Folha = {
  ...comum, id: `m${semana}-rev`, materia: "matematica", dia: "Segunda", titulo: "Revisão do Ciclo 1", dica, meta: [30, 40],
  total: blocosMatematica(1).reduce((t, b) => t + b.questoes.length, 0),
  blocos: blocosMatematica,
};

const portugues: Folha = {
  ...folhaDeLingua("portugues", semana, "rev", [
    bloco("Complete com a forma certa", undefined,
      sobre1("mas-mais", "Treinei bastante, ________ ainda erro um pouco. (mas / mais)", "mas"),
      sobre1("a-ha", "O jogo começa daqui ________ dez minutos. (a / há)", "a"),
      sobre1("porques", "Cheguei cedo ________ peguei o primeiro ônibus. (por que / porque)", "porque"),
      sobre1("onde-aonde", "________ vocês foram ontem à tarde? (Onde / Aonde)", "Aonde"),
      sobre1("mal-mau", "O time jogou ________ no primeiro tempo. (mal / mau)", "mal"),
      sobre1("traz-tras", "Ele olhou para ________ antes de atravessar. (traz / trás)", "trás"),
      sobre1("sessao-secao", "O leite fica na ________ de frios. (sessão / seção)", "seção"),
      sobre1("acento-diferencial", "Meus primos ________ um barco. (tem / têm)", "têm"),
      sobre1("concordancia", "________ cinco minutos para o sinal. (Falta / Faltam)", "Faltam")),
    bloco("Faça o que cada questão pede", undefined,
      sobre1("s-z-c", "Complete com s, ss, z ou ç: triste___a", "tristeza"),
      sobre1("acento", "Reescreva com acento: rapido ________________", "rápido"),
      { ...sobre1("virgula", "Reescreva com as vírgulas: Júlia traga papel cola e tesoura.", "Júlia, traga papel, cola e tesoura."), linhas: 1 }),
    {
      colunas: 1, novaPagina: true,
      texto: {
        titulo: "O caderno emprestado",
        paragrafos: [
          "Na véspera da prova, Caio percebeu que seu caderno estava cheio de folhas em branco. Pediu o de Rute emprestado e prometeu devolver às seis. Copiou tudo, comeu um pedaço de bolo e só então viu a hora: sete e meia.",
          "Correu até a casa dela com o caderno debaixo do braço. Rute abriu a porta, olhou a mancha de chocolate na capa e não disse nada. No dia seguinte, Caio chegou à escola com um caderno novo, encapado, e com todas as lições de Rute passadas a limpo.",
        ],
      },
      questoes: sobre("leitura-pt", [
        aberta("Por que Caio precisou do caderno de Rute?", "Porque o dele estava cheio de folhas em branco, na véspera da prova.", 1),
        aberta("O texto não diz se Rute ficou chateada. Que pista mostra isso?", "Ela olhou a mancha na capa e não disse nada."),
        escolha("O que Caio fez no dia seguinte mostra que ele:", ["Queria tirar nota melhor que Rute.", "Tentou compensar o atraso e a mancha.", "Esqueceu o que aconteceu.", "Não gostava do caderno antigo dela."], "b"),
      ]),
    },
  ]),
  ...comum, dia: "Terça", titulo: "Revisão do Ciclo 1", dica, meta: [20, 30],
};

const ingles: Folha = {
  ...folhaDeLingua("ingles", semana, "rev", [
    bloco("Escreva em inglês", undefined,
      sobre1("vocabulario-1", "cidade: ____________________", "city"),
      sobre1("vocabulario-2", "tio: ____________________", "uncle"),
      sobre1("vocabulario-3", "lição de casa: ____________________", "homework"),
      sobre1("vocabulario-4", "pão: ____________________", "bread"),
      sobre1("vocabulario-5", "perto de: ____________________", "near"),
      sobre1("vocabulario-6", "pássaro: ____________________", "bird")),
    bloco("Complete com a forma certa", undefined,
      sobre1("to-be", "My cousins ________ at the beach. (am / is / are)", "are"),
      sobre1("possessivos", "Clara has a brother. ________ brother is tall. (His / Her / Their)", "Her"),
      sobre1("have-has", "My city ________ a big park. (have / has)", "has"),
      sobre1("presente-simples", "Leo ________ soccer every day. (play / plays)", "plays"),
      sobre1("dont-doesnt", "We ________ eat lunch at school. (don't / doesn't)", "don't"),
      sobre1("a-an", "I have ________ orange in my bag. (a / an)", "an"),
      sobre1("there-is", "There ________ four eggs in the box. (is / are)", "are"),
      sobre1("preposicoes", "The cat is ________ the bed. (embaixo)", "under"),
      sobre1("can", "Horses ________ read. (can / can't)", "can't"),
      sobre1("presente-continuo", "Look! Ana ________________ (dance).", "is dancing")),
    bloco("Reescreva como se pede", undefined,
      { ...sobre1("to-be-frases", "Pergunta: She is your sister.", "Is she your sister?"), linhas: 1 },
      { ...sobre1("ordens", "Negativa: Open the box.", "Do not open the box. (ou Don't open the box.)"), linhas: 1 }),
    {
      colunas: 1,
      texto: {
        titulo: "Saturday at the farm",
        paragrafos: [
          "Nina and her brother Luke are at their grandmother's farm. Every Saturday they wake up early and give water to the animals. Today Luke can't find the rabbit. It is not in its box and it is not under the table.",
          "Nina looks in the kitchen. The rabbit is there, next to the bread. It is eating their breakfast!",
        ],
      },
      questoes: sobre("leitura-en", [
        aberta("O que os dois fazem todo sábado na fazenda?", "Acordam cedo e dão água aos animais.", 1),
        aberta("Onde estava o coelho?", "Na cozinha, ao lado do pão.", 1),
        escolha("No final, o coelho está:", ["Dormindo.", "Fugindo da cozinha.", "Comendo o café da manhã deles.", "Bebendo água."], "c"),
      ]),
    },
  ]),
  ...comum, dia: "Quarta", titulo: "Revisão do Ciclo 1", dica, meta: [20, 30],
};

const etapa = (folha: Folha): Semana => ({
  numero: semana, materia: folha.materia, titulo: "O que ficou firme", folhas: [folha],
  objetivo: "Uma folha com todos os assuntos do ciclo. O que ela mostrar decide por onde começa o próximo.",
});

export const revisoes = { matematica: etapa(matematica), portugues: etapa(portugues), ingles: etapa(ingles) };
