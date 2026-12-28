import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify<string, Buffer, number, Buffer>(scrypt);

export async function gerarHash(senha: string) {
  const sal = randomBytes(16);
  return `${sal.toString("hex")}:${(await derivar(senha, sal, 64)).toString("hex")}`;
}

/** Não corresponde a nenhuma senha. Serve para gastar o mesmo tempo quando a conta não existe. */
export const HASH_FALSO = `${"0".repeat(32)}:${"0".repeat(128)}`;

export async function conferirSenha(senha: string, hash: string) {
  const [sal, esperado] = hash.split(":").map((p) => Buffer.from(p, "hex"));
  return timingSafeEqual(await derivar(senha, sal, 64), esperado);
}
