/** Nome exibido no site. Evite "Kumon" aqui: é marca registrada. */
export const NOME_SITE = "Folha a Folha";

export const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
export const dataBr = (iso: string) => iso.split("-").reverse().join("/");

/** "AAAA-MM-DD" que existe no calendário: 31 de fevereiro não passa. */
export function dataValida(iso: string) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T00:00:00Z`) : null;
  return d !== null && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso);
}
