import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CampoSenha } from "@/components/CampoSenha";
import { Formulario } from "@/components/Formulario";
import { entrar } from "@/lib/acoes";
import { bancoConfigurado } from "@/lib/banco";
import { usuarioAtual } from "@/lib/sessao";

export const metadata: Metadata = { title: "Entrar" };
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
        <CampoSenha rotulo="Senha" autoComplete="current-password" />
      </Formulario>
      <p className="menor rodape">É responsável e recebeu um convite? <Link href="/cadastro">Crie sua conta</Link>.</p>
    </section>
  );
}
