import Link from "next/link";
import { Formulario } from "@/components/Formulario";
import { criarAluno, excluirAluno, trocarSenhaAluno } from "@/lib/acoes";
import { alunosDe } from "@/lib/banco";
import { materias, nomeMateria } from "@/lib/conteudo";
import { exigirResponsavel } from "@/lib/sessao";

export default async function Painel() {
  const u = await exigirResponsavel();
  const alunos = await alunosDe(u.id);
  return (
    <>
      <h1>Alunos</h1>
      {alunos.length > 0 && (
        <section className="cartao">
          <ul className="lista" style={{ marginTop: "-1rem" }}>
            {alunos.map((a) => (
              <li key={a.id} style={a === alunos[0] ? { borderTop: 0 } : undefined}>
                <h2>{a.nome}</h2>
                <p className="suave">{a.serie && `${a.serie}. `}{materias.map((m) => `${nomeMateria[m]} na semana ${a.semanas[m]}`).join(", ")}.</p>
                <div className="acoes">
                  <Link className="botao" href={`/aluno/${a.id}`}>Ver a semana</Link>
                  <Link className="botao claro" href={`/aluno/${a.id}/progresso`}>Ver o progresso</Link>
                </div>
                <details>
                  <summary>Acesso de {a.nome}</summary>
                  <p>Login: <strong>{a.login}</strong></p>
                  <Formulario acao={trocarSenhaAluno} botao="Trocar senha">
                    <input type="hidden" name="aluno" value={a.id} />
                    <label>Nova senha<input name="senha" type="password" autoComplete="new-password" minLength={6} required /></label>
                  </Formulario>
                  <form action={excluirAluno}>
                    <input type="hidden" name="aluno" value={a.id} />
                    <label style={{ fontWeight: 400 }}><input type="checkbox" name="confirmo" value="sim" required /> Quero apagar {a.nome} e todos os registros. Não dá para desfazer.</label>
                    <button type="submit" className="claro">Apagar aluno</button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="cartao estreito" style={{ marginInline: 0 }}>
        <h2>{alunos.length ? "Adicionar outro aluno" : "Adicione o primeiro aluno"}</h2>
        <p className="suave">Com este login, a criança vê as folhas dela e registra o tempo. A correção fica com você.</p>
        <Formulario acao={criarAluno} botao="Criar acesso">
          <label>Primeiro nome ou apelido<input name="nome" maxLength={60} autoComplete="off" required /></label>
          <label>Ano escolar<small>Opcional.</small><input name="serie" maxLength={40} autoComplete="off" /></label>
          <label>Login<small>Letras e números, sem espaços.</small><input name="login" autoCapitalize="none" autoComplete="off" required /></label>
          <label>Senha<small>Pelo menos 6 caracteres.</small><input name="senha" type="password" autoComplete="new-password" minLength={6} required /></label>
        </Formulario>
      </section>
    </>
  );
}
