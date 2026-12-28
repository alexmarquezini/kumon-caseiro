"use client";
import { useState } from "react";
import { registrar } from "@/lib/acoes";
import { explicar } from "@/lib/avaliacao";
import type { Folha } from "@/lib/conteudo";
import { Cronometro } from "./Cronometro";
import { Formula } from "./Formula";
import { Formulario } from "./Formulario";
import { Selo } from "./Selo";

type Props = {
  aluno: number; versao: number;
  folha: Pick<Folha, "id" | "total" | "meta" | "precisaoMinima" | "tempoConta" | "diagnostica">;
  data: string; minutos: number | null; observacao: string;
};

function Ocultos({ aluno, folha, versao }: Pick<Props, "aluno" | "folha" | "versao">) {
  return (
    <>
      <input type="hidden" name="aluno" value={aluno} />
      <input type="hidden" name="folha" value={folha.id} />
      <input type="hidden" name="versao" value={versao} />
    </>
  );
}

const CampoMinutos = ({ valor, mudar }: { valor: string; mudar: (v: string) => void }) => (
  <label>Minutos na folha<input type="number" name="minutos" inputMode="numeric" min={1} max={600} value={valor} onChange={(e) => mudar(e.target.value)} required /></label>
);

/** Passos 2 e 3 da criança: marcar o tempo e entregar. */
export function RegistroAluno(props: Props) {
  const { aluno, folha, versao, data, observacao } = props;
  const [minutos, setMinutos] = useState(props.minutos?.toString() ?? "");
  const entregue = props.minutos !== null;
  const meta = folha.tempoConta
    ? `Meta: de ${folha.meta[0]} a ${folha.meta[1]} minutos.`
    : `Costuma levar de ${folha.meta[0]} a ${folha.meta[1]} minutos. Aqui o tempo não impede de passar.`;
  return (
    <>
      {!entregue && (
        <li className="cartao">
          <h2>Resolva no papel</h2>
          <p>{meta} Travou por mais de 1 minuto? Circule a questão e siga em frente.</p>
          <Cronometro chave={`cronometro:${aluno}:${folha.id}:${versao}`} aoParar={(m) => setMinutos(m === null ? "" : String(m))} />
        </li>
      )}
      <li className="cartao">
        <h2>{entregue ? "Folha entregue" : "Salve o tempo e entregue"}</h2>
        <p>{entregue ? "Ela está esperando a correção. Se anotou algo errado, dá para mudar aqui." : "Depois de salvar, entregue a folha para quem vai corrigir."}</p>
        <Formulario acao={registrar} botao={entregue ? "Salvar mudança" : "Salvar tempo"}>
          <Ocultos {...props} />
          <div className="campos">
            <CampoMinutos valor={minutos} mudar={setMinutos} />
            <label>Dia em que fez<input type="date" name="data" defaultValue={data} required /></label>
          </div>
          <label>Quer contar algo?<small>Opcional. O que foi difícil?</small><textarea name="observacao" rows={2} maxLength={1000} defaultValue={observacao} /></label>
        </Formulario>
      </li>
    </>
  );
}

/** Correção do responsável, com o resultado à vista antes de salvar. */
export function RegistroResponsavel(props: Props & { respostas: string[] }) {
  const { folha, data, observacao, respostas } = props;
  const [minutos, setMinutos] = useState(props.minutos?.toString() ?? "");
  const [erradas, setErradas] = useState<number[]>([]);
  const [acertos, setAcertos] = useState("");

  const marcar = (novas: number[]) => {
    setErradas(novas);
    setAcertos(String(folha.total - novas.length));
  };
  const n = Number(acertos);
  const previa = acertos !== "" && Number.isInteger(n) && n >= 0 && n <= folha.total && Number(minutos) >= 1
    ? explicar(folha, { acertos: n, total: folha.total, minutos: Number(minutos) }) : null;

  return (
    <section className="cartao">
      <h2>Resultado</h2>
      <Formulario acao={registrar} botao="Salvar resultado">
        <Ocultos {...props} />
        <div className="campos">
          <label>Dia em que fez<input type="date" name="data" defaultValue={data} required /></label>
          <CampoMinutos valor={minutos} mudar={setMinutos} />
          <label>Acertos, de {folha.total}<input type="number" name="acertos" inputMode="numeric" min={0} max={folha.total} value={acertos} onChange={(e) => { setAcertos(e.target.value); setErradas([]); }} required /></label>
        </div>
        <p className="menor suave dica-campo">Conte só o tempo da folha de papel, sem os aplicativos, e os acertos da primeira tentativa.</p>
        <fieldset>
          <legend>Marque as questões erradas</legend>
          <p className="suave menor">Os acertos são contados sozinhos. É pelas questões marcadas que o site sabe quais assuntos trazer de volta.</p>
          <button type="button" className="claro" onClick={() => marcar([])}>Acertou todas</button>
          <div className={`correcao ${respostas.some((r) => r.length > 26) ? "longa" : ""}`}>
            {respostas.map((r, i) => (
              <label key={i}>
                <input type="checkbox" name="erradas" value={i + 1} checked={erradas.includes(i + 1)} onChange={(e) => marcar(e.target.checked ? [...erradas, i + 1] : erradas.filter((x) => x !== i + 1))} />
                <span>{i + 1})</span>
                <span><Formula>{r}</Formula></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label>Observações<small>Opcional. Onde travou? A criança também lê o que você escrever aqui.</small><textarea name="observacao" rows={2} maxLength={1000} defaultValue={observacao} /></label>
        <div className="previa" role="status">
          {previa
            ? <><Selo estado={previa.resultado} /> <span><strong>{n} de {folha.total} em {minutos} min.</strong> {previa.frase}</span></>
            : <span className="suave">Preencha o tempo e os acertos para ver o resultado antes de salvar.</span>}
        </div>
      </Formulario>
    </section>
  );
}
