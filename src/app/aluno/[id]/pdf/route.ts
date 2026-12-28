import { situacao } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { acharFolha } from "@/lib/conteudo";
import { gerarPdf, type Pedido } from "@/lib/pdf";
import { itensDaSemana } from "@/lib/semana";
import { exigirAcesso } from "@/lib/sessao";

/** ?folha=m1-1[&versao=2] para uma folha, ou ?semana=atual para as que faltam em todas as matérias. &gabarito=1 só para o responsável. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const busca = new URL(req.url).searchParams;
  const gabarito = busca.get("gabarito") === "1";
  if (gabarito && !ehResponsavel) return new Response("O gabarito fica com o responsável.", { status: 403 });

  const tentativas = await tentativasDe(aluno.id);
  const folha = acharFolha(busca.get("folha") ?? "", aluno.retomadas);
  let pedidos: Pedido[] = [];
  if (folha) {
    const { proximaVersao } = situacao(folha, tentativas);
    const versao = Number(busca.get("versao") ?? proximaVersao);
    if (!Number.isInteger(versao) || versao < 1 || versao > proximaVersao) return new Response("Versão inválida.", { status: 400 });
    pedidos = [{ folha, versao }];
  } else if (busca.get("semana") === "atual") {
    pedidos = itensDaSemana(aluno, tentativas)
      // A folha já entregue não precisa ser impressa de novo, mas o gabarito dela sim.
      .filter(({ s }) => !s.concluida && (gabarito || s.estado !== "corrigir"))
      .map((i) => ({ folha: i.folha, versao: i.s.proximaVersao }));
  }
  if (!pedidos.length) return new Response("Nenhuma folha para baixar.", { status: 404 });

  const nome = `${gabarito ? "gabarito" : "folhas"}-${folha ? folha.id : "da-semana"}.pdf`;
  return new Response(Buffer.from(await gerarPdf(pedidos, aluno.nome, gabarito)), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nome}"`, "Cache-Control": "private, no-store" },
  });
}
