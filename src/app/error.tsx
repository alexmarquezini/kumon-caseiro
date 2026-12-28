"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="cartao estreito" role="alert">
      <h1>Algo deu errado</h1>
      <p>Não foi possível abrir esta página. O que já estava salvo continua guardado.</p>
      <button type="button" onClick={reset}>Tentar de novo</button>
    </section>
  );
}
