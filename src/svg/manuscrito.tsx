import React from "react";
import { clamp, ease, mulberry32 } from "./util";
import { tintar, escurecer, useUid } from "./estilo";

type P = { t: number; ctx: any; [k: string]: any };
const TINTA = "#4a2f1e", PERG = "#efe0b8", PERG2 = "#dcc896", COURO = "#6b3f24", OURO = "#e0b85a";
export const POSES_PAGINA = ["texto", "plantas", "astro", "vazia"];

/** Um glifo inventado (traços curtos arredondados). Origem no centro, ~1 unidade = s px. */
const Glifo: React.FC<{ id: number; s?: number; cor: string; sw?: number }> = ({ id, s = 12, cor, sw = 2.4 }) => {
  const p = { fill: "none", stroke: cor, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (id % 8) {
    case 0: return <g {...p}><circle cx={0} cy={-s * 0.2} r={s * 0.5} /><path d={`M${s * 0.5} ${-s * 0.2} q${s * 0.4} ${s * 0.8} ${-s * 0.2} ${s * 0.9}`} /></g>;
    case 1: return <g {...p}><path d={`M${s * 0.5} ${-s * 0.6} a${s * 0.6} ${s * 0.6} 0 1 0 0 ${s * 1.2}`} /><circle cx={s * 0.15} cy={0} r={1.6} fill={cor} /></g>;
    case 2: return <path {...p} d={`M${-s * 0.4} ${-s * 0.6} q${s * 0.8} ${s * 0.2} 0 ${s * 0.6} q${-s * 0.6} ${s * 0.4} ${s * 0.5} ${s * 0.6}`} />;
    case 3: return <g {...p}><path d={`M${-s * 0.5} ${s * 0.6} v${-s * 0.7} a${s * 0.5} ${s * 0.5} 0 0 1 ${s} 0 v${s * 0.7}`} /><path d={`M0 ${-s * 0.6} v${s * 0.5}`} /></g>;
    case 4: return <path {...p} d={`M${-s * 0.4} ${-s * 0.6} l${s * 0.1} ${s * 0.7} h${s * 0.7} M${s * 0.3} ${-s * 0.6} v${s * 1.2}`} />;
    case 5: return <g {...p}><circle cx={0} cy={-s * 0.35} r={s * 0.3} /><circle cx={0} cy={s * 0.3} r={s * 0.38} /></g>;
    case 6: return <path {...p} d={`M${s * 0.4} ${-s * 0.6} a${s * 0.45} ${s * 0.45} 0 1 0 0 ${s * 0.1} v${s * 1.1} q0 ${s * 0.4} ${-s * 0.5} ${s * 0.3}`} />;
    default: return <g {...p}><path d={`M${-s * 0.5} 0 q${s * 0.5} ${-s * 0.9} ${s} 0`} /><path d={`M${-s * 0.3} ${s * 0.5} h${s * 0.6}`} /></g>;
  }
};

/** Conteúdo de uma página (coordenadas locais: x 0..w, y -h..0). */
const Pagina: React.FC<{ tipo: string; w: number; h: number; t: number; seed: number }> = ({ tipo, w, h, t, seed }) => {
  const rnd = mulberry32(seed);
  if (tipo === "vazia") return null;
  if (tipo === "texto") {
    const linhas = 9, cols = 8;
    return (
      <g>
        {Array.from({ length: linhas }, (_, r) =>
          Array.from({ length: cols - (r === linhas - 1 ? 4 : 0) }, (_, c) => (
            <g key={`${r}-${c}`} transform={`translate(${w * 0.12 + (c * w * 0.76) / cols + 8},${-h * 0.86 + r * (h * 0.78) / linhas})`}>
              <Glifo id={Math.floor(rnd() * 8)} s={11} cor={TINTA} sw={2.2} />
            </g>
          ))
        )}
      </g>
    );
  }
  if (tipo === "plantas") {
    const plantas = [{ x: 0.3, s: 1, c: "#5a8a4a", f: "#b04a3a" }, { x: 0.7, s: 0.8, c: "#4a7a6a", f: "#c8923a" }];
    return (
      <g>
        {plantas.map((p, i) => {
          const sway = Math.sin(t * 1.4 + i * 2) * 3 * p.s;
          return (
            <g key={i} transform={`translate(${w * p.x},${-h * 0.1}) scale(${p.s})`}>
              <path d={`M0 0 Q${-10 + sway} ${-h * 0.25} ${sway} ${-h * 0.5}`} stroke={p.c} strokeWidth={5} fill="none" strokeLinecap="round" />
              {[0.18, 0.32, 0.44].map((y, k) => (
                <ellipse key={k} cx={(k % 2 ? 1 : -1) * 22 + sway * y * 2} cy={-h * y} rx={20} ry={8} fill={p.c} stroke={TINTA} strokeWidth={1.5} transform={`rotate(${(k % 2 ? -28 : 28) + sway * 2} ${(k % 2 ? 1 : -1) * 22} ${-h * y})`} />
              ))}
              <circle cx={sway} cy={-h * 0.52} r={13} fill={p.f} stroke={TINTA} strokeWidth={1.5} />
              <circle cx={sway} cy={-h * 0.52} r={4.5} fill={PERG} />
              <ellipse cx={0} cy={4} rx={16} ry={9} fill="#a8703f" stroke={TINTA} strokeWidth={1.5} />
            </g>
          );
        })}
      </g>
    );
  }
  // astro
  const cx = w * 0.5, cy = -h * 0.5;
  return (
    <g>
      <circle cx={cx} cy={cy} r={w * 0.36} fill="none" stroke={TINTA} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={w * 0.24} fill="none" stroke={TINTA} strokeWidth={1.6} strokeDasharray="6 5" />
      <g transform={`rotate(${t * 14} ${cx} ${cy})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={cx + Math.cos(a) * w * 0.24} y1={cy + Math.sin(a) * w * 0.24} x2={cx + Math.cos(a) * w * 0.36} y2={cy + Math.sin(a) * w * 0.36} stroke={TINTA} strokeWidth={2} />;
        })}
        <circle cx={cx + w * 0.3} cy={cy} r={9} fill="#c8923a" stroke={TINTA} strokeWidth={1.5} />
      </g>
      <circle cx={cx} cy={cy} r={w * 0.1} fill={OURO} stroke={TINTA} strokeWidth={2} />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={w * (0.12 + rnd() * 0.76)} cy={-h * (0.1 + rnd() * 0.8)} r={2.6 + Math.sin(t * 3 + i) * 0.8} fill={TINTA} />)}
    </g>
  );
};

/**
 * Códice aberto (manuscrito). Origem: base/centro da lombada, ~520 larg × 330 alt.
 * props: esq/dir (tipo de página: texto|plantas|astro|vazia), ab0→ab1 (0 fechado, 1 aberto) a partir de `em` (s) em `dur` s,
 * virar (período s de uma página virando; 0 = não vira), brilho (0–1: halo dourado), w, h, cor (capa).
 */
export const Manuscrito: React.FC<P> = ({ t, w = 520, h = 330, esq = "texto", dir = "texto", ab0 = 1, ab1 = 1, em = 0, dur = 0.9, virar = 0, brilho = 0, cor = COURO }) => {
  const k = clamp((t - em) / Math.max(0.01, dur));
  const a = clamp(ab0 + (ab1 - ab0) * (ab1 > ab0 ? ease.back(k) : ease.inOut(k)));
  const meio = w / 2;
  const pag = (lado: 1 | -1) => `M0 ${-h + 16} Q${lado * meio * 0.5} ${-h - 4} ${lado * meio} ${-h + 8} L${lado * meio} ${-8} Q${lado * meio * 0.5} 6 0 -2 Z`;
  const ph = virar > 0 && a > 0.95 ? (t % virar) / virar : -1;
  const sx = ph >= 0 ? Math.cos(ph * Math.PI) : 1;
  const gid = useUid("mg");
  return (
    <g transform={`translate(${-(1 - a) * (meio / 2)},0)`}>
      {brilho > 0 && (
        <>
          <defs><radialGradient id={gid}><stop offset="0" stopColor={OURO} stopOpacity={0.55} /><stop offset="1" stopColor={OURO} stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={0} cy={-h * 0.55} rx={w * 0.85} ry={h * 0.95} fill={`url(#${gid})`} opacity={brilho * (0.7 + 0.15 * Math.sin(t * 3))} />
        </>
      )}
      {/* capas */}
      <rect x={-1} y={-h - 10} width={meio + 14} height={h + 14} rx={10} fill={cor} />
      {a > 0.02 && <g transform={`scale(${a},1)`}><rect x={-meio - 14} y={-h - 10} width={meio + 15} height={h + 14} rx={10} fill={escurecer(cor, 0.18)} /></g>}
      {/* página direita */}
      <path d={pag(1)} fill={PERG} />
      <rect x={0} y={-h + 10} width={w * 0.05} height={h - 12} fill="#000" opacity={0.07} />
      {a > 0.5 && <Pagina tipo={dir} w={meio} h={h} t={t} seed={7} />}
      {/* página esquerda (dobra na lombada) */}
      {a > 0.02 && (
        <g transform={`scale(${-a},1)`}>
          <path d={pag(1)} fill={PERG2} />
          <rect x={0} y={-h + 10} width={w * 0.05} height={h - 12} fill="#000" opacity={0.1} />
          {a > 0.5 && <Pagina tipo={esq} w={meio} h={h} t={t} seed={3} />}
        </g>
      )}
      {/* página virando (ao centro, sobre a direita) */}
      {ph >= 0 && (
        <g transform={`translate(0,${-Math.sin(ph * Math.PI) * 16}) scale(${sx},1)`}>
          <path d={pag(1)} fill={sx > 0 ? PERG : PERG2} stroke={TINTA} strokeOpacity={0.25} strokeWidth={1.5} />
          {sx > 0 && <Pagina tipo={dir} w={meio} h={h} t={t} seed={11} />}
        </g>
      )}
      {/* capa fechada: a frente cobre a direita */}
      {a < 0.5 && (
        <g opacity={clamp(1 - a * 2)}>
          <rect x={-1} y={-h - 10} width={meio + 14} height={h + 14} rx={10} fill={cor} />
          <rect x={14} y={-h + 6} width={meio - 14} height={h - 18} rx={8} fill="none" stroke={OURO} strokeWidth={4} />
          <circle cx={meio / 2 + 7} cy={-h / 2 - 2} r={26} fill="none" stroke={OURO} strokeWidth={4} />
          <g transform={`translate(${meio / 2 + 7},${-h / 2 - 2})`}><Glifo id={2} s={20} cor={OURO} sw={4} /></g>
        </g>
      )}
    </g>
  );
};

/** Nuvem de glifos. Origem: base/centro. modo: flutuar (sobem e somem) | grade (aparecem em linhas ordenadas) | caos (giram) | interrogacao ("?" flutuando). */
export const Glifos: React.FC<P> = ({ t, n = 24, w = 420, h = 320, cor = "#f1e3b0", modo = "flutuar", seed = 5, tam = 26, vel = 1, em = 0 }) => {
  const rnd = mulberry32(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const bx = (rnd() - 0.5) * w, by = rnd() * h, ph = rnd(), r2 = rnd();
        const id = Math.floor(rnd() * 8);
        if (modo === "grade") {
          const cols = 8, c = i % cols, r = Math.floor(i / cols);
          const q = clamp((t - em - i * 0.07) / 0.35);
          return <g key={i} transform={`translate(${(c - (cols - 1) / 2) * (w / cols)},${-h + r * (tam * 1.9)}) scale(${ease.back(q)})`} opacity={q}><Glifo id={id} s={tam * 0.5} cor={cor} sw={3} /></g>;
        }
        if (modo === "caos") {
          const a = t * vel * (0.8 + r2) + i;
          return <g key={i} transform={`translate(${Math.cos(a) * w * 0.5 * (0.4 + r2 * 0.6)},${-h / 2 + Math.sin(a * 1.3) * h * 0.45}) rotate(${t * 90 * (r2 - 0.5) * 2 + i * 40})`} opacity={0.85}><Glifo id={id} s={tam * 0.5} cor={cor} sw={3} /></g>;
        }
        const f = (t * 0.16 * vel + ph) % 1;
        const o = Math.sin(f * Math.PI);
        const sc = tam / 26;
        return (
          <g key={i} transform={`translate(${bx + Math.sin(t * 1.3 + i) * 22},${-f * (h + 80)}) rotate(${Math.sin(t + i) * 18}) scale(${sc})`} opacity={o * 0.95}>
            {modo === "interrogacao" ? <text x={0} y={10} fontSize={46} fontWeight={800} fill={cor} textAnchor="middle">?</text> : <Glifo id={id} s={12} cor={cor} sw={3} />}
          </g>
        );
      })}
    </g>
  );
};

