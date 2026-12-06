import path from "node:path";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import type { Roteiro } from "../src/types";

export type Projeto = { slug: string; txt: string; json: string; audioDir: string; mp4: string; stills: string };

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "historia";
}

/** Dado o .txt da história, deriva todos os caminhos do projeto. */
export function projeto(entrada: string): Projeto {
  const slug = slugify(path.basename(entrada, path.extname(entrada)));
  mkdirSync(`public/audio/${slug}`, { recursive: true });
  mkdirSync(`out/${slug}`, { recursive: true });
  return { slug, txt: entrada, json: `src/data/${slug}.json`, audioDir: `public/audio/${slug}`, mp4: `out/${slug}.mp4`, stills: `out/${slug}/stills` };
}

export const temCenas = (p: Projeto) => existsSync(p.json);
export const carregar = (p: Projeto): Roteiro => JSON.parse(readFileSync(p.json, "utf8"));
export const salvar = (p: Projeto, r: Roteiro) => writeFileSync(p.json, JSON.stringify(r, null, 1));
/** Copia a história para src/data/ativa.json (default do Remotion Studio). */
/** Garante que src/data/ativa.json exista (ele é ignorado pelo git; o Root.tsx o importa). */
export function garantirAtiva() {
  mkdirSync("src/data", { recursive: true });
  if (!existsSync("src/data/ativa.json")) writeFileSync("src/data/ativa.json", JSON.stringify({ titulo: "", cenas: [] }));
}
export const ativar = (p: Projeto) => copyFileSync(p.json, "src/data/ativa.json");

export type Elenco = { padrao: string; personagens: Record<string, { voz: string; tom?: string; velocidade?: number }> };
/** Elenco de vozes (vozes.json na raiz). `VOZ=<voz>` no ambiente troca só a voz do NARRADOR padrão. */
export function carregarElenco(): Elenco {
  const e: Elenco = JSON.parse(readFileSync("vozes.json", "utf8"));
  if (process.env.VOZ) e.personagens[e.padrao] = { ...e.personagens[e.padrao], voz: process.env.VOZ };
  return e;
}

const FALANTE = /^([A-ZÀ-Ý][A-ZÀ-Ý0-9_]{1,19}(?: [A-ZÀ-Ý0-9_]{1,19})?):\s*/;
/**
 * Lê o .txt e devolve os trechos de narração, na ordem das cenas.
 * 1ª linha = título; parágrafos separados por linha em branco. Um parágrafo pode começar com `NOME:` (personagem que fala;
 * sem prefixo = NARRADOR). Dentro do parágrafo, `|` divide em mais cenas que compartilham a MESMA voz (um só mp3, sem cortes).
 */
export function lerTxt(arquivo: string): { texto: string; paragrafo: number; personagem?: string }[] {
  const blocos = readFileSync(arquivo, "utf8").replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).slice(1);
  return blocos.flatMap((b, i) => {
    const m = b.match(FALANTE);
    const personagem = m?.[1];
    return (m ? b.slice(m[0].length) : b).split("|").map((t) => ({ texto: t.replace(/\s+/g, " ").trim(), paragrafo: i + 1, personagem })).filter((x) => x.texto);
  });
}
