"use client";
import { useEffect, useRef } from "react";

/** Aviso depois de salvar. Recebe o foco para o leitor de tela anunciar o resultado na página nova. */
export function Confirmacao({ atencao, children }: { atencao?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return <div ref={ref} tabIndex={-1} className={`aviso ${atencao ? "atencao" : "ok"} confirmacao`}>{children}</div>;
}
