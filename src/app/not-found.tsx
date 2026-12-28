import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <section className="cartao estreito">
      <h1>Página não encontrada</h1>
      <p>O endereço pode estar errado, ou esta página é de outra conta.</p>
      <Link className="botao" href="/">Ir para o início</Link>
    </section>
  );
}
