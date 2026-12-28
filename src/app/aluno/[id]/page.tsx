import type { Metadata } from "next";
import { Confirmacao } from "@/components/Confirmacao";
import { VisaoAluno } from "@/components/semana/VisaoAluno";
import { VisaoResponsavel } from "@/components/semana/VisaoResponsavel";
import { aprovado, explicar } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { acharFolha } from "@/lib/conteudo";
import { itensDaSemana } from "@/lib/semana";
import { exigirAcesso } from "@/lib/sessao";

export const metadata: Metadata = { title: "Semana" };

export default async function PaginaAluno({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string | string[] }>;
}) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const { salvo } = await searchParams;
  const tentativas = await tentativasDe(aluno.id);
  const itens = itensDaSemana(aluno, tentativas);

  const folha = typeof salvo === "string" ? acharFolha(salvo, aluno.retomadas) : undefined;
  const ultima = folha && tentativas.filter((t) => t.folhaId === folha.id).sort((a, b) => a.versao - b.versao).at(-1);
  const nota = folha && ultima && ultima.acertos !== null ? explicar(folha, { ...ultima, acertos: ultima.acertos }) : null;
  return (
    <>
      {folha && ultima && (
        <Confirmacao key={ultima.id} atencao={nota !== null && !aprovado(nota.resultado)}>
          <strong>{folha.titulo}: {ultima.acertos === null ? "tempo salvo." : "resultado salvo."}</strong>{" "}
          {!nota
            ? (ehResponsavel ? "Falta corrigir." : "Agora entregue a folha para a correção.")
            : `${ultima.acertos} de ${ultima.total}. ${nota.frase}`}
        </Confirmacao>
      )}
      {ehResponsavel ? <VisaoResponsavel aluno={aluno} itens={itens} tentativas={tentativas} /> : <VisaoAluno aluno={aluno} itens={itens} />}
    </>
  );
}
