/** Um traço por folha. O número ao lado diz o mesmo, então o desenho fica fora do leitor de tela. */
export function Medidor({ feitas, total, texto }: { feitas: number; total: number; texto: string }) {
  return (
    <div className="medidor">
      <span className="tracos" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => <span key={i} className={i < feitas ? "cheio" : ""} />)}
      </span>
      <span>{texto}</span>
    </div>
  );
}
