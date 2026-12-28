/**
 * Textos de questões usam uma marcação mínima:
 *   {3/4}  fração empilhada      {?/9}  fração com um termo a descobrir
 *   ___    lacuna para escrever
 */
export type Questao = {
  enunciado: string;
  resposta: string;
  /** Assunto que a questão treina, com id de `assuntos.ts`. É o que o site usa para saber o que retomar. */
  assunto?: string;
  /** Linhas em branco para respostas escritas. */
  linhas?: number;
  alternativas?: string[];
};

export type Bloco = {
  titulo?: string;
  instrucao?: string;
  /** Texto de leitura, com um parágrafo por item. */
  texto?: { titulo: string; paragrafos: string[] };
  /** Começa em outra página na folha impressa. */
  novaPagina?: boolean;
  colunas: 1 | 2 | 3;
  /** Altura de cada linha de questões no PDF, em pontos. Mais altura dá espaço para armar a conta. */
  altura?: number;
  questoes: Questao[];
};

export type Materia = "matematica" | "portugues" | "ingles";
export type Dia = "Segunda" | "Terça" | "Quarta" | "Quinta" | "Sexta";

export type Folha = {
  id: string;
  materia: Materia;
  semana: number;
  dia: Dia;
  titulo: string;
  dica: string;
  /** Meta de tempo em minutos, só da folha de papel. */
  meta: [number, number];
  /** Fração mínima de acertos para passar. */
  precisaoMinima: number;
  /** Se passar muito da meta de tempo impede o avanço. */
  tempoConta: boolean;
  /** Folha de revisão: serve para ver o que ficou firme, então não se repete nem reprova. */
  diagnostica?: boolean;
  total: number;
  blocos: (versao: number) => Bloco[];
};

export type Semana = { numero: number; materia: Materia; titulo: string; objetivo: string; folhas: Folha[] };
