import Link from "next/link";
import { Selo } from "@/components/Selo";
import { mudarSemana } from "@/lib/acoes";
import { decidirSemana, situacao, type Decisao, type Situacao } from "@/lib/avaliacao";
import { tentativasDe, type Aluno } from "@/lib/banco";
import { acharSemana, materias, nomeMateria, trilhas, type Materia, type Semana } from "@/lib/conteudo";
import { exigirAcesso } from "@/lib/sessao";

const repeticao: Record<Materia, string> = {
  matematica: "A nova versão traz outros números, com a mesma dificuldade.",
  portugues: "A folha é a mesma: vale reler com calma.",
  ingles: "As questões são as mesmas, em outra ordem: releia a lista e a dica antes.",
};

export default async function PaginaAluno({ params }: { params: Promise<{ id: string }> }) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const tentativas = await tentativasDe(aluno.id);
  return (
    <>
      <h1>{ehResponsavel ? `Semana de ${aluno.nome}` : `Oi, ${aluno.nome}`}</h1>
      <p className="suave">Imprima, resolva no papel com o relógio à vista e registre aqui. <Link href={`/aluno/${aluno.id}/progresso`}>Ver o progresso</Link></p>
      {materias.map((m) => {
        const semana = acharSemana(m, aluno.semanas[m])!;
        return <Quadro key={m} aluno={aluno} materia={m} semana={semana} ehResponsavel={ehResponsavel} situacoes={semana.folhas.map((f) => situacao(f, tentativas))} />;
      })}
    </>
  );
}

function Quadro({ aluno, materia, semana, situacoes, ehResponsavel }: {
  aluno: Aluno; materia: Materia; semana: Semana; situacoes: Situacao[]; ehResponsavel: boolean;
}) {
  const decisao = decidirSemana(situacoes);
  const pendentes = situacoes.filter((s) => !s.concluida).length;
  const pdf = `/aluno/${aluno.id}/pdf`;
  return (
    <section className="cartao materia">
      <div className="cabeca">
        <ol className="trilha" aria-label={`Trilha de ${nomeMateria[materia]}`}>
          {trilhas[materia].map((s) => (
            <li key={s.numero} className={s.numero < semana.numero ? "feita" : s.numero === semana.numero ? "atual" : ""} aria-current={s.numero === semana.numero ? "step" : undefined} title={s.titulo}>
              {s.numero}
            </li>
          ))}
        </ol>
        <h2>{nomeMateria[materia]}, semana {semana.numero}: {semana.titulo}</h2>
        <p className="suave">{semana.objetivo}</p>
        {pendentes > 0 && (
          <div className="acoes">
            <a className="botao" href={`${pdf}?materia=${materia}`} target="_blank">
              Baixar {pendentes === 1 ? "a folha que falta" : `as ${pendentes} folhas que faltam`}
            </a>
            {ehResponsavel && <a className="botao claro" href={`${pdf}?materia=${materia}&gabarito=1`} target="_blank">Baixar o gabarito</a>}
          </div>
        )}
      </div>
      <TextoDecisao {...{ decisao, aluno, materia, semana, situacoes, ehResponsavel }} />
      <ul className="lista">
        {semana.folhas.map((f, i) => {
          const s = situacoes[i];
          const ultima = s.tentativas.at(-1);
          return (
            <li key={f.id} id={f.id} className="folha">
              <span className="dia">{f.dia}</span>
              <div className="nome">
                <h3>{f.titulo}</h3>
                <span className="suave menor">
                  {f.total} questões, meta de {f.meta[0]} a {f.meta[1]} min
                  {ultima && ultima.acertos !== null && `. Última vez: ${ultima.acertos} de ${ultima.total}${ultima.minutos ? ` em ${ultima.minutos} min` : ""}`}
                  {ultima && ultima.acertos === null && `. Feita em ${ultima.minutos} min, esperando a correção`}
                </span>
              </div>
              <Selo estado={s.estado} />
              {!s.concluida && (
                <div className="acoes">
                  <a href={`${pdf}?folha=${f.id}`} target="_blank">Baixar{s.proximaVersao > 1 ? ` a versão ${s.proximaVersao}` : ""}</a>
                  {ehResponsavel && <a href={`${pdf}?folha=${f.id}&gabarito=1`} target="_blank">Gabarito</a>}
                  <Link href={`/aluno/${aluno.id}/folha/${f.id}`}>{ehResponsavel ? (s.estado === "corrigir" ? "Corrigir" : "Registrar resultado") : "Registrar tempo"}</Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TextoDecisao({ decisao, aluno, materia, semana, situacoes, ehResponsavel }: {
  decisao: Decisao; aluno: Aluno; materia: Materia; semana: Semana; situacoes: Situacao[]; ehResponsavel: boolean;
}) {
  const feitas = situacoes.filter((s) => s.concluida).length;
  const nomes = (filtro: (s: Situacao) => boolean) =>
    new Intl.ListFormat("pt-BR").format(semana.folhas.filter((_, i) => filtro(situacoes[i])).map((f) => f.titulo));
  const proxima = acharSemana(materia, semana.numero + 1);
  const anterior = acharSemana(materia, semana.numero - 1);
  const Mudar = ({ para, children, classe }: { para: number; children: React.ReactNode; classe?: string }) => (
    <form action={mudarSemana}>
      <input type="hidden" name="aluno" value={aluno.id} />
      <input type="hidden" name="materia" value={materia} />
      <input type="hidden" name="de" value={semana.numero} />
      <input type="hidden" name="para" value={para} />
      <button className={classe}>{children}</button>
    </form>
  );

  return (
    <div className={`decisao ${decisao}`}>
      {decisao === "avancar" && (
        <>
          <p><strong>Pode evoluir.</strong> Todas as folhas desta semana passaram.</p>
          {!proxima && <p>Esta é a última semana da trilha por enquanto.</p>}
          {proxima && (ehResponsavel ? <Mudar para={proxima.numero}>Avançar para a semana {proxima.numero}</Mudar> : <p>Agora é só combinar o avanço com quem te acompanha.</p>)}
        </>
      )}
      {decisao === "em-andamento" && <p><strong>{feitas} de {situacoes.length} folhas concluídas.</strong> A decisão da semana sai quando todas estiverem corrigidas.</p>}
      {decisao === "repetir" && (
        <p><strong>Continue nesta semana, só com o que falta:</strong> {nomes((s) => !s.concluida)}. {repeticao[materia]}</p>
      )}
      {decisao === "mudar" && (
        <p><strong>Pare de repetir por enquanto:</strong> {nomes((s) => s.estado === "travou")}. Depois de três tentativas, o caminho é explicar de outro jeito, com desenho ou material concreto, ou voltar um passo.</p>
      )}
      {ehResponsavel && decisao !== "avancar" && (
        <details>
          <summary>Mudar de semana mesmo assim</summary>
          <div className="acoes">
            {anterior && <Mudar para={anterior.numero} classe="claro">Voltar para a semana {anterior.numero}</Mudar>}
            {proxima && <Mudar para={proxima.numero} classe="claro">Pular para a semana {proxima.numero}</Mudar>}
          </div>
        </details>
      )}
    </div>
  );
}
