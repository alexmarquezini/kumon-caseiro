"use client";
import { useEffect, useState } from "react";

type Contagem = { inicio: number; fim: number | null };

const minutosDe = (c: Contagem) => Math.max(1, Math.round((c.fim! - c.inicio) / 60000));

function ler(chave: string): Contagem | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) ?? "null");
    // Versões antigas do site guardavam só o início.
    if (typeof salvo === "number") return { inicio: salvo, fim: null };
    return typeof salvo?.inicio === "number" ? { inicio: salvo.inicio, fim: salvo.fim ?? null } : null;
  } catch {
    return null;
  }
}

/** A contagem fica guardada no aparelho: recarregar a página ou bloquear a tela não perde o tempo. */
export function Cronometro({ chave, aoParar }: { chave: string; aoParar: (minutos: number | null) => void }) {
  const [contagem, setContagem] = useState<Contagem | null>(null);
  const [agora, setAgora] = useState(0);
  const rodando = contagem !== null && contagem.fim === null;

  useEffect(() => {
    const salvo = ler(chave);
    if (!salvo) return;
    setContagem(salvo);
    setAgora(Date.now());
    if (salvo.fim) aoParar(minutosDe(salvo));
    // Só na abertura da folha: aoParar muda a cada desenho da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
  useEffect(() => {
    if (!rodando) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [rodando]);

  const mudar = (c: Contagem) => {
    localStorage.setItem(chave, JSON.stringify(c));
    setContagem(c);
    setAgora(Date.now());
    aoParar(c.fim ? minutosDe(c) : null);
  };
  const segundos = contagem ? Math.max(0, Math.floor(((contagem.fim ?? agora) - contagem.inicio) / 1000)) : 0;

  return (
    <div className="cronometro">
      <span role="timer" aria-label="Tempo na folha">{String(Math.floor(segundos / 60)).padStart(2, "0")}:{String(segundos % 60).padStart(2, "0")}</span>
      {!contagem && <button type="button" onClick={() => mudar({ inicio: Date.now(), fim: null })}>Começar a contar</button>}
      {rodando && <button type="button" onClick={() => mudar({ ...contagem, fim: Date.now() })}>Terminei</button>}
      {contagem?.fim && <button type="button" className="claro" onClick={() => mudar({ ...contagem, fim: null })}>Ainda não terminei</button>}
      <span role="status" className="suave">
        {rodando && "Contando. Pode bloquear a tela, o tempo não se perde."}
        {contagem?.fim && "Tempo anotado. Agora é só salvar."}
      </span>
    </div>
  );
}
