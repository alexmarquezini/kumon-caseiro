import "server-only";
import pg from "pg";
import type { Materia } from "./conteudo";
import type { Tentativa } from "./avaliacao";

// DATE chega como texto "AAAA-MM-DD", sem conversão de fuso.
pg.types.setTypeParser(1082, (v) => v);

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
export const bancoConfigurado = Boolean(url);

const global_ = globalThis as { pool?: pg.Pool };
const pool = (global_.pool ??= new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5000 }));

export async function consultar<T extends pg.QueryResultRow>(sql: string, valores: unknown[] = []): Promise<T[]> {
  if (!url) throw new Error("DATABASE_URL não configurada");
  return (await pool.query<T>(sql, valores)).rows;
}

export type Aluno = { id: number; nome: string; login: string; serie: string | null; semanas: Record<Materia, number> };

type LinhaAluno = { id: number; nome: string; login: string; serie: string | null; semana_matematica: number; semana_portugues: number; semana_ingles: number };
const paraAluno = (l: LinhaAluno): Aluno => ({
  id: l.id, nome: l.nome, login: l.login, serie: l.serie,
  semanas: { matematica: l.semana_matematica, portugues: l.semana_portugues, ingles: l.semana_ingles },
});

export const alunosDe = async (responsavelId: number) =>
  (await consultar<LinhaAluno>("SELECT * FROM usuarios WHERE responsavel_id = $1 ORDER BY nome", [responsavelId])).map(paraAluno);

export async function buscarAluno(id: number) {
  const [l] = await consultar<LinhaAluno & { responsavel_id: number }>("SELECT * FROM usuarios WHERE id = $1 AND papel = 'aluno'", [id]);
  return l ? { ...paraAluno(l), responsavelId: l.responsavel_id } : null;
}

export const tentativasDe = (alunoId: number) =>
  consultar<Tentativa>(
    `SELECT id, folha_id AS "folhaId", versao, data, minutos, acertos, total, erradas, observacao
     FROM tentativas WHERE aluno_id = $1 ORDER BY data, id`, [alunoId]);
