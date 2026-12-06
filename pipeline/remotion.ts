import { FPS } from "../src/formato";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { mkdirSync, rmSync } from "node:fs";
import { carregar, type Projeto } from "./lib";

const chromiumOptions = { gl: "angle" as const }; // WebGL p/ PixiJS no Chrome headless
const empacotar = () => bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });

export async function renderizar(p: Projeto) {
  const inputProps = { roteiro: carregar(p) };
  const serveUrl = await empacotar();
  const composition = await selectComposition({ serveUrl, id: "Historia", inputProps, chromiumOptions });
  let ultimo = -1;
  await renderMedia({
    composition, serveUrl, inputProps, chromiumOptions, codec: "h264", outputLocation: p.mp4,
    onProgress: ({ progress }) => { const d = Math.floor(progress * 10); if (d !== ultimo) { ultimo = d; console.log(`  render ${d * 10}%`); } },
  });
  console.log("✔ pronto:", p.mp4);
}

/** Um still por cena (no meio dela) — para o diretor revisar a composição. */
export async function fazerStills(p: Projeto, so?: string) {
  const r = carregar(p);
  const inputProps = { roteiro: r };
  const serveUrl = await empacotar();
  const composition = await selectComposition({ serveUrl, id: "Historia", inputProps, chromiumOptions });
  let frame = 0; // o vídeo começa direto na 1ª cena (sem cartões)
  for (const c of r.cenas) {
    const dur = Math.round(c.duracao * FPS);
    if (!so || so === c.id) {
      const output = `${p.stills}/${c.id}.png`;
      await renderStill({ composition, serveUrl, inputProps, chromiumOptions, frame: frame + Math.round(dur * 0.45), output });
      console.log("  ✔", output);
    }
    frame += dur;
  }
}

/**
 * Folha de contato por cena: 3 quadros (12%, 50% e 88% da cena) lado a lado em out/<slug>/quadros/<id>.png.
 * Mostra entradas/saídas, objetos flutuando ou cortados que o still único (45%) não pega.
 */
export async function fazerQuadros(p: Projeto, so?: string) {
  const r = carregar(p);
  const inputProps = { roteiro: r };
  const serveUrl = await empacotar();
  const composition = await selectComposition({ serveUrl, id: "Historia", inputProps, chromiumOptions });
  const tmp = path.resolve("public/_quadros");
  const saida = `out/${p.slug}/quadros`;
  mkdirSync(tmp, { recursive: true }); mkdirSync(saida, { recursive: true });
  let frame = 0;
  const folhas: { id: string; nomes: string[] }[] = [];
  for (const c of r.cenas) {
    const dur = Math.round(c.duracao * FPS);
    if (!so || so === c.id) {
      const nomes: string[] = [];
      for (const [k, f] of [0.12, 0.5, 0.88].entries()) {
        const nome = `${c.id}-${k}.png`;
        await renderStill({ composition, serveUrl, inputProps, chromiumOptions, frame: frame + Math.round(dur * f), output: `${tmp}/${nome}` });
        nomes.push(`_quadros/${nome}`);
      }
      folhas.push({ id: c.id, nomes });
    }
    frame += dur;
  }
  // as imagens acabaram de entrar em public/: um novo bundle as enxerga; monta todas as folhas de uma vez
  const url2 = await empacotar();
  for (const f of folhas) {
    const props = { imgs: f.nomes };
    const fo = await selectComposition({ serveUrl: url2, id: "Folha", inputProps: props, chromiumOptions });
    await renderStill({ composition: fo, serveUrl: url2, inputProps: props, chromiumOptions, frame: 0, output: `${saida}/${f.id}.png` });
    console.log("  ✔", `${saida}/${f.id}.png`);
  }
  rmSync(tmp, { recursive: true, force: true });
}
