"use client";
import { useId, useState } from "react";

export function CampoSenha({ rotulo, ajuda, ...campo }: {
  rotulo: string; ajuda?: string; autoComplete: "current-password" | "new-password"; minLength?: number;
}) {
  const id = useId();
  const [visivel, setVisivel] = useState(false);
  return (
    <div>
      <label htmlFor={id}>{rotulo}</label>
      {ajuda && <small id={`${id}-ajuda`} className="ajuda">{ajuda}</small>}
      <div className="senha">
        <input id={id} name="senha" type={visivel ? "text" : "password"} autoCapitalize="none" spellCheck={false} aria-describedby={ajuda && `${id}-ajuda`} required {...campo} />
        <button type="button" className="claro" aria-label={visivel ? "Esconder a senha" : "Mostrar a senha"} onClick={() => setVisivel(!visivel)}>{visivel ? "Esconder" : "Mostrar"}</button>
      </div>
    </div>
  );
}