/** Planta estranha que brota (cresce de 0 a 1 a partir de `em`, com bounce). Origem na base. */
export const Planta: React.FC<P> = ({ t, h = 300, cor = "#5a8a4a", flor = "#b04a3a", em = 0, dur = 1.2, seed = 3 }) => {
  const g = ease.back(clamp((t - em) / Math.max(0.01, dur)));
  const sway = Math.sin(t * 1.5 + seed) * 4;
  return (
    <g transform={`scale(${g})`}>
      <ellipse cx={0} cy={4} rx={26} ry={12} fill="#a8703f" />
      <g transform={`rotate(${sway * 0.6})`}>
        <path d={`M0 0 Q${-26} ${-h * 0.4} ${sway * 2} ${-h}`} stroke={cor} strokeWidth={9} fill="none" strokeLinecap="round" />
        {[0.28, 0.5, 0.72].map((y, k) => (
          <ellipse key={k} cx={(k % 2 ? 1 : -1) * 38} cy={-h * y} rx={38} ry={14} fill={k === 1 ? "#4a7a6a" : cor} transform={`rotate(${(k % 2 ? -35 : 35) + sway * 2} ${(k % 2 ? 1 : -1) * 38} ${-h * y})`} />
        ))}
        <g transform={`translate(${sway * 2},${-h})`}>
          {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={0} cy={-26} rx={12} ry={22} fill={flor} transform={`rotate(${i * 72})`} />)}
          <circle r={12} fill="#efe0b8" /><circle r={5} fill="#4a2f1e" />
        </g>
      </g>
    </g>
  );
};

