import { parseFile } from "music-metadata";
import { carregar, salvar, type Projeto } from "./lib";
import { FPS, LEAD_S, TAIL_S } from "../src/formato";

/**
 * Duração de cada cena = áudio + LEAD_S + TAIL_S (corte seco para a próxima cena).
 * Cenas que dividem a mesma voz (`voz`) cortam entre a última palavra de uma e a primeira da seguinte: o mp3 segue contínuo.
 * Tudo em frames inteiros: `audioFrom` (onde, no mp3, o áudio da cena começa) e `audioDelay` (silêncio inicial da cena).
 */
export async function sincronizar(p: Projeto) {
  const r = carregar(p);
  const L = Math.round(LEAD_S * FPS);
  let total = 0;
  for (let i = 0; i < r.cenas.length; ) {
    const c = r.cenas[i];
    if (!c.audio) { total += c.duracao; console.log(`  ${c.id}: ${c.duracao}s (sem áudio)`); i++; continue; }
    let j = i + 1;
    while (c.voz && j < r.cenas.length && r.cenas[j].voz === c.voz && r.cenas[j].audio === c.audio) j++;
    const grupo = r.cenas.slice(i, j);
    const { format } = await parseFile(`public/audio/${c.audio}`);
    // O TTS deixa silêncio antes da 1ª palavra e depois da última (~0,5 s): corta nas bordas da fala, não do mp3.
    const pg = grupo[0].palavras!, ug = grupo[grupo.length - 1].palavras!;
    const OFF = Math.max(0, pg[0].t - 0.04); // s de silêncio inicial do mp3 a descartar
    const fimFala = Math.min(format.duration!, ug[ug.length - 1].t + ug[ug.length - 1].d);
    const fim = Math.ceil(L + (fimFala - OFF + TAIL_S) * FPS); // frame final do grupo
    // frame (na linha do tempo do grupo) em que cada cena começa
    const inicios = grupo.map((g, k) => {
      if (k === 0) return 0;
      const ant = grupo[k - 1].palavras!, cur = g.palavras!;
      const corte = (ant[ant.length - 1].t + ant[ant.length - 1].d + cur[0].t) / 2; // meio do respiro entre as falas
      return Math.round(L + (corte - OFF) * FPS);
    });
    grupo.forEach((g, k) => {
      const ini = inicios[k], f = k + 1 < grupo.length ? inicios[k + 1] : fim;
      g.audioFrom = k === 0 ? Math.round(OFF * FPS) : ini - L + Math.round(OFF * FPS);
      g.audioDelay = k === 0 ? L : 0;
      g.duracao = +((f - ini) / FPS).toFixed(4);
      total += g.duracao;
      console.log(`  ${g.id}: ${g.duracao.toFixed(2)}s${grupo.length > 1 ? ` (voz ${c.voz} ${k + 1}/${grupo.length})` : ""}`);
    });
    i = j;
  }
  salvar(p, r);
  console.log(`  total ${total.toFixed(1)}s`);
}
