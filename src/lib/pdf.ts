import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { nomeCompleto, nomeMateria, type Bloco, type Folha } from "./conteudo";
import { lerMarcacao } from "./marcacao";
import { FOLHA, HASTE } from "./marca";
import { NOME_SITE } from "./site";

const A4: [number, number] = [595.28, 841.89];
const MARGEM = 46;
const LARGURA = A4[0] - 2 * MARGEM;
const TINTA = rgb(0.1, 0.13, 0.2);
const SUAVE = rgb(0.4, 0.44, 0.52);
const LINHA = rgb(0.72, 0.76, 0.83);
const AZUL = rgb(0.122, 0.239, 0.549);
const VERDE = rgb(0.184, 0.62, 0.345);

type Fontes = { normal: PDFFont; negrito: PDFFont };
export type Pedido = { folha: Folha; versao: number };

/** Troca o que a fonte padrão do PDF não sabe desenhar, para um nome incomum não derrubar a folha. */
function imprimivel(fonte: PDFFont, t: string) {
  const aceitos = new Set(fonte.getCharacterSet());
  return [...t].map((c) => (aceitos.has(c.codePointAt(0)!) ? c : "?")).join("");
}

class Escritor {
  pagina!: PDFPage;
  y = 0;
  private paginas: PDFPage[] = [];
  constructor(private doc: PDFDocument, private f: Fontes, private rodape: string) {
    this.novaPagina();
  }

  novaPagina() {
    this.pagina = this.doc.addPage(A4);
    this.paginas.push(this.pagina);
    this.y = A4[1] - MARGEM;
  }
  garantir(altura: number) {
    if (this.y - altura < MARGEM + 16) this.novaPagina();
  }
  finalizar() {
    this.paginas.forEach((p, i) =>
      p.drawText(`${this.rodape}  ·  página ${i + 1} de ${this.paginas.length}`, { x: MARGEM, y: 26, size: 8, font: this.f.normal, color: SUAVE }));
  }

  largura(t: string, tam: number, fonte = this.f.normal) {
    return lerMarcacao(t).reduce(
      (l, p) => l + (p.tipo === "texto" ? fonte.widthOfTextAtSize(p.valor, tam) : this.larguraFracao(p.n, p.d, tam, fonte)), 0);
  }
  private larguraFracao(n: string, d: string, tam: number, fonte: PDFFont) {
    return Math.max(...[n, d].map((v) => (v === "?" ? tam * 1.35 : fonte.widthOfTextAtSize(v, tam * 0.9)))) + 6;
  }

  /** Escreve uma linha com frações empilhadas e devolve o x final. */
  linha(t: string, x: number, y: number, tam: number, fonte = this.f.normal, cor = TINTA) {
    for (const p of lerMarcacao(t)) {
      if (p.tipo === "texto") {
        this.pagina.drawText(p.valor, { x, y, size: tam, font: fonte, color: cor });
        x += fonte.widthOfTextAtSize(p.valor, tam);
        continue;
      }
      const l = this.larguraFracao(p.n, p.d, tam, fonte);
      const meio = y + tam * 0.33;
      this.pagina.drawLine({ start: { x: x + 1, y: meio }, end: { x: x + l - 1, y: meio }, thickness: 0.9, color: cor });
      for (const [v, base] of [[p.n, meio + 4], [p.d, meio - tam * 0.86]] as const) {
        if (v === "?") {
          const lado = tam * 1.2;
          this.pagina.drawRectangle({ x: x + (l - lado) / 2, y: v === p.n && base > meio ? meio + 3 : meio - lado - 3, width: lado, height: lado, borderColor: SUAVE, borderWidth: 0.8 });
        } else {
          const lv = fonte.widthOfTextAtSize(v, tam * 0.9);
          this.pagina.drawText(v, { x: x + (l - lv) / 2, y: base, size: tam * 0.9, font: fonte, color: cor });
        }
      }
      x += l;
    }
    return x;
  }

  quebrar(t: string, max: number, tam: number, fonte = this.f.normal) {
    const linhas: string[] = [];
    let atual = "";
    for (const palavra of t.split(" ")) {
      const tentativa = atual ? `${atual} ${palavra}` : palavra;
      if (atual && this.largura(tentativa, tam, fonte) > max) {
        linhas.push(atual);
        atual = palavra;
      } else atual = tentativa;
    }
    return [...linhas, atual];
  }

