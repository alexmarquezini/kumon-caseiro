import Link from "next/link";
import { Formulario } from "@/components/Formulario";
import { cadastrar } from "@/lib/acoes";

export default function Cadastro() {
  return (
    <section className="cartao estreito">
      <h1>Conta de responsável</h1>
      <p className="suave">Depois de entrar, você cria o acesso da criança.</p>
      <Formulario acao={cadastrar} botao="Criar conta">
        <label>Código de convite<input name="codigo" autoComplete="off" required /></label>
        <label>Seu primeiro nome<input name="nome" autoComplete="given-name" maxLength={60} required /></label>
        <label>Login<small>Letras e números, sem espaços. Pode ser um e-mail.</small><input name="login" autoComplete="username" autoCapitalize="none" required /></label>
        <label>Senha<small>Pelo menos 8 caracteres.</small><input name="senha" type="password" autoComplete="new-password" minLength={8} required /></label>
      </Formulario>
      <p className="menor" style={{ marginTop: "1.25rem" }}><Link href="/entrar">Já tenho conta</Link></p>
    </section>
  );
}
