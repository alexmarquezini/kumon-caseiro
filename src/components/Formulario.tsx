"use client";
import { startTransition, useActionState } from "react";
import type { Estado } from "@/lib/acoes";

/** Formulário com a mensagem de erro ou sucesso devolvida pelo servidor. */
export function Formulario({ acao, botao, children }: {
  acao: (e: Estado, f: FormData) => Promise<Estado>;
  botao: string;
  children: React.ReactNode;
}) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  return (
    <form
      onSubmit={(e) => {
        // Envio manual para os campos continuarem preenchidos quando há erro.
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
      action={enviar}
    >
      {children}
      {estado.erro && <p className="aviso erro" role="alert">{estado.erro}</p>}
      {estado.ok && <p className="aviso ok" role="status">{estado.ok}</p>}
      <button type="submit" disabled={enviando}>{enviando ? "Enviando..." : botao}</button>
    </form>
  );
}
