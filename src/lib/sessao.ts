import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { buscarAluno, consultar } from "./banco";

const COOKIE = "sessao";
const DIAS = 30;
const resumo = (t: string) => createHash("sha256").update(t).digest("hex");

export type Usuario = { id: number; papel: "responsavel" | "aluno"; nome: string };

export async function abrirSessao(usuarioId: number) {
  const token = randomBytes(32).toString("base64url");
  await consultar("DELETE FROM sessoes WHERE expira_em < now()");
  await consultar("INSERT INTO sessoes VALUES ($1, $2, now() + make_interval(days => $3))", [resumo(token), usuarioId, DIAS]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DIAS * 86400,
  });
}

export async function fecharSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await consultar("DELETE FROM sessoes WHERE token_hash = $1", [resumo(token)]);
  jar.delete(COOKIE);
}

export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [u] = await consultar<Usuario>(
    "SELECT u.id, u.papel, u.nome FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = $1 AND s.expira_em > now()",
    [resumo(token)]);
  return u ?? null;
});

export async function exigirUsuario() {
  return (await usuarioAtual()) ?? redirect("/entrar");
}

export async function exigirResponsavel() {
  const u = await exigirUsuario();
  return u.papel === "responsavel" ? u : redirect(`/aluno/${u.id}`);
}

/** O próprio aluno ou o responsável por ele. Qualquer outra pessoa recebe "não encontrado". */
export async function exigirAcesso(alunoId: string | number) {
  const usuario = await exigirUsuario();
  const id = Number(alunoId);
  const aluno = Number.isInteger(id) && id > 0 && id < 2 ** 31 ? await buscarAluno(id) : null;
  if (!aluno || (usuario.id !== aluno.id && usuario.id !== aluno.responsavelId)) notFound();
  return { usuario, aluno, ehResponsavel: usuario.id === aluno.responsavelId };
}
