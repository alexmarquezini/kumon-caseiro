import type { Metadata } from "next";
import Link from "next/link";
import { CampoSenha } from "@/components/CampoSenha";
import { Formulario } from "@/components/Formulario";
import { cadastrar } from "@/lib/acoes";

export const metadata: Metadata = { title: "Criar conta" };

export default function Cadastro() {
  return (
    <section className="cartao estreito">
      <h1>Conta de responsável</h1>
      <p className="suave">Depois de entrar, você cria o acesso da criança.</p>
      <Formulario acao={cadastrar} botao="Criar conta">
        <label>Código de convite<input name="codigo" autoComplete="off" required /></label>
        <label>Seu primeiro nome<input name="nome" autoComplete="given-name" maxLength={60} required /></label>
        <label>Login<small>Letras e números, sem espaços. Pode ser um e-mail.</small><input name="login" autoComplete="username" autoCapitalize="none" required /></label>
        <CampoSenha rotulo="Senha" ajuda="Pelo menos 8 caracteres." autoComplete="new-password" minLength={8} />
      </Formulario>
      <p className="menor rodape"><Link href="/entrar">Já tenho conta</Link></p>
    </section>
  );
}