  paragrafo(t: string, tam: number, { x = MARGEM, max = LARGURA, fonte = this.f.normal, cor = TINTA, entre = 1.4 } = {}) {
    const passo = tam * (t.includes("{") ? Math.max(entre, 2.1) : entre);
    for (const l of this.quebrar(t, max, tam, fonte)) {
      this.garantir(passo);
      this.y -= passo;
      this.linha(l, x, this.y + tam * 0.25, tam, fonte, cor);
    }
  }
}

/** Símbolo e nome no canto direito, na altura da etiqueta. Não ocupa espaço da folha. */
function marca(e: Escritor, f: Fontes) {
  const nome = imprimivel(f.negrito, NOME_SITE);
  const x = MARGEM + LARGURA - f.negrito.widthOfTextAtSize(nome, 10);
  const topo = A4[1] - MARGEM + 5;
  const escala = 0.36;
  for (const [d, color] of [[HASTE, AZUL], [FOLHA, VERDE]] as const)
    e.pagina.drawSvgPath(d, { x: x - 25, y: topo, scale: escala, color });
  e.pagina.drawText(nome, { x, y: topo - 15.5, size: 10, font: f.negrito, color: AZUL });
}

function cabecalho(e: Escritor, f: Fontes, { folha, versao }: Pedido, aluno: string, gabarito: boolean) {
  marca(e, f);
  const etiqueta = `${nomeMateria[folha.materia]}  ·  ${nomeCompleto(folha.semana)}  ·  ${folha.dia}  ·  Versão ${versao}`;
  e.paragrafo(etiqueta, 9.5, { cor: AZUL, fonte: f.negrito });
  e.y -= 2;
  e.paragrafo(gabarito ? `Gabarito: ${folha.titulo}` : folha.titulo, 18, { fonte: f.negrito });
  e.y -= 6;
  if (gabarito) return;

  const altura = 40;
  const campos: [string, string][] = [
    ["Nome", aluno], ["Data", "___/___/_____"], ["Início", "___:___"], ["Término", "___:___"], ["Acertos", `____ / ${folha.total}`],
  ];
  const larguras = [0.28, 0.21, 0.16, 0.17, 0.18].map((p) => p * LARGURA);
  e.y -= altura;
  let x = MARGEM;
  campos.forEach(([rotulo, valor], i) => {
    e.pagina.drawRectangle({ x, y: e.y, width: larguras[i], height: altura, borderColor: LINHA, borderWidth: 0.8 });
    e.pagina.drawText(rotulo, { x: x + 7, y: e.y + altura - 13, size: 8, font: f.normal, color: SUAVE });
    e.pagina.drawText(valor, { x: x + 7, y: e.y + 9, size: 11, font: f.normal, color: TINTA });
    x += larguras[i];
  });
  e.y -= 8;
  e.paragrafo(`Meta de tempo: ${folha.meta[0]} a ${folha.meta[1]} minutos. ${folha.dica}`, 10, { cor: SUAVE });
}

function tituloBloco(e: Escritor, f: Fontes, b: Bloco) {
  e.garantir(80);
  e.y -= 12;
  if (b.texto) {
    e.paragrafo(b.texto.titulo, 13, { fonte: f.negrito });
    for (const p of b.texto.paragrafos) {
      e.y -= 4;
      e.paragrafo(p, 11.5, { entre: 1.55 });
    }
    e.y -= 8;
  }
  if (b.titulo) e.paragrafo(b.titulo, 12, { fonte: f.negrito });
  if (b.instrucao) e.paragrafo(b.instrucao, 10, { cor: SUAVE });
}

const escrita = (b: Bloco) => b.questoes.some((q) => q.linhas || q.alternativas);

const alturaDoTexto = (e: Escritor, t: NonNullable<Bloco["texto"]>) =>
  26 + t.paragrafos.reduce((h, p) => h + 4 + e.quebrar(p, LARGURA, 11.5).length * 11.5 * 1.55, 0);

/** Estica ou aperta as linhas para a folha ocupar uma página, com o máximo de espaço para as contas. */
function escalaDasLinhas(e: Escritor, blocos: Bloco[]) {
  const linhas = blocos.reduce((h, b) => h + Math.ceil(b.questoes.length / b.colunas) * (b.altura ?? 40), 0);
  const titulos = blocos.reduce((h, b) => h + 12 + (b.titulo ? 17 : 0) + (b.instrucao ? 28 : 0), 0);
  const textos = blocos.reduce((h, b) => h + (b.texto ? alturaDoTexto(e, b.texto) : 0), 0);
  const livre = e.y - MARGEM - 18 - titulos - textos;
  return Math.min(1.45, Math.max(0.75, livre / linhas));
}

