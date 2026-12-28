import Link from "next/link";
import type { Aluno } from "@/lib/banco";
import { planejar } from "@/lib/adaptacao";
import type { Tentativa } from "@/lib/avaliacao";
import { etapa, nomeMateria, type Materia } from "@/lib/conteudo";
import { pendencias, type Item } from "@/lib/semana";
import { MudarSemana } from "./MudarSemana";

/** O que depende do responsável, em ordem de urgência. */
export function Pendencias({ aluno, itens, tentativas }: { aluno: Aluno; itens: Item[]; tentativas: Tentativa[] }) {
  const { corrigir, ajudar, avancar } = pendencias(itens);
  if (!corrigir.length && !ajudar.length && !avancar.length) return null;
  return (
    <ul className="pendencias">
      {corrigir.map(({ folha, s }) => (
        <li key={folha.id}>
          <span><strong>{folha.titulo}</strong><small>{nomeMateria[folha.materia]}. Feita em {s.tentativas.at(-1)!.minutos} min, falta corrigir.</small></span>
          <Link className="botao" href={`/aluno/${aluno.id}/folha/${folha.id}`} aria-label={`Corrigir ${folha.titulo}`}>Corrigir</Link>
        </li>
      ))}
      {avancar.map((m) => (
        <li key={m}>
          <span><strong>{nomeMateria[m]} pode avançar</strong><small>Todas as folhas da {etapa(aluno.semanas[m]).nome} passaram. <OQueVolta aluno={aluno} materia={m} tentativas={tentativas} /></small></span>
          <MudarSemana aluno={aluno.id} materia={m} de={aluno.semanas[m]} para={aluno.semanas[m] + 1}>Ir para a {etapa(aluno.semanas[m] + 1).nome}</MudarSemana>
        </li>
      ))}
      {ajudar.map(({ folha, s }) => (
        <li key={folha.id}>
          <span>
            <strong>{folha.titulo}</strong>
            <small>{nomeMateria[folha.materia]}. {s.estado === "travou"
              ? "Não passou em três tentativas. Ensine de outro jeito, com desenho ou material concreto, ou volte um passo."
              : `Teve ${s.tentativas.at(-1)!.acertos} de ${folha.total} acertos. Explique a ideia antes de repetir.`}</small>
          </span>
          <Link className="botao claro" href={`/aluno/${aluno.id}/folha/${folha.id}`} aria-label={`Ver a folha ${folha.titulo}`}>Ver a folha</Link>
        </li>
      ))}
    </ul>
  );
}

/** Antecipa como a próxima semana vai se adaptar. */
function OQueVolta({ aluno, materia, tentativas }: { aluno: Aluno; materia: Materia; tentativas: Tentativa[] }) {
  const destino = aluno.semanas[materia] + 1;
  if (etapa(destino).revisao) return "Falta só a folha de revisão para fechar o ciclo.";
  const { retomar, jaTreina } = planejar(materia, destino, tentativas, aluno.retomadas);
  const nomes = (lista: typeof retomar) => lista.map((a) => a.nome).join("; ");
  if (!retomar.length && !jaTreina.length) return "Nenhum assunto precisa voltar.";
  return (
    <>
      {retomar.length > 0 && <>Vai ganhar uma folha de retomada com: {nomes(retomar)}. </>}
      {jaTreina.length > 0 && <>A próxima semana já treina: {nomes(jaTreina)}.</>}
    </>
  );
}
