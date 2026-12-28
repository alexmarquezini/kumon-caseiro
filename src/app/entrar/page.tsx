import Link from "next/link";
import { redirect } from "next/navigation";
import { Formulario } from "@/components/Formulario";
import { entrar } from "@/lib/acoes";
import { bancoConfigurado } from "@/lib/banco";
import { usuarioAtual } from "@/lib/sessao";

export const dynamic = "force-dynamic";

export default async function Entrar() {
  if (!bancoConfigurado)
    return (
      <section className="cartao estreito">
        <h1>Falta conectar o banco</h1>
        <p>O site está no ar, mas ainda sem onde guardar os dados. Conecte um banco Postgres ao projeto na Vercel, na aba Storage, e publique de novo.</p>
      </section>
    );
  if (await usuarioAtual()) redirect("/");
  return (
    <section className="cartao estreito">
      <h1>Entrar</h1>
      <Formulario acao={entrar} botao="Entrar">
        <label>Login<input name="login" autoComplete="username" autoCapitalize="none" required /></label>
        <label>Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
      </Formulario>
      <p className="menor" style={{ marginTop: "1.25rem" }}>É responsável e recebeu um convite? <Link href="/cadastro">Crie sua conta</Link>.</p>
    </section>
  );
}
