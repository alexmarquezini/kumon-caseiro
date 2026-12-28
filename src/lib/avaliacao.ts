import type { Folha } from "./conteudo";

/**
 * O Kumon não publica um corte numérico: diz apenas que olha tempo e acertos juntos.
 * Os limites abaixo são uma escolha deste projeto e ficam todos aqui para serem ajustados.
 */
export const LIMITES = {
  /** Abaixo disto, a criança precisa de explicação antes de tentar de novo. */
  reforco: 0.8,
  reforcoLeitura: 0.6,
  /** Até este múltiplo do teto da meta, o tempo ainda passa, com ressalva. */
  folgaTempo: 1.5,
  /** Depois de tantas tentativas sem passar, repetir deixa de ajudar. */
  tentativasAntesDeMudar: 3,
  /** Um assunto volta quando os erros passam desta fração das questões recentes dele. */
  errosParaVoltar: 0.15,
  /** Quantas folhas recentes contam para cada assunto. */
  folhasPorAssunto: 2,
  assuntosPorRetomada: 3,
  /** Com tantas questões do assunto nas folhas da semana, a retomada seria repetição à toa. */
  questoesQueBastam: 8,
};

export type Resultado = "dominou" | "passou" | "repetir" | "reforcar" | "revisada";

export type Tentativa = {
  id: number;
  folhaId: string;
  versao: number;
  data: string;
  minutos: number | null;
  /** Nulo enquanto o responsável não corrige. */
  acertos: number | null;
  total: number;
  erradas: number[];
  observacao: string | null;
};

type Avaliavel = Pick<Folha, "meta" | "precisaoMinima" | "tempoConta" | "diagnostica">;

export function avaliar(folha: Avaliavel, t: { acertos: number; total: number; minutos: number | null }): Resultado {
  if (folha.diagnostica) return "revisada";
  const precisao = t.acertos / t.total;
  const corteReforco = folha.precisaoMinima < 0.9 ? LIMITES.reforcoLeitura : LIMITES.reforco;
  if (precisao < corteReforco) return "reforcar";
  if (precisao < folha.precisaoMinima) return "repetir";
  if (!folha.tempoConta || t.minutos === null || t.minutos <= folha.meta[1]) return "dominou";
  return t.minutos <= folha.meta[1] * LIMITES.folgaTempo ? "passou" : "repetir";
}

export const aprovado = (r: Resultado) => r === "dominou" || r === "passou" || r === "revisada";

export type Situacao = {
  estado: "a-fazer" | "corrigir" | "travou" | Resultado;
  tentativas: Tentativa[];
  /** Versão que deve ser impressa agora. */
  proximaVersao: number;
  concluida: boolean;
};

export function situacao(folha: Folha, todas: Tentativa[]): Situacao {
  const tentativas = todas.filter((t) => t.folhaId === folha.id).sort((a, b) => a.versao - b.versao);
  const aberta = tentativas.find((t) => t.acertos === null);
  const corrigidas = tentativas.flatMap((t) => (t.acertos === null ? [] : [avaliar(folha, { ...t, acertos: t.acertos })]));
  const ultimaVersao = tentativas.at(-1)?.versao ?? 0;
  const proximaVersao = aberta?.versao ?? ultimaVersao + 1;

  // Quem já passou uma vez não volta a dever a folha se praticar de novo.
  const melhor = (["revisada", "dominou", "passou"] as const).find((r) => corrigidas.includes(r));
  if (melhor) return { estado: melhor, tentativas, proximaVersao, concluida: true };
  if (aberta) return { estado: "corrigir", tentativas, proximaVersao, concluida: false };
  if (corrigidas.length === 0) return { estado: "a-fazer", tentativas, proximaVersao, concluida: false };
  if (corrigidas.length >= LIMITES.tentativasAntesDeMudar) return { estado: "travou", tentativas, proximaVersao, concluida: false };
  return { estado: corrigidas.at(-1)!, tentativas, proximaVersao, concluida: false };
}

export type Decisao = "avancar" | "repetir" | "mudar" | "em-andamento";

/** Repete só o que não passou: a semana avança quando todas as folhas estiverem concluídas. */
export function decidirSemana(situacoes: Situacao[]): Decisao {
  if (situacoes.every((s) => s.concluida)) return "avancar";
  if (situacoes.some((s) => s.estado === "travou")) return "mudar";
  if (situacoes.some((s) => s.estado === "a-fazer" || s.estado === "corrigir")) return "em-andamento";
  return "repetir";
}

/** Diz em uma frase por que o resultado passa ou não. */
export function explicar(
  folha: Avaliavel,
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
    revisada: "A revisão não se repete. O que ela mostrou decide o próximo ciclo.",
    reforcar: `Explique a ideia antes de repetir: passa com ${minimo} acertos ou mais.`,
  }[resultado];
  return { resultado, frase };
}
