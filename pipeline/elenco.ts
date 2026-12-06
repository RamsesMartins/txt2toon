import { existsSync, readFileSync } from "node:fs";
import { carregar, salvar, type Projeto } from "./lib";
import type { Elenco } from "../src/types";

/**
 * Elenco visual em 3 escopos (arquivos em elenco/<nome>.json; o que vem depois sobrescreve o anterior):
 *   1. `global`            — sempre (personagens de uso geral)
 *   2. série/tema          — os listados em `elencos` do roteiro de cenas e/ou em `@elenco: a, b` no topo do .txt
 *   3. história            — `elenco/<slug>.json` (automático, se existir)
 */
export function lerDiretivas(txt: string): string[] {
  if (!/\.txt$/.test(txt) || !existsSync(txt)) return [];
  const topo = readFileSync(txt, "utf8").replace(/\r/g, "").split(/\n\s*\n/)[0] ?? "";
  return topo.split("\n").flatMap((l) => { const m = l.match(/^@elenco:\s*(.+)$/i); return m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : []; });
}

/** Mescla os elencos aplicáveis e grava o snapshot em `roteiro.elenco`. Retorna erros (arquivo de elenco inexistente). */
export function aplicarElenco(p: Projeto): string[] {
  const r = carregar(p);
  const pedidos = [...new Set([...(r.elencos ?? []), ...lerDiretivas(p.txt)])];
  const erros = pedidos.filter((n) => !existsSync(`elenco/${n}.json`)).map((n) => `elenco "${n}" não existe (elenco/${n}.json)`);
  const nomes = ["global", ...pedidos, p.slug].filter((n, i, a) => a.indexOf(n) === i && existsSync(`elenco/${n}.json`));
  const merged: Elenco = {};
  for (const n of nomes) Object.assign(merged, JSON.parse(readFileSync(`elenco/${n}.json`, "utf8")).atores ?? {});
  if (pedidos.length) r.elencos = pedidos; else delete r.elencos;
  r.elenco = merged;
  salvar(p, r);
  return erros;
}
