import type { Metadata } from "next";
import { Abas } from "@/components/Abas";
import { Medidor } from "@/components/Medidor";
import { rotulos, rotulosAluno, Selo } from "@/components/Selo";
import { apagarTentativa } from "@/lib/acoes";
import { avaliar, type Tentativa } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { materias, nomeMateria, trilhas, type Folha, type Materia } from "@/lib/conteudo";
import { dataRelativa, itensDaMateria, ritmo, type Item } from "@/lib/semana";
import { exigirAcesso } from "@/lib/sessao";
import { dataBr, hoje } from "@/lib/site";

export const metadata: Metadata = { title: "Progresso" };

export default async function Progresso({ params }: { params: Promise<{ id: string }> }) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const todas = await tentativasDe(aluno.id);
  const { folhas, minutos, ultima } = ritmo(todas, hoje());
  return (
    <>
      <h1>{ehResponsavel ? aluno.nome : "Meu progresso"}</h1>
      {ehResponsavel && <Abas aluno={aluno.id} />}
      <section className="cartao">
        <h2>Últimos 7 dias</h2>
        {ultima ? (
          <dl className="numeros">
            <div><dt>Folhas feitas</dt><dd>{folhas}</dd></div>
            <div><dt>Minutos</dt><dd>{minutos}</dd></div>
            <div><dt>Última folha</dt><dd>{dataRelativa(ultima, hoje())}</dd></div>
          </dl>
        ) : <p className="suave">Ainda não há folhas registradas. O primeiro resultado aparece aqui.</p>}
      </section>
      {materias.map((m) => <Trilha key={m} materia={m} atual={aluno.semanas[m]} aluno={aluno.id} tentativas={todas} ehResponsavel={ehResponsavel} />)}
    </>
  );
}

function Trilha({ materia, atual, aluno, tentativas, ehResponsavel }: {
  materia: Materia; atual: number; aluno: number; tentativas: Tentativa[]; ehResponsavel: boolean;
}) {
  const semanas = trilhas[materia].map((semana) => ({ semana, itens: itensDaMateria(materia, semana.numero, tentativas) }));
  const passou = (itens: Item[]) => itens.filter(({ s }) => s.concluida).length;
  const total = semanas.flatMap((x) => x.itens);
  return (
    <section className="cartao">
      <h2>{nomeMateria[materia]}</h2>
      <p>{passou(total)} de {total.length} folhas da trilha já passaram.</p>
      <ul className="semanas">
        {semanas.map(({ semana, itens }) => {
          const feitas = itens.filter(({ s }) => s.tentativas.length > 0);
          const topo = (
            <>
              <span className="nome-semana">Semana {semana.numero}{semana.numero === atual && <span className="selo azul">Atual</span>}<small>{semana.titulo}</small></span>
              <Medidor feitas={passou(itens)} total={itens.length} texto={`${passou(itens)} de ${itens.length}`} />
            </>
          );
          return (
            <li key={semana.numero}>
              {feitas.length === 0 ? <div className="topo-semana">{topo}</div> : (
                <details open={semana.numero === atual}>
                  <summary><span className="topo-semana">{topo}</span></summary>
                  {feitas.map((i) => <Historico key={i.folha.id} item={i} aluno={aluno} ehResponsavel={ehResponsavel} />)}
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Historico({ item: { folha, s }, aluno, ehResponsavel }: { item: Item; aluno: number; ehResponsavel: boolean }) {
  return (
    <div className="historico">
      <div className="titulo-historico"><h3>{folha.titulo}</h3><Selo estado={s.estado} paraAluno={!ehResponsavel} /></div>
      <ul>{s.tentativas.map((t) => <LinhaTentativa key={t.id} t={t} folha={folha} aluno={aluno} ehResponsavel={ehResponsavel} varias={s.tentativas.length > 1} />)}</ul>
    </div>
  );
}

function LinhaTentativa({ t, folha, aluno, ehResponsavel, varias }: {
  t: Tentativa; folha: Folha; aluno: number; ehResponsavel: boolean; varias: boolean;
}) {
  const resultado = t.acertos === null ? "corrigir" : avaliar(folha, { ...t, acertos: t.acertos });
  return (
    <li>
      <p>
        <strong>{t.acertos === null ? "Feita" : `${t.acertos} de ${t.total}`}{t.minutos ? ` em ${t.minutos} min` : ""}</strong>
        <span className="suave">{dataBr(t.data)}, versão {t.versao}{varias && `. ${(!ehResponsavel && rotulosAluno[resultado]) || rotulos[resultado][0]}`}</span>
      </p>
      {t.erradas.length > 0 && <p className="suave menor">Errou {t.erradas.length === 1 ? "a questão" : "as questões"} {t.erradas.join(", ")}</p>}
      {t.observacao && <p className="menor">“{t.observacao}”</p>}
      {ehResponsavel && (
        <details>
          <summary>Opções<span className="so-leitor"> da versão {t.versao} de {folha.titulo}</span></summary>
          <div className="acoes">
            <a className="botao claro" href={`/aluno/${aluno}/pdf?folha=${folha.id}&versao=${t.versao}`} target="_blank">Folha (PDF)</a>
            <form action={apagarTentativa}>
              <input type="hidden" name="aluno" value={aluno} />
              <input type="hidden" name="tentativa" value={t.id} />
              <label className="marcar"><input type="checkbox" required /> Quero apagar este registro</label>
              <button className="perigo">Apagar registro</button>
            </form>
          </div>
        </details>
      )}
    </li>
  );
}
