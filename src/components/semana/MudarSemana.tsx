import { mudarSemana } from "@/lib/acoes";
import type { Materia } from "@/lib/conteudo";

export function MudarSemana({ aluno, materia, de, para, classe, children }: {
  aluno: number; materia: Materia; de: number; para: number; classe?: string; children: React.ReactNode;
}) {
  return (
    <form action={mudarSemana}>
      <input type="hidden" name="aluno" value={aluno} />
      <input type="hidden" name="materia" value={materia} />
      <input type="hidden" name="de" value={de} />
      <input type="hidden" name="para" value={para} />
      <button className={classe}>{children}</button>
    </form>
  );
}
