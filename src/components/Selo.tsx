import type { Situacao } from "@/lib/avaliacao";

export const rotulos: Record<Situacao["estado"], [string, string]> = {
  "a-fazer": ["A fazer", ""],
  corrigir: ["Falta corrigir", "azul"],
  dominou: ["Dominou", "verde"],
  passou: ["Passou devagar", "verde"],
  repetir: ["Repetir", "ambar"],
  reforcar: ["Explicar e repetir", "ambar"],
  travou: ["Voltar um passo", "vermelho"],
};

export function Selo({ estado }: { estado: Situacao["estado"] }) {
  const [texto, cor] = rotulos[estado];
  return <span className={`selo ${cor}`}>{texto}</span>;
}
