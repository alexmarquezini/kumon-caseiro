import type { Bloco, Materia, Questao } from "./tipos";

// Peças comuns às folhas de Português e de Inglês.

export const q = (enunciado: string, resposta: string): Questao => ({ enunciado, resposta });
export const aberta = (enunciado: string, resposta: string, linhas = 2): Questao => ({ enunciado, resposta, linhas });
export const escolha = (enunciado: string, alternativas: string[], resposta: string): Questao => ({ enunciado, alternativas, resposta });

/** Marca o assunto das questões que ainda não têm um. */
export const sobre = (assunto: string, questoes: Questao[]): Questao[] => questoes.map((x) => ({ ...x, assunto: x.assunto ?? assunto }));

/** Questão curta com o assunto dela, para folhas que misturam vários. */
export const sobre1 = (assunto: string, enunciado: string, resposta: string): Questao => ({ enunciado, resposta, assunto });

/** Bloco inteiro de um assunto só. */
export const blocoDe = (assunto: string, titulo: string, instrucao: string | undefined, ...questoes: Questao[]): Bloco =>
  bloco(titulo, instrucao, ...sobre(assunto, questoes));

export const bloco = (titulo: string, instrucao: string | undefined, ...questoes: Questao[]): Bloco =>
  ({ titulo, instrucao, colunas: 1, altura: 30, questoes });

export const folhaDeLingua = (materia: Materia, semana: number, letra: string, blocos: Bloco[]) => ({
  id: `${materia[0]}${semana}-${letra}`,
  materia,
  semana,
  tempoConta: false,
  total: blocos.reduce((t, b) => t + b.questoes.length, 0),
  blocos: (_versao: number) => blocos,
});
