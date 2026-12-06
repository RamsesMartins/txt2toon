import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { createWriteStream, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { pipeline } from "node:stream/promises";
import { carregar, carregarElenco, salvar, type Projeto } from "./lib";
import type { Palavra } from "../src/types";
import { VELOCIDADE_VOZ } from "../src/formato";

type Marca = { text: string; t: number; d: number };
const VEL = Number(process.env.VELOCIDADE ?? VELOCIDADE_VOZ);
const pct = (v: number) => `${v >= 1 ? "+" : "-"}${Math.round(Math.abs(v - 1) * 100)}%`; // 1.5× → "+50%" (o Edge limita em +100%)

/** Casa as marcas de palavra do TTS (às vezes agrupam "Em 1943") com os tokens da narração, mantendo a pontuação. */
function alinhar(tokens: string[], marcas: Marca[]): Palavra[] {
  const out: Palavra[] = [];
  let i = 0;
  for (const b of marcas) {
    const n = Math.max(1, b.text.trim().split(/\s+/).length);
    for (let j = 0; j < n && i < tokens.length; j++, i++) out.push({ w: tokens[i], t: b.t + (b.d * j) / n, d: b.d / n });
  }
  if (i === tokens.length && out.length === tokens.length) return out;
  // contagem divergente → distribui por nº de caracteres dentro do trecho realmente falado
  const t0 = marcas[0]?.t ?? 0;
  const fim = marcas.length ? marcas[marcas.length - 1].t + marcas[marcas.length - 1].d : 3;
  const total = tokens.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  return tokens.map((w) => {
    const t = t0 + (acc / total) * (fim - t0);
    const d = ((w.length + 1) / total) * (fim - t0);
    acc += w.length + 1;
    return { w, t, d };
  });
}

/**
 * TTS neural gratuito (Edge) + tempo de cada palavra (para legendas sincronizadas com o áudio).
 * VOZ=pt-BR-FranciscaNeural para voz feminina. Velocidade: 1.5× (src/formato.ts). Regera quando: mp3 não existe, narração/voz mudou (hash) ou falta o timing.
 */
export async function gerarVoz(p: Projeto, force = false) {
  const r = carregar(p);
  const elenco = carregarElenco();
  const tts = new MsEdgeTTS();
  let vozAtual = "";
  // cenas com o mesmo `voz` (consecutivas) compartilham um único mp3; as demais têm um mp3 por cena
  const grupos: { nome: string; cenas: typeof r.cenas }[] = [];
  for (const c of r.cenas) {
    const nome = c.voz ?? c.id;
    const g = grupos[grupos.length - 1];
    if (g && c.voz && g.nome === nome) g.cenas.push(c); else grupos.push({ nome, cenas: [c] });
  }
  for (const g of grupos) {
    const rel = `${p.slug}/${g.nome}.mp3`;
    const dest = `public/audio/${rel}`;
    const texto = g.cenas.map((c) => c.narracao.trim()).join(" ");
    const quem = g.cenas[0].personagem ?? elenco.padrao;
    const ator = elenco.personagens[quem] ?? elenco.personagens[r.elenco?.[quem]?.voz ?? ""];
    if (!ator) throw new Error(`personagem "${quem}" não existe em vozes.json (${Object.keys(elenco.personagens).join(", ")})`);
    const rate = pct(VEL * (ator.velocidade ?? 1)), pitch = ator.tom ?? "+0Hz";
    const hash = createHash("sha1").update(`${ator.voz}|${rate}|${pitch}|${texto}|${g.cenas.map((c) => c.narracao.trim().split(/\s+/).length).join(",")}`).digest("hex").slice(0, 12);
    if (!force && existsSync(dest) && g.cenas.every((c) => c.audioHash === hash && c.palavras?.length)) { g.cenas.forEach((c) => (c.audio = rel)); console.log("  · ok (inalterado)", rel); continue; }
    if (vozAtual !== ator.voz) { await tts.setMetadata(ator.voz, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, { wordBoundaryEnabled: true } as never); vozAtual = ator.voz; }
    const { audioStream, metadataStream } = tts.toStream(texto, { rate, pitch });
    const marcas: Marca[] = [];
    const meta = new Promise<void>((res) => {
      metadataStream!.on("data", (buf: Buffer) => {
        try {
          for (const m of JSON.parse(buf.toString()).Metadata ?? [])
            if (m.Type === "WordBoundary") marcas.push({ text: m.Data.text.Text, t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7 });
        } catch { /* chunk que não é JSON de marca */ }
      });
      metadataStream!.once("close", () => res());
    });
    await Promise.all([pipeline(audioStream, createWriteStream(dest)), meta]);
    const tokens = texto.split(/\s+/);
    const todas = alinhar(tokens, marcas).map((x) => ({ w: x.w, t: +x.t.toFixed(3), d: +x.d.toFixed(3) }));
    let k = 0; // fatia as palavras do áudio inteiro entre as cenas do grupo (tempos continuam absolutos no mp3)
    for (const c of g.cenas) {
      const n = c.narracao.trim().split(/\s+/).length;
      c.palavras = todas.slice(k, k + n);
      k += n;
      c.audio = rel;
      c.audioHash = hash;
    }
    console.log(`  ✔ ${rel} [${quem}] (${marcas.length} marcas / ${tokens.length} palavras, ${g.cenas.length} cena(s))`);
  }
  tts.close();
  salvar(p, r);
}
