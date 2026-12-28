import Link from "next/link";
import { Abas } from "@/components/Abas";
import { Medidor } from "@/components/Medidor";
import { Selo } from "@/components/Selo";
import { balanco } from "@/lib/adaptacao";
import { decidirSemana, type Tentativa } from "@/lib/avaliacao";
import type { Aluno } from "@/lib/banco";
import { acharSemana, etapa, materias, nomeMateria, SEMANAS_POR_CICLO, type Materia } from "@/lib/conteudo";
import { proximaFolha, type Item } from "@/lib/semana";
import { MudarSemana } from "./MudarSemana";
import { Pendencias } from "./Pendencias";

export function VisaoResponsavel({ aluno, itens, tentativas }: { aluno: Aluno; itens: Item[]; tentativas: Tentativa[] }) {
  const proxima = proximaFolha(itens);
  const pdf = `/aluno/${aluno.id}/pdf?semana=atual`;
  return (
    <>
      <h1>{aluno.nome}</h1>
      <Abas aluno={aluno.id} />
      <section className="cartao">
        <h2>Agora</h2>
        <Pendencias aluno={aluno} itens={itens} tentativas={tentativas} />
        <p className="agora">{proxima
          ? <>Próxima folha de {aluno.nome}: <strong>{proxima.folha.titulo}</strong> ({nomeMateria[proxima.folha.materia]}).</>
          : <>{aluno.nome} não tem folhas para fazer sem você.</>}</p>
        {itens.some(({ s }) => !s.concluida) && (
          <div className="acoes">
            {itens.some(({ s }) => !s.concluida && s.estado !== "corrigir") && <a className="botao claro" href={pdf} target="_blank">Folhas que faltam (PDF)</a>}
            <a className="botao claro" href={`${pdf}&gabarito=1`} target="_blank">Gabarito (PDF)</a>
          </div>
        )}
      </section>
      {materias.map((m) => <QuadroMateria key={m} aluno={aluno} materia={m} tentativas={tentativas} itens={itens.filter((i) => i.folha.materia === m)} />)}
    </>
  );
}

function QuadroMateria({ aluno, materia, itens, tentativas }: { aluno: Aluno; materia: Materia; itens: Item[]; tentativas: Tentativa[] }) {
  const semana = acharSemana(materia, aluno.semanas[materia])!;
  const { ciclo, semana: posicao, revisao } = etapa(semana.numero);
  const anterior = acharSemana(materia, semana.numero - 1);
  const proxima = acharSemana(materia, semana.numero + 1);
  const passaram = itens.filter(({ s }) => s.concluida).length;
  const completa = decidirSemana(itens.map(({ s }) => s)) === "avancar";
  return (
    <section className="cartao materia">
      <div className="cabeca">
        <h2>{nomeMateria[materia]}</h2>
        <p>Ciclo {ciclo}, {revisao ? "revisão" : `semana ${posicao} de ${SEMANAS_POR_CICLO}`}: {semana.titulo}</p>
        <p className="suave menor">{semana.objetivo}</p>
        <Medidor feitas={passaram} total={itens.length} texto={`${passaram} de ${itens.length} passaram`} />
        {completa && !proxima && <FimDoCiclo ciclo={ciclo} voltam={balanco(materia, tentativas, aluno.retomadas).filter((b) => b.volta).map((b) => b.assunto.nome)} />}
      </div>
      <ul className="lista">{itens.map((i) => <LinhaFolha key={i.folha.id} aluno={aluno} item={i} />)}</ul>
      {!completa && (
        <details className="mudar">
          <summary>Mudar de semana mesmo assim</summary>
          <p className="suave menor">A semana avança quando todas as folhas passam. Só mude antes se tiver um bom motivo.</p>
          <div className="acoes">
            {anterior && <MudarSemana aluno={aluno.id} materia={materia} de={semana.numero} para={anterior.numero} classe="claro">Voltar para a {etapa(anterior.numero).nome}</MudarSemana>}
            {proxima && <MudarSemana aluno={aluno.id} materia={materia} de={semana.numero} para={proxima.numero} classe="claro">Pular para a {etapa(proxima.numero).nome}</MudarSemana>}
          </div>
        </details>
      )}
    </section>
  );
}

function FimDoCiclo({ ciclo, voltam }: { ciclo: number; voltam: string[] }) {
  return (
    <p className="aviso ok">
      Ciclo {ciclo} completo. {voltam.length ? `O próximo ciclo começa por: ${voltam.join("; ")}.` : "Tudo ficou firme, então o próximo ciclo já avança."} As folhas do Ciclo {ciclo + 1} ainda serão escritas.
    </p>
  );
}

function LinhaFolha({ aluno, item: { folha, s } }: { aluno: Aluno; item: Item }) {
  const ultima = s.tentativas.at(-1);
  return (
    <li className="folha">
      <div>
        <h3>{folha.titulo}</h3>
        <p className="suave menor">
          {folha.dia}.{" "}
          {!ultima && `${folha.total} questões, meta de ${folha.meta[0]} a ${folha.meta[1]} min.`}
          {ultima?.acertos === null && `Feita em ${ultima.minutos} min.`}
          {ultima && ultima.acertos !== null && `${ultima.acertos} de ${ultima.total} acertos${ultima.minutos ? ` em ${ultima.minutos} min` : ""}${s.tentativas.length > 1 ? `, na ${s.tentativas.length}ª tentativa` : ""}.`}
        </p>
      </div>
      <Selo estado={s.estado} />
      {!s.concluida && (
        <Link className="acao" href={`/aluno/${aluno.id}/folha/${folha.id}`}>
          {s.estado === "corrigir" ? "Corrigir" : "Abrir e registrar"}<span className="so-leitor">: {folha.titulo}</span>
        </Link>
      )}
    </li>
  );
}
