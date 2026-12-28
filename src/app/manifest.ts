import type { MetadataRoute } from "next";
import { NOME_SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOME_SITE,
    short_name: NOME_SITE,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#eef2f8",
    theme_color: "#1f3d8c",
    icons: [192, 512].flatMap((n) => (["any", "maskable"] as const).map((purpose) => ({ src: `/icone-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose }))),
  };
}
