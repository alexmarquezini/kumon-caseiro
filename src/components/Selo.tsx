import type { Situacao } from "@/lib/avaliacao";

type Estado = Situacao["estado"];
type Icone = "circulo" | "relogio" | "certo" | "volta" | "ajuda";

export const rotulos: Record<Estado, [texto: string, cor: string, icone: Icone]> = {
  "a-fazer": ["A fazer", "", "circulo"],
  corrigir: ["Falta corrigir", "azul", "relogio"],
  dominou: ["Dominou", "verde", "certo"],
  passou: ["Passou devagar", "verde", "certo"],
  repetir: ["Repetir", "ambar", "volta"],
  reforcar: ["Explicar e repetir", "ambar", "ajuda"],
  revisada: ["Revisão feita", "verde", "certo"],
  travou: ["Voltar um passo", "vermelho", "ajuda"],
};

/** Para a criança, o selo diz o que fazer, e não o que faltou. */
export const rotulosAluno: Partial<Record<Estado, string>> = {
  corrigir: "Entregue",
  passou: "Passou",
  repetir: "Fazer de novo",
  reforcar: "Rever e refazer",
  travou: "Fazer com ajuda",
};

const desenhos: Record<Icone, React.ReactNode> = {
  circulo: <circle cx="8" cy="8" r="5.5" />,
  relogio: <><circle cx="8" cy="8" r="6" /><path d="M8 4.8V8l2.2 1.6" /></>,
  certo: <path d="M3 8.5l3.4 3.4L13 4.8" />,
  volta: <path d="M12.8 9.5A5 5 0 1 1 12 5M12.4 2v3.4H9" />,
  ajuda: <path d="M5.4 6a2.6 2.6 0 1 1 3.9 2.2C8.4 8.7 8 9.2 8 10.1M8 13v.1" />,
};

export function Selo({ estado, paraAluno }: { estado: Estado; paraAluno?: boolean }) {
  const [texto, cor, icone] = rotulos[estado];
  return (
    <span className={`selo ${cor}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">{desenhos[icone]}</svg>
      {(paraAluno && rotulosAluno[estado]) || texto}
    </span>
  );
}
