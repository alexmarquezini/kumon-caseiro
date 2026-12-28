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
};

export type Resultado = "dominou" | "passou" | "repetir" | "reforcar";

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

type Avaliavel = Pick<Folha, "meta" | "precisaoMinima" | "tempoConta">;

export function avaliar(folha: Avaliavel, t: { acertos: number; total: number; minutos: number | null }): Resultado {
  const precisao = t.acertos / t.total;
  const corteReforco = folha.precisaoMinima < 0.9 ? LIMITES.reforcoLeitura : LIMITES.reforco;
  if (precisao < corteReforco) return "reforcar";
  if (precisao < folha.precisaoMinima) return "repetir";
  if (!folha.tempoConta || t.minutos === null || t.minutos <= folha.meta[1]) return "dominou";
  return t.minutos <= folha.meta[1] * LIMITES.folgaTempo ? "passou" : "repetir";
}

export const aprovado = (r: Resultado) => r === "dominou" || r === "passou";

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
  const melhor = corrigidas.includes("dominou") ? "dominou" : corrigidas.includes("passou") ? "passou" : null;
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