/** Vela acesa com chama que tremula. Origem na base. */
export const Vela: React.FC<P> = ({ t, h = 90 }) => {
  const f = Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3) * 0.5;
  const gid = useUid("vg");
  return (
    <g>
      <defs><radialGradient id={gid}><stop offset="0" stopColor="#ffcf6a" stopOpacity={0.5} /><stop offset="1" stopColor="#ffcf6a" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={0} cy={-4} rx={34} ry={9} fill="#8a6240" />
      <rect x={-14} y={-h} width={28} height={h - 4} rx={5} fill="#efe0b8" />
      <rect x={-14} y={-h} width={11} height={h - 4} rx={5} fill="#d8c598" />
      <circle cx={0} cy={-h - 26} r={110} fill={`url(#${gid})`} opacity={0.8 + 0.1 * f} />
      <path d={`M0 ${-h - 4} q${-14 + f * 3} ${-18} ${f * 4} ${-42} q${16 + f * 2} ${24} 0 ${42} z`} fill="#ff9a3c" />
      <path d={`M0 ${-h - 4} q${-6 + f * 2} ${-10} ${f * 2} ${-24} q${8} ${14} 0 ${24} z`} fill="#ffe08a" />
    </g>
  );
};

/** Lupa (origem = centro da lente). */
export const Lupa: React.FC<P> = ({ t, r = 90 }) => (
  <g transform={`rotate(${Math.sin(t * 2) * 4})`}>
    <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.8} y2={r * 1.8} stroke="#6b3f24" strokeWidth={r * 0.2} strokeLinecap="round" />
    <circle r={r} fill="#cfe8ff" opacity={0.25} />
    <circle r={r} fill="none" stroke={OURO} strokeWidth={r * 0.13} />
    <path d={`M${-r * 0.55} ${-r * 0.2} A${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.1} ${-r * 0.58}`} stroke="#fff" strokeWidth={r * 0.07} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);

