"use client";
import { useEffect, useState } from "react";
import { registrar } from "@/lib/acoes";
import { Formula } from "./Formula";
import { Formulario } from "./Formulario";

type Props = {
  aluno: number; folha: string; versao: number; total: number;
  data: string; minutos: number | null; observacao: string;
  /** Presente só para quem corrige. */
  respostas: string[] | null;
};

export function Registro({ aluno, folha, versao, total, data, minutos: inicial, observacao, respostas }: Props) {
  const [minutos, setMinutos] = useState(inicial?.toString() ?? "");
  const [erradas, setErradas] = useState<number[]>([]);
  const [acertos, setAcertos] = useState("");

  const marcar = (n: number, errada: boolean) => {
    const novas = errada ? [...erradas, n] : erradas.filter((e) => e !== n);
    setErradas(novas);
    setAcertos(String(total - novas.length));
  };

  return (
    <>
      {!respostas && inicial === null && <Cronometro chave={`cronometro:${aluno}:${folha}:${versao}`} aoParar={(m) => setMinutos(String(m))} />}
      <section className="cartao">
        <h2>{respostas ? "Resultado" : "Quando terminar"}</h2>
        <Formulario acao={registrar} botao={respostas ? "Salvar resultado" : "Salvar tempo"}>
          <input type="hidden" name="aluno" value={aluno} />
          <input type="hidden" name="folha" value={folha} />
          <input type="hidden" name="versao" value={versao} />
          <div className="campos">
            <label>Data<input type="date" name="data" defaultValue={data} required /></label>
            <label>Minutos na folha<input type="number" name="minutos" inputMode="numeric" min={1} max={600} value={minutos} onChange={(e) => setMinutos(e.target.value)} required /></label>
            {respostas && (
              <label>Acertos, de {total}<input type="number" name="acertos" inputMode="numeric" min={0} max={total} value={acertos} onChange={(e) => { setAcertos(e.target.value); setErradas([]); }} required /></label>
            )}
          </div>
          <p className="menor suave" style={{ marginTop: ".5rem" }}>Conte só o tempo da folha de papel, sem os aplicativos.</p>
          {respostas && (
            <>
              <h3 style={{ marginTop: "1.25rem" }}>Gabarito</h3>
              <p className="suave menor">Marque as questões erradas e os acertos são contados sozinhos. Tudo certo? <button type="button" className="link" style={{ minHeight: 0 }} onClick={() => { setErradas([]); setAcertos(String(total)); }}>Acertou todas</button></p>
              <div className={`correcao ${respostas.some((r) => r.length > 26) ? "longa" : ""}`}>
                {respostas.map((r, i) => (
                  <label key={i}>
                    <input type="checkbox" name="erradas" value={i + 1} aria-label={`Questão ${i + 1} errada`} checked={erradas.includes(i + 1)} onChange={(e) => marcar(i + 1, e.target.checked)} />
                    <span>{i + 1})</span>
                    <span><Formula>{r}</Formula></span>
                  </label>
                ))}
              </div>
            </>
          )}
          <label>Observações<small>Opcional. Onde travou? Como estava o humor?</small><textarea name="observacao" rows={2} maxLength={1000} defaultValue={observacao} /></label>
        </Formulario>
      </section>
    </>
  );
}

/** O início fica guardado no aparelho: recarregar a página ou bloquear a tela não perde a contagem. */
function Cronometro({ chave, aoParar }: { chave: string; aoParar: (minutos: number) => void }) {
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(0);

  useEffect(() => {
    const salvo = Number(localStorage.getItem(chave));
    if (salvo) { setInicio(salvo); setAgora(Date.now()); }
  }, [chave]);
  useEffect(() => {
    if (inicio === null) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [inicio]);

  const segundos = inicio === null ? 0 : Math.max(0, Math.floor((agora - inicio) / 1000));
  const comecar = () => {
    const t = Date.now();
    localStorage.setItem(chave, String(t));
    setInicio(t);
    setAgora(t);
  };
  const parar = () => {
    localStorage.removeItem(chave);
    aoParar(Math.max(1, Math.round((Date.now() - inicio!) / 60000)));
    setInicio(null);
  };
  return (
    <section className="cartao cronometro">
      <output aria-label="Tempo">{String(Math.floor(segundos / 60)).padStart(2, "0")}:{String(segundos % 60).padStart(2, "0")}</output>
      {inicio === null ? <button type="button" onClick={comecar}>Começar</button> : <button type="button" onClick={parar}>Terminei</button>}
      <span className="suave">Travou mais de 1 minuto? Circule e siga em frente.</span>
    </section>
  );
}
