import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { consultar } from "./banco";

const MINUTOS = 15;

/**
 * Conta os pedidos de cada endereço de rede e diz se passou do limite.
 * Fica no banco porque a Vercel usa vários servidores, e a memória de um não vê a dos outros.
 * O endereço é guardado só como resumo, e a linha some depois do prazo.
 */
export async function passouDoLimite(acao: "entrar" | "cadastrar", maximo: number) {
  // Na Vercel, este cabeçalho é escrito por ela, e não por quem faz o pedido.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "desconhecido";
  const chave = createHash("sha256").update(`${acao}:${ip}`).digest("hex");
  await consultar("DELETE FROM limites WHERE expira_em < now()");
  const [{ pedidos }] = await consultar<{ pedidos: number }>(
    `INSERT INTO limites AS l VALUES ($1, 1, now() + make_interval(mins => $2))
     ON CONFLICT (chave) DO UPDATE SET pedidos = l.pedidos + 1
     RETURNING pedidos`, [chave, MINUTOS]);
  return pedidos > maximo;
}
