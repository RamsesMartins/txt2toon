import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { Elenco, Layer, Scene } from "./types";
import { ATORES, REGISTRY } from "./svg/registry";
import { ease, mulberry32 } from "./svg/util";
import { resolve, type Estado } from "./movimento";
import { resolver } from "./elenco";
import { PixiFx } from "./pixi/PixiFx";
import { Legenda } from "./components/Legenda";
import { LEAD_S } from "./formato";
import { Cena3D } from "./three/Cena3D";

/**
 * Estilo LOW POLY (opt-in por `estilo: "lowpoly"`): malha de triângulos com vértices deslocados; cada faceta clareia/escurece
 * o desenho por baixo (luz vinda do alto-esquerda), dando o aspecto facetado de modelo 3D. Determinístico (seed fixa por camada).
 */
type Caixa = [number, number, number, number]; // x0, y0, x1, y1 (coordenadas locais da camada)
const ANCORADAS = new Set(["chao", "mar", "grama", "bruma"]);
const LARGAS = new Set(["colinas", "bosque", "vila"]);
function caixaDe(tipo: string, scale: number): { caixa: Caixa; cel: number } {
  if (ANCORADAS.has(tipo)) return { caixa: [-20, -500, 1100, 1000], cel: 120 };
  if (LARGAS.has(tipo)) return { caixa: [-640, -480, 640, 60], cel: 90 };
  if (ATORES[tipo] !== undefined) return { caixa: [-350, -620, 350, 60], cel: Math.min(70, Math.max(26, 44 / Math.max(0.5, scale))) };
  return { caixa: [-600, -700, 600, 120], cel: Math.min(90, Math.max(34, 62 / Math.max(0.5, scale))) };
}
const Facetas: React.FC<{ caixa: Caixa; cel: number; seed: number; forca?: number }> = ({ caixa, cel, seed, forca = 0.24 }) => {
  const tris = React.useMemo(() => {
    const [x0, y0, x1, y1] = caixa;
    const rnd = mulberry32(seed);
    const nx = Math.ceil((x1 - x0) / cel), ny = Math.ceil((y1 - y0) / cel);
    const V: [number, number][][] = [];
    for (let j = 0; j <= ny; j++) {
      V[j] = [];
      for (let i = 0; i <= nx; i++) V[j][i] = [x0 + i * cel + (rnd() - 0.5) * cel * 0.7, y0 + j * cel + (rnd() - 0.5) * cel * 0.7];
    }
    const out: { d: string; c: string; o: number }[] = [];
    const add = (a: [number, number], b: [number, number], c: [number, number]) => {
      const r = rnd();
      const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3;
      const luz = 0.5 - ((cx - x0) / (x1 - x0) + (cy - y0) / (y1 - y0) - 1) * 0.12; // alto-esquerda mais claro
      const v = r * 0.8 + luz * 0.2;
      out.push({ d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}Z`, c: v < 0.5 ? "#000" : "#fff", o: +(Math.abs(v - 0.5) * 2 * forca).toFixed(3) });
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i];
      if ((i + j) % 2) { add(a, b, c); add(a, c, d); } else { add(a, b, d); add(b, c, d); }
    }
    return out;
  }, [caixa[0], caixa[1], caixa[2], caixa[3], cel, seed, forca]);
  return <g>{tris.map((q, k) => <path key={k} d={q.d} fill={q.c} opacity={q.o} stroke={q.c} strokeOpacity={q.o} strokeWidth={0.6} />)}</g>;
};

/** Animações procedurais contínuas (vivacidade): deslocamento, rotação, squash & stretch e "altura do pulo" (encolhe a sombra). */
type Vida = { dx: number; dy: number; rot: number; sx: number; sy: number; hop: number };
const PARADO: Vida = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, hop: 0 };
function vida(tipo: string, t: number, vel = 1, f = 1): Vida {
  const w = t * vel;
  switch (tipo) {
    case "falar":
    case "respirar": return { dx: 0, dy: 0, rot: 0.9 * f * Math.sin(w * 1.1), sx: 1 - 0.012 * f * Math.sin(w * 2.2), sy: 1 + 0.022 * f * Math.sin(w * 2.2), hop: 0 };
    case "andar": { const ph = w * 8, h = Math.abs(Math.sin(ph)); return { dx: 0, dy: -14 * f * h, rot: 3 * f * Math.sin(ph), sx: 1 + 0.03 * f * (1 - h), sy: 1 - 0.03 * f * (1 - h), hop: 14 * f * h }; }
    case "correr": { const ph = w * 12, h = Math.abs(Math.sin(ph)); return { dx: 0, dy: -26 * f * h, rot: 5 * f + 3 * f * Math.sin(ph), sx: 1 + 0.05 * f * (1 - h), sy: 1 - 0.05 * f * (1 - h), hop: 26 * f * h }; }
    case "gesticular": { const h = Math.abs(Math.sin(w * 3)); return { dx: 0, dy: -6 * f * h, rot: 2.5 * f * Math.sin(w * 3), sx: 1 + 0.02 * f * (1 - h), sy: 1 - 0.02 * f * (1 - h), hop: 6 * f * h }; }
    case "saltitar": { const h = Math.abs(Math.sin(w * 5)); return { dx: 0, dy: -34 * f * h, rot: 0, sx: 1 + 0.08 * f * (1 - h), sy: 1 - 0.08 * f * (1 - h), hop: 34 * f * h }; }
    case "flutuar": return { dx: 0, dy: -12 * f - 12 * f * Math.sin(w * 1.4), rot: 1.5 * f * Math.sin(w * 0.9), sx: 1, sy: 1, hop: 12 * f + 12 * f * Math.sin(w * 1.4) };
    case "pulsar": return { dx: 0, dy: 0, rot: 0, sx: 1 + 0.045 * f * Math.sin(w * 3), sy: 1 + 0.045 * f * Math.sin(w * 3), hop: 0 };
    case "balancar": return { dx: 0, dy: 0, rot: 5 * f * Math.sin(w * 1.6), sx: 1, sy: 1, hop: 0 };
    case "tremer": return { dx: 3 * f * Math.sin(w * 41), dy: 2 * f * Math.sin(w * 53), rot: 0, sx: 1, sy: 1, hop: 0 };
    case "girar": return { dx: 0, dy: 0, rot: w * 40 * f, sx: 1, sy: 1, hop: 0 };
    case "deriva": return { dx: w * 9 * f, dy: Math.sin(w * 0.5) * 5, rot: 0, sx: 1, sy: 1, hop: 0 };
    default: return PARADO;
  }
}
/** Animação padrão de quem não declara `anim`: atores respiram; nuvens derivam; sol e lua pulsam devagar. */
const ANIM_PADRAO = (tipo: string): { tipo: string; vel?: number; f?: number } | null =>
  ATORES[tipo] !== undefined ? { tipo: "respirar" } : tipo === "nuvem" ? { tipo: "deriva", f: 1 } : tipo === "sol" || tipo === "lua" ? { tipo: "pulsar", vel: 0.4, f: 0.6 } : null;
/** Quanto cada plano "fica para trás" quando a câmera se desloca (0 = perto/gruda na câmera, 1 = infinito): dá parallax. */
const PROFUNDIDADE: Record<string, number> = { sol: 0.9, lua: 0.9, nuvem: 0.7, montanha: 0.55, ilha: 0.5, colinas: 0.4, vila: 0.35, bosque: 0.3, bruma: 0.2, mar: 0.1 };


/** Estilo CARTOON (PADRÃO do estúdio; `estilo: "flat"` volta ao Flat 2.0): contorno escuro grosso nos atores, fino em cenário de destaque, cores mais vivas nos atores. */
const CONTORNO_CENARIO = new Set(["nuvem", "montanha", "palmeira", "palacio", "vila", "ilha", "rochedo", "sol", "lua"]);
const CARTOON_COR = "#2a1710";
const larguraContorno = (tipo: string): number => (ATORES[tipo] !== undefined ? 6 : CONTORNO_CENARIO.has(tipo) ? 3.5 : 0);

export const SceneView: React.FC<{ scene: Scene; frames: number; elenco?: Elenco; estilo?: "flat" | "cartoon" | "lowpoly" | "2.5d" }> = ({ scene, frames, elenco, estilo }) => {
  const cartoon = (estilo ?? "cartoon") === "cartoon"; // CARTOON é o estilo padrão do estúdio; "flat", "lowpoly" e "2.5d" são opt-in
  const lowpoly = estilo === "lowpoly";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = frames; // duração desta cena (não confiar em useVideoConfig dentro de Series)
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const p = frame / durationInFrames;
  const cam = scene.camera ?? {};
  let zoom = (cam.zoomFrom ?? 1) + ((cam.zoomTo ?? cam.zoomFrom ?? 1) - (cam.zoomFrom ?? 1)) * p;
  // câmera viva: pan/zoom do roteiro + leve tremor de câmera na mão (deriva senoidal)
  let px = (cam.panX ?? 0) * (p - 0.5) + Math.sin(t * 0.7) * 5;
  let py = (cam.panY ?? 0) * (p - 0.5) + Math.cos(t * 0.9) * 4;
  if (cam.keys?.length) {
    const ks = [...cam.keys].sort((a, b) => a.at - b.at);
    const g = (i: number, c: "zoom" | "panX" | "panY", d: number) => { for (let q = i; q >= 0; q--) if (ks[q][c] !== undefined) return ks[q][c]!; return d; };
    let a = -1;
    for (let q = 0; q < ks.length; q++) if (ks[q].at <= p) a = q;
    const i0 = Math.max(0, a), i1 = Math.min(ks.length - 1, a + 1);
    const raw = a < 0 || i1 === i0 ? 0 : (p - ks[i0].at) / Math.max(0.0001, ks[i1].at - ks[i0].at);
    const e = ease[ks[i1].ease ?? "inOut"](Math.min(1, Math.max(0, raw)));
    const mix = (c: "zoom" | "panX" | "panY", d: number) => { const va = g(i0, c, d), vb = a < 0 ? va : g(i1, c, d); return va + (vb - va) * e; };
    zoom = mix("zoom", 1);
    px = mix("panX", 0) + Math.sin(t * 0.7) * 5;
    py = mix("panY", 0) + Math.cos(t * 0.9) * 4;
  }
  for (const tr of cam.tremor ?? []) {
    const k = (t - tr.at * dur) / (tr.dur ?? 0.5);
    if (k >= 0 && k < 1) { const a = (tr.amp ?? 14) * (1 - k); px += Math.sin(t * 70) * a; py += Math.cos(t * 83) * a * 0.8; }
  }
  const par = cam.paralaxe ?? 0; // px de deslocamento lateral extra entre planos (parallax)
  const resolvidas = scene.layers.map((raw) => resolver(raw, elenco));
  const estado = (l: Layer, tt: number, prof = 0): Estado => {
    const r = resolve(l, tt, dur);
    const sg = l.segue;
    if (!sg || prof > 2) return r;
    const pr = resolvidas.find((q) => q.id === sg.id);
    const f = tt / dur;
    if (!pr || f < (sg.de ?? 0) || f > (sg.ate ?? 1)) return r;
    const ps = estado(pr, tt, prof + 1);
    const sx = pr.flip ? -1 : 1;
    return { ...r, x: ps.x + (sg.dx ?? 0) * ps.scale * sx, y: ps.y + (sg.dy ?? 0) * ps.scale, rotate: r.rotate + ps.rotate + (sg.rotate ?? 0), opacity: r.opacity * ps.opacity };
  };
  const [c0, c1, c2] = scene.ceu;
  const hz = scene.horizonte ?? 980; // linha do horizonte: onde o degradê do céu termina (alinhar com o y do mar/chão)
  const ctx = scene;

  if (estilo === "2.5d") {
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Cena3D scene={scene} t={t} p={p} />
        <Legenda texto={scene.narracao} palavras={scene.palavras} frames={frames} atraso={scene.audioDelay === undefined ? LEAD_S : ((scene.audioDelay - (scene.audioFrom ?? 0)) / fps)} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="ceu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={hz}>
            <stop offset="0" stopColor={c0} />
            <stop offset="0.5" stopColor={c1} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
          <radialGradient id="sombra">
            <stop offset="0" stopColor="#000" stopOpacity="0.42" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vinheta" cx="0.5" cy="0.45" r="0.78">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.34" />
          </radialGradient>
          {cartoon && [3.5, 6].map((w) => (
            <React.Fragment key={w}>
              {/* contorno: dilata a silhueta, pinta de marrom-escuro e põe o desenho original por cima */}
              <filter id={`cn${w * 10}`} filterUnits="userSpaceOnUse" x="-1600" y="-1600" width="3200" height="3200">
                <feMorphology in="SourceAlpha" operator="dilate" radius={w} result="d" />
                <feFlood floodColor={CARTOON_COR} result="f" />
                <feComposite in="f" in2="d" operator="in" result="o" />
                <feColorMatrix in="SourceGraphic" type="saturate" values={w > 4 ? "1.25" : "1.05"} result="s" />
                <feMerge><feMergeNode in="o" /><feMergeNode in="s" /></feMerge>
              </filter>
            </React.Fragment>
          ))}
        </defs>
        {/* Flat 2.0: céu em degradê suave até o horizonte; abaixo dele, a cor do horizonte */}
        <rect width="1080" height="1920" fill={c2} />
        <rect width="1080" height={hz} fill="url(#ceu)" />
        {lowpoly && <Facetas caixa={[-60, -60, 1140, hz + 60]} cel={120} seed={7} forca={0.13} />}
        <g transform={`translate(540 960) scale(${zoom}) translate(${-540 + px} ${-960 + py})`}>
          {scene.layers.map((raw, i) => {
            const l = resolver(raw, elenco); // `ator` → asset + props + escala do elenco
            const C = REGISTRY[l.type];
            if (!C) { console.warn("asset desconhecido:", l.type); return null; }
            const r = estado(l, t);
            const cw = cartoon ? larguraContorno(l.type) : 0;
            const A0 = l.anim ?? ANIM_PADRAO(l.type);
            const A = A0 ? (typeof A0 === "string" ? { tipo: A0 } : A0) : null;
            const Ax = A as { tipo: string; delay?: number; vel?: number; f?: number; ate?: number; depois?: string } | null;
            const ta = t - (Ax?.delay ?? 0);
            // `ate` (0..1 da cena) troca a animação por `depois` (ex.: correr até chegar, depois gesticular)
            const tipoAtual = Ax && Ax.ate !== undefined && t / dur > Ax.ate ? (Ax.depois ?? "respirar") : Ax?.tipo;
            const V = Ax && tipoAtual && ta >= 0 ? vida(tipoAtual, ta, Ax.vel, Ax.f) : PARADO;
            const prof = PROFUNDIDADE[l.type] ?? 0;
            const dxPar = -prof * (px + (p - 0.5) * par);
            const sombraW = Number(l.sombra ?? ATORES[l.type] ?? 0);
            const rastro = l.rastro;
            return (
              <React.Fragment key={i}>
                {rastro && Array.from({ length: rastro.n ?? 9 }, (_, q) => {
                  const idade = (q + 1) * 0.11, ts = t - idade;
                  if (ts < 0) return null;
                  const a = estado(l, ts), b = estado(l, ts + 0.08);
                  const vel = Math.hypot(b.x - a.x, b.y - a.y) / 0.08;
                  if (vel < 40) return null;
                  const k = idade / ((rastro.n ?? 9) * 0.11), rr = (rastro.tam ?? 14) * (0.6 + k * 2.2);
                  return <circle key={q} cx={a.x + dxPar} cy={a.y - rr * 0.35 - k * 30} r={rr} fill={rastro.cor ?? "#f3e0b8"} opacity={0.55 * (1 - k)} />;
                })}
              <g opacity={r.opacity} transform={`translate(${r.x + dxPar} ${r.y}) rotate(${r.rotate}) scale(${l.flip ? -r.scale : r.scale} ${r.scale})`}>
                {ATORES[l.type] !== undefined && (l.props?.sombra ?? l.sombra ?? 1) !== 0 && (
                  <ellipse cx={0} cy={4} rx={sombraW * (1 - V.hop / 140)} ry={sombraW * 0.16 * (1 - V.hop / 140)} opacity={1 - V.hop / 90} fill="url(#sombra)" />
                )}
                <g transform={`translate(${V.dx} ${V.dy}) rotate(${V.rot}) scale(${V.sx} ${V.sy})`}>
                <g filter={cw ? `url(#cn${cw * 10})` : undefined}><C t={t} ctx={ctx} {...(l.props ?? {})} anim={tipoAtual} /></g>
                {lowpoly && !["clarao", "passaros"].includes(l.type) && (() => {
                  const { caixa, cel } = caixaDe(l.type, r.scale);
                  return (
                    <>
                      <mask id={`lp${i}`} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={4000} height={4000} style={{ maskType: "alpha" }}>
                        <C t={t} ctx={ctx} {...(l.props ?? {})} />
                      </mask>
                      <g mask={`url(#lp${i})`}><Facetas caixa={caixa} cel={cel} seed={100 + i * 13} forca={ATORES[l.type] !== undefined ? 0.3 : 0.2} /></g>
                    </>
                  );
                })()}
                </g>
              </g>
              </React.Fragment>
            );
          })}
        </g>
        {/* vinheta suave: escurece as bordas e guia o olhar para o centro (onde ficam os atores) */}
        <rect width="1080" height="1920" fill="url(#vinheta)" />
      </svg>
      {scene.fx && scene.fx.length > 0 && <PixiFx fx={scene.fx} />}
      <Legenda texto={scene.narracao} palavras={scene.palavras} frames={frames} atraso={scene.audioDelay === undefined ? LEAD_S : ((scene.audioDelay - (scene.audioFrom ?? 0)) / fps)} />
    </AbsoluteFill>
  );
};

