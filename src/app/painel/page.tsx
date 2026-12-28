import type { Metadata } from "next";
import Link from "next/link";
import { CampoSenha } from "@/components/CampoSenha";
import { Formulario } from "@/components/Formulario";
import { Medidor } from "@/components/Medidor";
import { Pendencias } from "@/components/semana/Pendencias";
import { criarAluno, excluirAluno, trocarSenhaAluno } from "@/lib/acoes";
import { alunosDe, tentativasDe, type Aluno } from "@/lib/banco";
import { etapa, materias, nomeMateria } from "@/lib/conteudo";
import { dataRelativa, itensDaSemana, ritmo } from "@/lib/semana";
import { exigirResponsavel } from "@/lib/sessao";
import { hoje } from "@/lib/site";

export const metadata: Metadata = { title: "Alunos" };

export default async function Painel() {
  const u = await exigirResponsavel();
  const alunos = await alunosDe(u.id);
  return (
    <>
      <h1>{alunos.length ? "Alunos" : `Boas-vindas, ${u.nome}`}</h1>
      {alunos.map((a) => <CartaoAluno key={a.id} aluno={a} />)}
      {alunos.length ? (
        <details className="cartao">
          <summary>Adicionar outro aluno</summary>
          <NovoAluno />
        </details>
      ) : (
        <section className="cartao">
          <h2>Adicione o primeiro aluno</h2>
          <NovoAluno />
        </section>
      )}
    </>
  );
}

async function CartaoAluno({ aluno }: { aluno: Aluno }) {
  const tentativas = await tentativasDe(aluno.id);
  const itens = itensDaSemana(aluno, tentativas);
  const { folhas, ultima } = ritmo(tentativas, hoje());
  return (
    <section className="cartao" aria-labelledby={`aluno-${aluno.id}`}>
      <h2 id={`aluno-${aluno.id}`}>{aluno.nome}</h2>
      <p className="suave">
        {aluno.serie && `${aluno.serie}. `}
        {ultima ? `Última folha: ${dataRelativa(ultima, hoje())}. ${folhas} nos últimos 7 dias.` : "Ainda não registrou nenhuma folha."}
      </p>
      <Pendencias aluno={aluno} itens={itens} tentativas={tentativas} />
      <dl className="resumo">
        {materias.map((m) => {
          const s = itens.filter((i) => i.folha.materia === m).map((i) => i.s);
          const passaram = s.filter((x) => x.concluida).length;
          return <div key={m}><dt>{nomeMateria[m]}, {etapa(aluno.semanas[m]).nome}</dt><dd><Medidor feitas={passaram} total={s.length} texto={`${passaram} de ${s.length} passaram`} /></dd></div>;
        })}
      </dl>
      <div className="acoes">
        <Link className="botao claro" href={`/aluno/${aluno.id}`}>Ver a semana</Link>
        <Link className="botao claro" href={`/aluno/${aluno.id}/progresso`}>Ver o progresso</Link>
      </div>
      <Acesso aluno={aluno} />
    </section>
  );
}

function Acesso({ aluno }: { aluno: Aluno }) {
  return (
    <details className="acesso">
      <summary>Login e senha de {aluno.nome}</summary>
      <p>Login: <strong>{aluno.login}</strong></p>
      <Formulario acao={trocarSenhaAluno} botao="Trocar senha">
        <input type="hidden" name="aluno" value={aluno.id} />
        <CampoSenha rotulo="Nova senha" ajuda="Pelo menos 6 caracteres." autoComplete="new-password" minLength={6} />
      </Formulario>
      <details>
        <summary>Apagar aluno</summary>
        <form action={excluirAluno}>
          <input type="hidden" name="aluno" value={aluno.id} />
          <label className="marcar"><input type="checkbox" name="confirmo" value="sim" required /> Quero apagar {aluno.nome} e todos os registros. Não dá para desfazer.</label>
          <button type="submit" className="perigo">Apagar aluno</button>
        </form>
      </details>
    </details>
  );
}

function NovoAluno() {
  return (
    <div className="formulario-curto">
      <p className="suave">Com este login, a criança vê as folhas dela e registra o tempo. A correção fica com você.</p>
      <Formulario acao={criarAluno} botao="Criar acesso">
        <label>Primeiro nome ou apelido<input name="nome" maxLength={60} autoComplete="off" required /></label>
        <label>Ano escolar<small>Opcional.</small><input name="serie" maxLength={40} autoComplete="off" /></label>
        <label>Login<small>Letras e números, sem espaços.</small><input name="login" autoCapitalize="none" autoComplete="off" required /></label>
        <CampoSenha rotulo="Senha" ajuda="Pelo menos 6 caracteres." autoComplete="new-password" minLength={6} />
      </Formulario>
    </div>
  );
}
