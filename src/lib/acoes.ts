"use server";
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { planejar } from "./adaptacao";
import { situacao, decidirSemana } from "./avaliacao";
import { consultar, tentativasDe } from "./banco";
import { acharFolha, acharSemana, folhasDaSemana, materias, type Materia } from "./conteudo";
import { idRetomada } from "./conteudo/retomada";
import { passouDoLimite } from "./limite";
import { conferirSenha, gerarHash, HASH_FALSO } from "./senha";
import { abrirSessao, exigirAcesso, exigirResponsavel, fecharSessao } from "./sessao";
import { dataValida, hoje } from "./site";

export type Estado = { erro?: string; ok?: string };

const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "").replaceAll("\0", "").trim(); // o Postgres recusa o caractere nulo
const ehRepetido = (e: unknown) => (e as { code?: string }).code === "23505";
const LOGIN = /^[a-z0-9._@+-]{3,80}$/;
const TENTATIVAS_LOGIN = 5;
// Por endereço de rede, a cada 15 minutos. A folga no login é para uma família ou escola na mesma internet.
const MAXIMO_ENTRAR = 30;
const MAXIMO_CADASTRAR = 10;
const MUITAS_TENTATIVAS = "Muitas tentativas seguidas. Espere 15 minutos e tente de novo.";

function validarConta(nome: string, login: string, senha: string, minimo: number) {
  if (!nome || nome.length > 60) return "Escreva um nome com até 60 letras.";
  if (!LOGIN.test(login)) return "O login precisa de 3 ou mais letras ou números, sem espaços nem acentos.";
  if (senha.length < minimo || senha.length > 200) return `A senha precisa de pelo menos ${minimo} caracteres.`;
}

export async function entrar(_: Estado, f: FormData): Promise<Estado> {
  const login = texto(f, "login").toLowerCase();
  const senha = String(f.get("senha") ?? "");
  if (await passouDoLimite("entrar", MAXIMO_ENTRAR)) return { erro: MUITAS_TENTATIVAS };
  // Conta a tentativa antes de conferir a senha, para pedidos simultâneos não escaparem do limite.
  const [u] = await consultar<{ id: number; senha_hash: string }>(
    `UPDATE usuarios SET
       falhas = CASE WHEN falhas >= $2 THEN 1 ELSE falhas + 1 END,
       bloqueado_ate = CASE WHEN falhas + 1 = $2 THEN now() + interval '5 minutes' END
     WHERE login = $1 AND (bloqueado_ate IS NULL OR bloqueado_ate < now())
     RETURNING id, senha_hash`, [login, TENTATIVAS_LOGIN]);
  // Sem conta, confere contra um hash falso: o tempo de resposta não revela quais logins existem.
  const confere = await conferirSenha(senha, u?.senha_hash ?? HASH_FALSO);
  if (!u || !confere)
    return { erro: "Login ou senha não conferem. Depois de 5 erros, a conta espera 5 minutos." };
  await consultar("UPDATE usuarios SET falhas = 0, bloqueado_ate = NULL WHERE id = $1", [u.id]);
  await abrirSessao(u.id);
  redirect("/");
}

export async function cadastrar(_: Estado, f: FormData): Promise<Estado> {
  const esperado = process.env.CODIGO_CADASTRO;
  if (!esperado) return { erro: "O cadastro está fechado: falta definir CODIGO_CADASTRO no servidor." };
  if (await passouDoLimite("cadastrar", MAXIMO_CADASTRAR)) return { erro: MUITAS_TENTATIVAS };
  const h = (t: string) => createHash("sha256").update(t).digest();
  if (!timingSafeEqual(h(texto(f, "codigo")), h(esperado.trim()))) return { erro: "Código de convite incorreto." };

  const nome = texto(f, "nome");
  const login = texto(f, "login").toLowerCase();
  const senha = String(f.get("senha") ?? "");
  const erro = validarConta(nome, login, senha, 8);
  if (erro) return { erro };
  let id: number;
  try {
    [{ id }] = await consultar<{ id: number }>(
      "INSERT INTO usuarios (papel, nome, login, senha_hash) VALUES ('responsavel', $1, $2, $3) RETURNING id",
      [nome, login, await gerarHash(senha)]);
  } catch (e) {
    if (ehRepetido(e)) return { erro: "Este login já está em uso. Escolha outro." };
    throw e;
  }
  await abrirSessao(id);
  redirect("/painel");
}

