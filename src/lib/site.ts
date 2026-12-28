/** Nome exibido no site. Evite "Kumon" aqui: é marca registrada. */
export const NOME_SITE = "Folha a Folha";

export const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
export const dataBr = (iso: string) => iso.split("-").reverse().join("/");
