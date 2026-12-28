import type { Metadata } from "next";
import { Selo } from "@/components/Selo";
import { LIMITES, type Situacao } from "@/lib/avaliacao";
import { exigirUsuario } from "@/lib/sessao";

export const metadata: Metadata = { title: "Ajuda" };

const p = (n: number) => `${n * 100}%`;

export default async function ComoFunciona() {
  return (await exigirUsuario()).papel === "aluno" ? <AjudaAluno /> : <AjudaResponsavel />;
}

function Selos({ itens, paraAluno }: { itens: [Situacao["estado"], string][]; paraAluno?: boolean }) {
  return (
    <dl className="selos">
      {itens.map(([estado, texto]) => <div key={estado}><dt><Selo estado={estado} paraAluno={paraAluno} /></dt><dd>{texto}</dd></div>)}
    </dl>
  );
}

function AjudaAluno() {
  return (
    <>
      <h1>Ajuda</h1>
      <section className="cartao">
        <h2>Como fazer uma folha</h2>
        <ol>
          <li>Na página Semana, toque em “Fazer esta folha”.</li>
          <li>Abra a folha e imprima, ou responda no caderno.</li>
          <li>Toque em “Começar a contar” e resolva. Travou por mais de 1 minuto? Circule e siga em frente.</li>
          <li>Toque em “Terminei”, salve o tempo e entregue a folha.</li>
        </ol>
      </section>
      <section className="cartao">
        <h2>O que cada aviso quer dizer</h2>
        <Selos paraAluno itens={[
          ["a-fazer", "Você ainda não fez esta folha."],
          ["corrigir", "Você já fez. Falta alguém corrigir."],
          ["dominou", "Você acertou quase tudo. Muito bem!"],
          ["passou", "Você passou. Com treino, vai ficar mais rápido."],
          ["repetir", "Faltou pouco. Tente mais uma vez."],
          ["reforcar", "Peça para alguém explicar e depois faça de novo."],
          ["travou", "Faça junto com quem te acompanha."],
        ]} />
      </section>
    </>
  );
}

function AjudaResponsavel() {
  return (
    <>
      <h1>Ajuda</h1>
      <section className="cartao">
        <h2>A rotina</h2>
        <ol>
          <li>Imprima as folhas da semana. Cada uma leva de 5 a 20 minutos.</li>
          <li>A criança resolve no papel e marca o tempo com o cronômetro, no login dela.</li>
          <li>Corrija no mesmo dia. A folha aparece em “Agora”, com o botão Corrigir. O que errou, ela refaz na hora, até ficar 100%.</li>
          <li>Registre os acertos da primeira tentativa, sem contar o que foi refeito.</li>
        </ol>
      </section>
      <section className="cartao">
        <h2>Repetir ou evoluir</h2>
        <p>Cada folha é avaliada sozinha. A semana avança quando todas passam, e só se repete o que faltou. Cada matéria avança separadamente.</p>
        <Selos itens={[
          ["dominou", "90% de acertos ou mais, dentro da meta de tempo."],
          ["passou", "90% ou mais, com até uma vez e meia o tempo da meta."],
          ["repetir", `De ${p(LIMITES.reforco)} a 89% de acertos, ou tempo acima desse limite.`],
          ["reforcar", `Menos de ${p(LIMITES.reforco)}. Explique a ideia antes de tentar de novo.`],
          ["travou", `${LIMITES.tentativasAntesDeMudar} tentativas sem passar. Repetir mais não vai ajudar.`],
        ]} />
        <p>Na repetição, Matemática traz números novos, Inglês muda a ordem das questões e Português traz a mesma folha.</p>
        <p>Em Português e Inglês o tempo não impede o avanço. Na interpretação de texto, 4 acertos em 5 já passam.</p>
        <p className="suave">Estes limites são uma escolha deste site. O Kumon olha tempo e acertos juntos, mas não publica um corte exato.</p>
      </section>
    </>
  );
}