function questoesEmGrade(e: Escritor, f: Fontes, b: Bloco, inicio: number, escala: number) {
  const larguraCol = LARGURA / b.colunas;
  const altura = (b.altura ?? 40) * escala;
  for (let i = 0; i < b.questoes.length; i += b.colunas) {
    e.garantir(altura);
    b.questoes.slice(i, i + b.colunas).forEach((q, c) => {
      const x = MARGEM + c * larguraCol;
      e.pagina.drawText(`${inicio + i + c})`, { x, y: e.y - 24, size: 9, font: f.normal, color: SUAVE });
      e.linha(q.enunciado, x + 22, e.y - 24, b.colunas === 1 ? 12 : 13);
    });
    e.y -= altura;
  }
}

function questoesEscritas(e: Escritor, f: Fontes, b: Bloco, inicio: number) {
  b.questoes.forEach((q, i) => {
    e.garantir(34 + (q.linhas ?? 0) * 24 + (q.alternativas?.length ?? 0) * 17);
    e.y -= 8;
    e.paragrafo(`${inicio + i}) ${q.enunciado}`, 11.5);
    q.alternativas?.forEach((a, k) => e.paragrafo(`${"abcd"[k]}) ${a}`, 11, { x: MARGEM + 18, max: LARGURA - 18, entre: 1.55 }));
    for (let l = 0; l < (q.linhas ?? 0); l++) {
      e.y -= 24;
      e.pagina.drawLine({ start: { x: MARGEM + 14, y: e.y }, end: { x: MARGEM + LARGURA, y: e.y }, thickness: 0.7, color: LINHA });
    }
  });
}

function gabaritoDoBloco(e: Escritor, f: Fontes, b: Bloco, inicio: number) {
  const curtas = b.questoes.every((q) => e.largura(q.resposta, 11.5, f.negrito) < 120 && !q.linhas);
  const colunas = curtas ? 3 : 1;
  const altura = b.questoes.some((q) => q.resposta.includes("{")) ? 34 : 22;
  if (!curtas) {
    b.questoes.forEach((q, i) => {
      e.y -= 4;
      e.paragrafo(`${inicio + i}) ${q.resposta}`, 11.5);
    });
    return;
  }
  for (let i = 0; i < b.questoes.length; i += colunas) {
    e.garantir(altura);
    b.questoes.slice(i, i + colunas).forEach((q, c) => {
      const x = MARGEM + (c * LARGURA) / colunas;
      e.pagina.drawText(`${inicio + i + c})`, { x, y: e.y - altura * 0.6, size: 9, font: f.normal, color: SUAVE });
      e.linha(q.resposta, x + 22, e.y - altura * 0.6, 11.5, f.negrito);
    });
    e.y -= altura;
  }
}

export async function gerarPdf(pedidos: Pedido[], aluno: string, gabarito: boolean) {
  const doc = await PDFDocument.create();
  const f: Fontes = { normal: await doc.embedFont(StandardFonts.Helvetica), negrito: await doc.embedFont(StandardFonts.HelveticaBold) };
  doc.setTitle(gabarito ? "Gabarito" : "Folhas de atividades");
  doc.setLanguage("pt-BR");

  let nome = imprimivel(f.normal, aluno);
  while (f.normal.widthOfTextAtSize(nome, 11) > 0.28 * LARGURA - 14) nome = nome.slice(0, -1);

  for (const pedido of pedidos) {
    const { folha, versao } = pedido;
    const e = new Escritor(doc, f, `${nomeCompleto(folha.semana)}, ${folha.titulo}, versão ${versao}${gabarito ? " (gabarito)" : ""}`);
    cabecalho(e, f, pedido, nome, gabarito);
    let numero = 1;
    const blocos = folha.blocos(versao);
    const escala = folha.diagnostica || blocos.some(escrita) ? 1 : escalaDasLinhas(e, blocos);
    for (const b of blocos) {
      if (gabarito) {
        e.garantir(50);
        e.y -= 10;
        if (b.titulo) e.paragrafo(b.titulo, 11, { fonte: f.negrito });
        gabaritoDoBloco(e, f, b, numero);
      } else {
        if (b.novaPagina) e.novaPagina();
        tituloBloco(e, f, b);
        if (escrita(b)) questoesEscritas(e, f, b, numero);
        else questoesEmGrade(e, f, b, numero, escala);
      }
      numero += b.questoes.length;
    }
    e.finalizar();
  }
  return doc.save();
}
