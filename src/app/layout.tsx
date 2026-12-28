import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import Link from "next/link";
import { LinkNav } from "@/components/LinkNav";
import { sair } from "@/lib/acoes";
import { usuarioAtual } from "@/lib/sessao";
import { NOME_SITE } from "@/lib/site";
import "./globals.css";

const fonte = Lexend({ subsets: ["latin"] });

export const metadata: Metadata = { title: { default: NOME_SITE, template: `%s | ${NOME_SITE}` }, robots: { index: false, follow: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const usuario = await usuarioAtual();
  return (
    <html lang="pt-BR" className={fonte.className}>
      <body>
        <a className="pular" href="#conteudo">Pular para o conteúdo</a>
        <header className="topo">
          <Link href="/" className="marca">{NOME_SITE}</Link>
          {usuario && (
            <nav aria-label="Principal">
              {usuario.papel === "responsavel" ? <LinkNav href="/painel">Alunos</LinkNav> : (
                <>
                  <LinkNav href={`/aluno/${usuario.id}`}>Semana</LinkNav>
                  <LinkNav href={`/aluno/${usuario.id}/progresso`}>Progresso</LinkNav>
                </>
              )}
              <LinkNav href="/como-funciona">Ajuda</LinkNav>
              <form action={sair}><button className="link">Sair</button></form>
            </nav>
          )}
        </header>
        <main id="conteudo" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