/** Pena de escrever (origem = ponta). Riscando: balança em círculos pequenos. */
export const Pena: React.FC<P> = ({ t, escrevendo = true }) => {
  const dx = escrevendo ? Math.sin(t * 9) * 8 : 0, dy = escrevendo ? Math.cos(t * 12) * 3 : 0;
  return (
    <g transform={`translate(${dx},${dy}) rotate(22)`}>
      <path d="M0 0 L-6 -40 L6 -40 Z" fill="#2a2236" />
      <path d="M0 -36 Q-40 -150 -10 -300 Q40 -170 6 -36 Z" fill="#efe9dc" stroke="#4a2f1e" strokeWidth={2} />
      <line x1={0} y1={-36} x2={-4} y2={-280} stroke="#4a2f1e" strokeWidth={2} />
    </g>
  );
};

/** Estante de livros ao fundo (cenário). Origem base/centro. */
export const Estante: React.FC<P> = ({ w = 900, h = 760, prof = 0.45, ctx }) => {
  const cores = ["#7a3b2e", "#3a5a7a", "#6b5a2e", "#4a6a4a", "#5a3a6a", "#8a6240"];
  const rnd = mulberry32(21);
  const lin = 4;
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={tintar("#4a3426", ctx, prof)} />
      {Array.from({ length: lin }, (_, r) => {
        const y = -h + (r + 1) * (h / lin);
        let x = -w / 2 + 16;
        const livros: React.ReactNode[] = [];
        let i = 0;
        while (x < w / 2 - 30) {
          const lw = 22 + rnd() * 20, lh = (h / lin) * (0.55 + rnd() * 0.3);
          livros.push(<rect key={i++} x={x} y={y - lh - 10} width={lw} height={lh} rx={3} fill={tintar(cores[Math.floor(rnd() * cores.length)], ctx, prof)} />);
          x += lw + 3;
        }
        return <g key={r}>{livros}<rect x={-w / 2} y={y - 10} width={w} height={14} fill={tintar("#2e2018", ctx, prof)} /></g>;
      })}
    </g>
  );
};