export async function sair() {
  await fecharSessao();
  redirect("/entrar");
}

export async function criarAluno(_: Estado, f: FormData): Promise<Estado> {
  const responsavel = await exigirResponsavel();
  const nome = texto(f, "nome");
  const login = texto(f, "login").toLowerCase();
  const senha = String(f.get("senha") ?? "");
  const serie = texto(f, "serie").slice(0, 40) || null;
  const erro = validarConta(nome, login, senha, 6);
  if (erro) return { erro };
  try {
    await consultar(
      "INSERT INTO usuarios (papel, nome, login, senha_hash, responsavel_id, serie) VALUES ('aluno', $1, $2, $3, $4, $5)",
      [nome, login, await gerarHash(senha), responsavel.id, serie]);
  } catch (e) {
    if (ehRepetido(e)) return { erro: "Este login já está em uso. Escolha outro." };
    throw e;
  }
  revalidatePath("/painel");
  return { ok: `Conta de ${nome} criada.` };
}

export async function trocarSenhaAluno(_: Estado, f: FormData): Promise<Estado> {
  const { aluno, ehResponsavel } = await exigirAcesso(texto(f, "aluno"));
  if (!ehResponsavel) return { erro: "Só o responsável troca a senha." };
  const senha = String(f.get("senha") ?? "");
  if (senha.length < 6 || senha.length > 200) return { erro: "A senha precisa de pelo menos 6 caracteres." };
  await consultar("UPDATE usuarios SET senha_hash = $2, falhas = 0, bloqueado_ate = NULL WHERE id = $1", [aluno.id, await gerarHash(senha)]);
  await consultar("DELETE FROM sessoes WHERE usuario_id = $1", [aluno.id]);
  return { ok: "Senha trocada." };
}

export async function excluirAluno(f: FormData) {
  const { aluno, ehResponsavel } = await exigirAcesso(texto(f, "aluno"));
  if (ehResponsavel && f.get("confirmo") === "sim") await consultar("DELETE FROM usuarios WHERE id = $1", [aluno.id]);
  redirect("/painel");
}

