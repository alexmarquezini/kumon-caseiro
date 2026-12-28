# Folha a Folha

Site para acompanhar um plano de estudos com folhas curtas, tempo marcado e avanço por domínio.

- O responsável cria o acesso da criança, imprime as folhas em PDF, corrige com o gabarito e registra o resultado.
- A criança entra com o próprio login, baixa as folhas, usa o cronômetro e registra o tempo. Ela não vê o gabarito.
- O site diz se é hora de avançar ou o que repetir. Em Matemática, cada repetição vem com números novos.
- A trilha se adapta: assuntos com muitos erros voltam na semana seguinte, em uma folha de retomada. A cada 6 semanas, uma folha de revisão fecha o ciclo.

**Este repositório é público.** Nomes, resultados e observações ficam só no banco de dados. Não coloque dados de crianças no código.

## Publicar na Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório e, em **Project Name**, escreva `folha-a-folha`. Se já estiver em uso, escolha uma variação, mas sem "kumon": o endereço do site sai desse nome.
2. Em **Environment Variables**, crie `CODIGO_CADASTRO` com um código longo. Quem tem o código pode criar conta de responsável.
3. Publique. Depois, na aba **Storage** do projeto, crie um banco **Neon** no plano gratuito e conecte ao projeto. Isso preenche `DATABASE_URL`.
4. Em **Deployments**, publique de novo (*Redeploy*). As tabelas são criadas durante a publicação.
5. Abra `/cadastro` no endereço do site e crie a sua conta com o código.

## Rodar no computador

Precisa de Node 22 e Postgres. Copie `.env.example` para `.env.local` e preencha.

```bash
npm install
node --env-file=.env.local scripts/migrar.mjs
npm run dev
npm test
```

## Onde mudar cada coisa

| O quê | Onde |
| --- | --- |
| Limites para repetir, avançar ou retomar um assunto | `src/lib/avaliacao.ts` |
| Folhas de Matemática e metas de tempo | `src/lib/conteudo/matematica.ts` |
| Folhas de Português | `src/lib/conteudo/portugues.ts` |
| Folhas de Inglês | `src/lib/conteudo/ingles.ts` |
| Lista de assuntos | `src/lib/conteudo/assuntos.ts` |
| Questões extras das retomadas de Português e Inglês | `src/lib/conteudo/extras.ts` |
| Folhas de revisão do fim do ciclo | `src/lib/conteudo/revisao.ts` |
| Nome do site | `src/lib/site.ts` |
| Símbolo e lema | `src/lib/marca.ts` |
| Cores | variáveis no topo de `src/app/globals.css` |

A versão impressa de uma folha é recriada a partir do código. Mudar um gerador ou a ordem das questões muda as folhas de Matemática já impressas, e o gabarito delas deixa de bater. Prefira criar folhas novas. O mesmo vale para as folhas de retomada e de revisão.

O símbolo e o nome também estão desenhados nos ícones (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `public/`) e na imagem que aparece ao compartilhar o link (`src/app/opengraph-image.png`). Se o nome ou o símbolo mudar, refaça esses arquivos.
