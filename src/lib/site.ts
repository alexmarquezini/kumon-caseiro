/** Nome exibido no site. "Kumon" é marca registrada: troque aqui antes de abrir para outras famílias. */
export const NOME_SITE = "Kumon Caseiro";

export const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
export const dataBr = (iso: string) => iso.split("-").reverse().join("/");
