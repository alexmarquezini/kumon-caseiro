import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formula } from "@/components/Formula";
import { RegistroAluno, RegistroResponsavel } from "@/components/Registro";
import { situacao } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { acharFolha, nomeCompleto, nomeMateria } from "@/lib/conteudo";
import { exigirAcesso } from "@/lib/sessao";
import { hoje } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ folha: string }> }): Promise<Metadata> {
  return { title: acharFolha((await params).folha)?.titulo ?? "Folha de retomada" };
}

export default async function PaginaFolha({ params }: { params: Promise<{ id: string; folha: string }> }) {
  const { id, folha: folhaId } = await params;
  const { aluno, ehResponsavel } = await exigirAcesso(id);
  const folha = acharFolha(folhaId, aluno.retomadas);
  if (!folha) notFound();
  const { proximaVersao, tentativas } = situacao(folha, await tentativasDe(aluno.id));
  const aberta = tentativas.find((t) => t.versao === proximaVersao);
  const pdf = `/aluno/${aluno.id}/pdf?folha=${folha.id}`;
  const { blocos, total, meta, precisaoMinima, tempoConta, diagnostica } = folha;
  const registro = {
    aluno: aluno.id, versao: proximaVersao, folha: { id: folha.id, total, meta, precisaoMinima, tempoConta, diagnostica },
    data: aberta?.data ?? hoje(), minutos: aberta?.minutos ?? null, observacao: aberta?.observacao ?? "",
  };

  return (
    <>
      <p><Link className="voltar" href={`/aluno/${aluno.id}`}>Voltar para a semana</Link></p>
      <h1>{folha.titulo}</h1>
      <p className="suave">{nomeMateria[folha.materia]}. {nomeCompleto(folha.semana)}. {total} questões{proximaVersao > 1 && `, versão ${proximaVersao}`}</p>
      {ehResponsavel ? (
        <>
          <p>Meta de {meta[0]} a {meta[1]} minutos. <Formula>{folha.dica}</Formula></p>
          <div className="acoes">
            <a className="botao claro" href={pdf} target="_blank">Folha (PDF)</a>
            <a className="botao claro" href={`${pdf}&gabarito=1`} target="_blank">Gabarito (PDF)</a>
          </div>
          {/* As respostas só são enviadas ao navegador de quem corrige. */}
          <RegistroResponsavel key={proximaVersao} {...registro} respostas={blocos(proximaVersao).flatMap((b) => b.questoes.map((q) => q.resposta))} />
        </>
      ) : (
        <ol className={aberta ? "passos entregue" : "passos"}>
          {!aberta && (
            <li className="cartao">
              <h2>Pegue a folha</h2>
              <p><strong>Dica:</strong> <Formula>{folha.dica}</Formula></p>
              <a className="botao claro" href={pdf} target="_blank">Abrir a folha (PDF)</a>
              <p className="suave menor dica-campo">Imprima. Sem impressora, deixe aberta na tela e responda no caderno.</p>
            </li>
          )}
          <RegistroAluno key={proximaVersao} {...registro} />
        </ol>
      )}
    </>
  );
}
