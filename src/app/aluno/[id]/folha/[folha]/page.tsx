import Link from "next/link";
import { notFound } from "next/navigation";
import { Formula } from "@/components/Formula";
import { Registro } from "@/components/Registro";
import { situacao } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { acharFolha, nomeMateria } from "@/lib/conteudo";
import { exigirAcesso } from "@/lib/sessao";
import { hoje } from "@/lib/site";

export default async function PaginaFolha({ params }: { params: Promise<{ id: string; folha: string }> }) {
  const { id, folha: folhaId } = await params;
  const { aluno, ehResponsavel } = await exigirAcesso(id);
  const folha = acharFolha(folhaId);
  if (!folha) notFound();
  const { proximaVersao, tentativas } = situacao(folha, await tentativasDe(aluno.id));
  const aberta = tentativas.find((t) => t.versao === proximaVersao);
  // As respostas só são enviadas ao navegador de quem corrige.
  const respostas = ehResponsavel ? folha.blocos(proximaVersao).flatMap((b) => b.questoes.map((q) => q.resposta)) : null;

  return (
    <>
      <p><Link href={`/aluno/${aluno.id}`}>Voltar para a semana</Link></p>
      <h1>{folha.titulo}</h1>
      <p className="suave">{nomeMateria[folha.materia]}, semana {folha.semana}, versão {proximaVersao}. {folha.total} questões, meta de {folha.meta[0]} a {folha.meta[1]} minutos.</p>
      <p><Formula>{folha.dica}</Formula></p>
      <Registro
        key={proximaVersao}
        aluno={aluno.id} folha={folha.id} versao={proximaVersao} total={folha.total}
        data={aberta?.data ?? hoje()} minutos={aberta?.minutos ?? null} observacao={aberta?.observacao ?? ""}
        respostas={respostas}
      />
    </>
  );
}
