import { situacao } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { acharFolha, acharSemana, materias, type Materia } from "@/lib/conteudo";
import { gerarPdf, type Pedido } from "@/lib/pdf";
import { exigirAcesso } from "@/lib/sessao";

/** ?folha=m1-1[&versao=2] para uma folha, ou ?materia=matematica para as pendentes da semana. &gabarito=1 só para o responsável. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const busca = new URL(req.url).searchParams;
  const gabarito = busca.get("gabarito") === "1";
  if (gabarito && !ehResponsavel) return new Response("O gabarito fica com o responsável.", { status: 403 });

  const tentativas = await tentativasDe(aluno.id);
  const folha = acharFolha(busca.get("folha") ?? "");
  const materia = busca.get("materia") as Materia;
  let pedidos: Pedido[] = [];
  if (folha) {
    const { proximaVersao } = situacao(folha, tentativas);
    const versao = Number(busca.get("versao") ?? proximaVersao);
    if (!Number.isInteger(versao) || versao < 1 || versao > proximaVersao) return new Response("Versão inválida.", { status: 400 });
    pedidos = [{ folha, versao }];
  } else if (materias.includes(materia)) {
    pedidos = acharSemana(materia, aluno.semanas[materia])!.folhas.flatMap((f) => {
      const s = situacao(f, tentativas);
      return s.concluida ? [] : [{ folha: f, versao: s.proximaVersao }];
    });
  }
  if (!pedidos.length) return new Response("Nenhuma folha para baixar.", { status: 404 });

  const nome = `${gabarito ? "gabarito" : "folhas"}-${folha ? folha.id : `${materia}-semana-${aluno.semanas[materia]}`}.pdf`;
  return new Response(Buffer.from(await gerarPdf(pedidos, aluno.nome, gabarito)), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nome}"`, "Cache-Control": "private, no-store" },
  });
}
