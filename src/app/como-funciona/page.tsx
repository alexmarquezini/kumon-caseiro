import { Selo } from "@/components/Selo";
import { LIMITES } from "@/lib/avaliacao";
import { exigirUsuario } from "@/lib/sessao";

const p = (n: number) => `${n * 100}%`;

export default async function ComoFunciona() {
  await exigirUsuario();
  return (
    <>
      <h1>Como funciona</h1>
      <section className="cartao">
        <h2>A rotina</h2>
        <ol>
          <li>Imprima as folhas da semana. São de 10 a 20 minutos por dia.</li>
          <li>Resolva no papel, com o relógio à vista. Travou por mais de 1 minuto? Circule e siga em frente.</li>
          <li>Corrija no mesmo dia. O que errou, refaça na hora, até ficar 100%.</li>
          <li>Registre o tempo e os acertos da primeira tentativa, sem contar o que foi refeito.</li>
        </ol>
      </section>
      <section className="cartao">
        <h2>Repetir ou evoluir</h2>
        <p>Cada folha é avaliada sozinha. A semana avança quando todas passam, e só se repete o que faltou. Matemática e Português avançam separadamente.</p>
        <div className="rolagem">
          <table>
            <thead><tr><th>Avaliação</th><th>Quando acontece</th></tr></thead>
            <tbody>
              <tr><td><Selo estado="dominou" /></td><td>90% de acertos ou mais, dentro da meta de tempo.</td></tr>
              <tr><td><Selo estado="passou" /></td><td>90% ou mais, com até uma vez e meia o tempo da meta.</td></tr>
              <tr><td><Selo estado="repetir" /></td><td>De {p(LIMITES.reforco)} a 89% de acertos, ou tempo acima desse limite.</td></tr>
              <tr><td><Selo estado="reforcar" /></td><td>Menos de {p(LIMITES.reforco)}. Explique a ideia antes de tentar de novo.</td></tr>
              <tr><td><Selo estado="travou" /></td><td>{LIMITES.tentativasAntesDeMudar} tentativas sem passar. Repetir mais não vai ajudar.</td></tr>
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: ".75rem" }}>Em Português o tempo não impede o avanço. Na interpretação de texto, 4 acertos em 5 já passam.</p>
        <p className="suave">Estes limites são uma escolha deste site. O Kumon olha tempo e acertos juntos, mas não publica um corte exato.</p>
      </section>
    </>
  );
}