export async function registrar(_: Estado, f: FormData): Promise<Estado> {
  const { aluno, ehResponsavel } = await exigirAcesso(texto(f, "aluno"));
  const folha = acharFolha(texto(f, "folha"), aluno.retomadas);
  if (!folha) return { erro: "Folha não encontrada." };

  const data = texto(f, "data");
  if (!dataValida(data) || data > hoje()) return { erro: "Informe uma data válida, até hoje." };
  const minutos = Number(texto(f, "minutos"));
  if (!Number.isInteger(minutos) || minutos < 1 || minutos > 600) return { erro: "Informe o tempo em minutos, de 1 a 600." };

  // O aluno registra o tempo; quem corrige é o responsável.
  let acertos: number | null = null;
  let erradas: number[] = [];
  if (ehResponsavel) {
    acertos = texto(f, "acertos") === "" ? NaN : Number(texto(f, "acertos"));
    if (!Number.isInteger(acertos) || acertos < 0 || acertos > folha.total) return { erro: `Informe os acertos, de 0 a ${folha.total}.` };
    erradas = [...new Set(f.getAll("erradas").map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= folha.total).sort((a, b) => a - b);
    if (erradas.length > folha.total - acertos) return { erro: "Há mais questões marcadas como erradas do que o número de erros." };
  }

  // A versão vem da página aberta: um segundo envio do mesmo formulário corrige o registro em vez de criar outro.
  const versao = Number(texto(f, "versao"));
  const { proximaVersao, tentativas } = situacao(folha, await tentativasDe(aluno.id));
  if (!Number.isInteger(versao) || versao < 1 || versao > proximaVersao) return { erro: "Esta página está desatualizada. Recarregue e tente de novo." };
  if (!ehResponsavel && tentativas.some((t) => t.versao === versao && t.acertos !== null))
    return { erro: "Esta folha já foi corrigida. Recarregue a página." };

  // O WHERE repete a regra do aluno no banco: uma correção salva neste mesmo instante não é apagada.
  const salvas = await consultar(
    `INSERT INTO tentativas (aluno_id, folha_id, versao, data, minutos, acertos, total, erradas, observacao)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (aluno_id, folha_id, versao) DO UPDATE SET
       data = excluded.data, minutos = excluded.minutos, acertos = excluded.acertos, erradas = excluded.erradas, observacao = excluded.observacao
     WHERE $10 OR tentativas.acertos IS NULL
     RETURNING id`,
    [aluno.id, folha.id, versao, data, minutos, acertos, folha.total, erradas, texto(f, "observacao").slice(0, 1000) || null, ehResponsavel]);
  if (!salvas.length) return { erro: "Esta folha já foi corrigida. Recarregue a página." };
  revalidatePath(`/aluno/${aluno.id}`, "layout");
  redirect(`/aluno/${aluno.id}?salvo=${folha.id}`);
}

export async function apagarTentativa(f: FormData) {
  const { aluno, ehResponsavel } = await exigirAcesso(texto(f, "aluno"));
  // Comparado como texto: um id inválido só não encontra nada.
  if (ehResponsavel) await consultar("DELETE FROM tentativas WHERE id::text = $1 AND aluno_id = $2", [texto(f, "tentativa"), aluno.id]);
  revalidatePath(`/aluno/${aluno.id}/progresso`);
}

/** Muda de semana. A semana de origem vai no pedido para um clique duplo não pular duas. */
export async function mudarSemana(f: FormData) {
  const { aluno, ehResponsavel } = await exigirAcesso(texto(f, "aluno"));
  const materia = texto(f, "materia") as Materia;
  const de = Number(f.get("de"));
  const para = Number(f.get("para"));
  const semana = materias.includes(materia) ? acharSemana(materia, de) : undefined;
  if (ehResponsavel && semana && acharSemana(materia, para) && Math.abs(para - de) === 1) {
    const todas = await tentativasDe(aluno.id);
    const manual = para < de || decidirSemana(folhasDaSemana(materia, de, aluno.retomadas).map((x) => situacao(x, todas))) !== "avancar";
    const coluna = `semana_${materia}`; // materia já foi conferida contra a lista fixa
    const voltam = para > de ? planejar(materia, para, todas, aluno.retomadas).retomar.map((a) => a.id) : [];
    // Tudo em um comando só: ou muda a semana com a retomada dela, ou nada muda. Uma retomada já criada não é trocada, porque pode estar impressa.
    await consultar(
      `WITH mudou AS (UPDATE usuarios SET ${coluna} = $3 WHERE id = $1 AND ${coluna} = $2 RETURNING id),
       retomada AS (
         INSERT INTO retomadas (aluno_id, folha_id, assuntos)
         SELECT id, $6, $7::text[] FROM mudou WHERE cardinality($7::text[]) > 0
         ON CONFLICT DO NOTHING)
       INSERT INTO avancos (aluno_id, materia, de_semana, para_semana, manual) SELECT id, $4, $2, $3, $5 FROM mudou`,
      [aluno.id, de, para, materia, manual, idRetomada(materia, para), voltam]);
  }
  revalidatePath(`/aluno/${aluno.id}`);
  revalidatePath("/painel");
}
