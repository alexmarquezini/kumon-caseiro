import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";

export default async function Inicio() {
  const u = await exigirUsuario();
  redirect(u.papel === "responsavel" ? "/painel" : `/aluno/${u.id}`);
}
