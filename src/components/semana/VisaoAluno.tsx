import Link from "next/link";
import { Medidor } from "@/components/Medidor";
import { Selo } from "@/components/Selo";
import type { Aluno } from "@/lib/banco";
import { etapa, materias, nomeMateria } from "@/lib/conteudo";
import { dias, pendencias, proximaFolha, type Item } from "@/lib/semana";

export function VisaoAluno({ aluno, itens }: { aluno: Aluno; itens: Item[] }) {
  const proxima = proximaFolha(itens);
  const feitas = itens.filter(({ s }) => s.concluida || s.estado === "corrigir").length;
  return (
    <>
      <h1>Oi, {aluno.nome}</h1>
      {proxima ? <Proxima aluno={aluno} item={proxima} /> : <SemFolhas itens={itens} fimDoCiclo={materias.every((m) => etapa(aluno.semanas[m]).revisao)} />}
      <section className="cartao">
        <h2>Folhas da semana</h2>
        <Medidor feitas={feitas} total={itens.length} texto={`${feitas} de ${itens.length} feitas`} />
        {dias.map((dia) => {
          const doDia = itens.filter((i) => i.folha.dia === dia);
          return doDia.length > 0 && (
            <div key={dia} className="dia">
              <h3>{dia}</h3>
              <ul>{doDia.map((i) => <Linha key={i.folha.id} aluno={aluno} item={i} />)}</ul>
            </div>
          );
        })}
        {itens.some(({ s }) => !s.concluida && s.estado !== "corrigir") && (
          <p className="acoes rodape"><a className="botao claro" href={`/aluno/${aluno.id}/pdf?semana=atual`} target="_blank">Abrir todas as folhas que faltam (PDF)</a></p>
        )}
      </section>
    </>
  );
}

function Proxima({ aluno, item: { folha, s } }: { aluno: Aluno; item: Item }) {
  return (
    <section className="cartao proxima" aria-labelledby="proxima">
      <p>{s.proximaVersao > 1 ? "Para fazer de novo" : "Sua próxima folha"}</p>
      <h2 id="proxima">{folha.titulo}</h2>
      <p>{nomeMateria[folha.materia]}, {folha.total} questões, de {folha.meta[0]} a {folha.meta[1]} minutos</p>
      <Link className="botao" href={`/aluno/${aluno.id}/folha/${folha.id}`}>Fazer esta folha</Link>
    </section>
  );
}

/** Nada depende da criança agora: diz de quem é a vez. */
function SemFolhas({ itens, fimDoCiclo }: { itens: Item[]; fimDoCiclo: boolean }) {
  const { corrigir } = pendencias(itens);
  const ajuda = itens.filter(({ s }) => s.estado === "travou");
  return (
    <section className="cartao proxima feito">
      <h2>{!itens.every(({ s }) => s.concluida) ? "Sua parte está feita!" : fimDoCiclo ? "Você terminou o ciclo!" : "Você passou em todas as folhas!"}</h2>
      {corrigir.length > 0 && <p>{corrigir.length === 1 ? "Uma folha espera" : `${corrigir.length} folhas esperam`} a correção.</p>}
      {ajuda.length > 0 && <p>Peça ajuda a quem te acompanha com: {ajuda.map((i) => i.folha.titulo).join(", ")}.</p>}
      {!corrigir.length && !ajuda.length && <p>Agora combine os próximos passos com quem te acompanha.</p>}
    </section>
  );
}

function Linha({ aluno, item }: { aluno: Aluno; item: Item }) {
  const { folha, s } = item;
  const ultima = s.tentativas.at(-1);
  const texto = (
    <>
      <span className="titulo">{folha.titulo}</span>
      <span className="suave menor">
        {nomeMateria[folha.materia]}
        {s.estado === "corrigir" ? `, ${ultima!.minutos} min` : ultima?.acertos != null ? `, ${ultima.acertos} de ${ultima.total} acertos` : ""}
      </span>
    </>
  );
  return (
    <li>
      {!s.concluida ? <Link href={`/aluno/${aluno.id}/folha/${folha.id}`}>{texto}</Link> : <div>{texto}</div>}
      <Selo estado={s.estado} paraAluno />
    </li>
  );
}
