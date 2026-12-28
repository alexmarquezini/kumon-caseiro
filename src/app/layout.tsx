import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import Link from "next/link";
import { sair } from "@/lib/acoes";
import { usuarioAtual } from "@/lib/sessao";
import { NOME_SITE } from "@/lib/site";
import "./globals.css";

const fonte = Lexend({ subsets: ["latin"] });

export const metadata: Metadata = { title: NOME_SITE, robots: { index: false, follow: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();
  return (
    <html lang="pt-BR" className={fonte.className}>
      <body>
        <header className="topo">
          <Link href="/" className="marca">{NOME_SITE}</Link>
          {usuario && (
            <nav>
              {usuario.papel === "responsavel" && <Link href="/painel">Alunos</Link>}
              <Link href="/como-funciona">Como funciona</Link>
              <form action={sair}><button className="link">Sair</button></form>
            </nav>
          )}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
