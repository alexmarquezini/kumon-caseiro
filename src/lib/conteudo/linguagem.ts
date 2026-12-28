import type { Bloco, Materia, Questao } from "./tipos";

// Peças comuns às folhas de Português e de Inglês.

export const q = (enunciado: string, resposta: string): Questao => ({ enunciado, resposta });
export const aberta = (enunciado: string, resposta: string, linhas = 2): Questao => ({ enunciado, resposta, linhas });
export const escolha = (enunciado: string, alternativas: string[], resposta: string): Questao => ({ enunciado, alternativas, resposta });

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
