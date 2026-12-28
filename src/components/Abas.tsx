import { LinkNav } from "./LinkNav";

export function Abas({ aluno }: { aluno: number }) {
  return (
    <nav className="abas" aria-label="Páginas do aluno">
      <LinkNav href={`/aluno/${aluno}`}>Semana</LinkNav>
      <LinkNav href={`/aluno/${aluno}/progresso`}>Progresso</LinkNav>
    </nav>
  );
}
