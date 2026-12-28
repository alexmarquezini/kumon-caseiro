import Link from "next/link";
import { rotulos, Selo } from "@/components/Selo";
import { apagarTentativa } from "@/lib/acoes";
import { avaliar, situacao } from "@/lib/avaliacao";
import { tentativasDe } from "@/lib/banco";
import { materias, nomeMateria, trilhas } from "@/lib/conteudo";
import { exigirAcesso } from "@/lib/sessao";
import { dataBr } from "@/lib/site";

export default async function Progresso({ params }: { params: Promise<{ id: string }> }) {
  const { aluno, ehResponsavel } = await exigirAcesso((await params).id);
  const todas = await tentativasDe(aluno.id);
  return (
    <>
      <p><Link href={`/aluno/${aluno.id}`}>Voltar para a semana</Link></p>
      <h1>Progresso de {aluno.nome}</h1>
      {todas.length === 0 && <p className="suave">Ainda não há folhas registradas. O primeiro resultado aparece aqui.</p>}
      {materias.map((m) => {
        const folhas = trilhas[m].flatMap((s) => s.folhas).map((f) => ({ f, s: situacao(f, todas) })).filter(({ s }) => s.tentativas.length);
        if (!folhas.length) return null;
        return (
          <section key={m} className="cartao">
            <h2>{nomeMateria[m]}</h2>
            <p className="suave">{folhas.filter(({ s }) => s.concluida).length} de {trilhas[m].flatMap((s) => s.folhas).length} folhas da trilha concluídas.</p>
            <ul className="lista">
              {folhas.map(({ f, s }) => (
                <li key={f.id}>
                  <div className="acoes" style={{ justifyContent: "space-between" }}>
                    <h3>Semana {f.semana}: {f.titulo}</h3>
                    <Selo estado={s.estado} />
                  </div>
                  <div className="rolagem">
                    <table>
                      <thead><tr><th>Versão</th><th>Data</th><th>Acertos</th><th>Tempo</th><th>Avaliação</th>{ehResponsavel && <th><span aria-hidden> </span></th>}</tr></thead>
                      <tbody>
                        {s.tentativas.map((t) => (
                          <tr key={t.id}>
                            <td>{t.versao}</td>
                            <td>{dataBr(t.data)}</td>
                            <td>{t.acertos === null ? "Falta corrigir" : `${t.acertos} de ${t.total}`}</td>
                            <td>{t.minutos ? `${t.minutos} min` : ""}</td>
                            <td>
                              {t.acertos !== null && rotulos[avaliar(f, { ...t, acertos: t.acertos })][0]}
                              {t.erradas.length > 0 && <div className="suave menor">Errou: {t.erradas.join(", ")}</div>}
                              {t.observacao && <div className="suave menor">{t.observacao}</div>}
                            </td>
                            {ehResponsavel && (
                              <td>
                                <details>
                                  <summary>Mais</summary>
                                  <a href={`/aluno/${aluno.id}/pdf?folha=${f.id}&versao=${t.versao}`} target="_blank">Abrir a folha</a>
                                  <form action={apagarTentativa}>
                                    <input type="hidden" name="aluno" value={aluno.id} />
                                    <input type="hidden" name="tentativa" value={t.id} />
                                    <button className="link">Apagar registro</button>
                                  </form>
                                </details>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
