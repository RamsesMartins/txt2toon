import React from "react";
import { lerpColor, mulberry32 } from "./util";
import { clarear, escurecer, tintar, useUid } from "./estilo";

type P = { t: number; ctx: any; [k: string]: any };

/** Flat 2.0: formas chapadas + degradês suaves do mesmo matiz, halos suaves e duas faces (luz/sombra). */
export const Sol: React.FC<P> = ({ t, r = 90, cor = "#ffd27a" }) => {
  const id = useUid("sol");
  return (
    <g>
      <defs>
        <radialGradient id={id + "h"}>
          <stop offset="0" stopColor={cor} stopOpacity="0.55" />
          <stop offset="1" stopColor={cor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "d"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={clarear(cor, 0.35)} />
          <stop offset="1" stopColor={cor} />
        </linearGradient>
      </defs>
      <circle r={r * 3} fill={`url(#${id}h)`} />
      <g transform={`rotate(${t * 5})`} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.55}>
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={r * 1.25} y1={0} x2={r * (i % 2 ? 1.5 : 1.75)} y2={0} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      <circle r={r} fill={`url(#${id}d)`} />
    </g>
  );
};

export const Lua: React.FC<P> = ({ r = 70 }) => {
  const id = useUid("lua");
  return (
    <g>
      <defs>
        <radialGradient id={id + "h"}>
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "d"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="1" stopColor="#e3dcbc" />
        </linearGradient>
      </defs>
      <circle r={r * 2.8} fill={`url(#${id}h)`} />
      <circle r={r} fill={`url(#${id}d)`} />
      <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.2} fill="#cfc7a6" opacity={0.6} />
      <circle cx={r * 0.35} cy={r * 0.25} r={r * 0.14} fill="#cfc7a6" opacity={0.6} />
      <circle cx={r * 0.1} cy={-r * 0.5} r={r * 0.1} fill="#cfc7a6" opacity={0.6} />
    </g>
  );
};

/** Nuvem em duas camadas: corpo claro + base na sombra. */
export const Nuvem: React.FC<P> = ({ cor = "#ffffff", w = 300 }) => {
  const s = w / 300;
  const forma = (
    <>
      <ellipse cx={0} cy={0} rx={150} ry={34} />
      <circle cx={-60} cy={-24} r={44} />
      <circle cx={10} cy={-42} r={58} />
      <circle cx={70} cy={-20} r={40} />
    </>
  );
  return (
    <g transform={`scale(${s})`}>
      <g fill={escurecer(cor, 0.14)} transform="translate(0 12)">{forma}</g>
      <g fill={cor}>{forma}</g>
      <ellipse cx={-6} cy={-62} rx={30} ry={10} fill={clarear(cor, 0.5)} opacity={0.7} />
    </g>
  );
};

export const Clarao: React.FC<P> = ({ t, tempos = [] }) => {
  const o = (tempos as number[]).reduce((m, ti) => (t >= ti ? Math.max(m, Math.exp(-(t - ti) * 7) * (0.6 + 0.4 * Math.sin((t - ti) * 60) ** 2)) : m), 0);
  return <rect x={-600} y={-600} width={3200} height={2400} fill="#e8f1ff" opacity={o * 0.85} />;
};

/** Mar em camadas de ondas senoidais, com crista de espuma. y = linha do horizonte; h = altura do mar. */
export const Mar: React.FC<P> = ({ t, ctx, parte = "tudo", ondas = 1, h = 900 }) => {
  const cores: [string, string] = ctx.mar ?? ["#3b6ea5", "#1b3a5c"];
  const N = 7;
  const alturaTotal = 2400;
  const camadas = [];
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1);
    const frente = i >= N - 2;
    if (parte === "fundo" && frente) continue;
    if (parte === "frente" && !frente) continue;
    const base = (f * f * 420 + i * 18) * (h / 440);
    const amp = (6 + f * 22) * ondas * 1.4;
    const k = 0.006 + (1 - f) * 0.004;
    const w = 0.9 + f * 0.6;
    const y = (x: number) => base + Math.sin(x * k + t * w + i * 1.7) * amp;
    let d = `M -100 ${alturaTotal} L -100 ${y(-100)}`;
    for (let x = -100; x <= 1180; x += 30) d += ` L ${x} ${y(x)}`;
    d += ` L 1180 ${alturaTotal} Z`;
    // mais longe = mais perto da cor do horizonte (névoa); mais perto = cor profunda
    const cor = lerpColor(tintar(cores[0], ctx, i === 0 ? 0.25 : 0.1), cores[1], f);
    camadas.push(<path key={i} d={d} fill={cor} />);
    if (!frente || i === N - 2) {
      let crista = `M -100 ${y(-100)}`;
      for (let x = -100; x <= 1180; x += 30) crista += ` L ${x} ${y(x)}`;
      camadas.push(<path key={"c" + i} d={crista} fill="none" stroke="#ffffff" strokeOpacity={0.22 + f * 0.12} strokeWidth={2.5 + f * 3} strokeLinecap="round" />);
    }
  }
  return <g>{camadas}</g>;
};

/** Chão com degradê suave, linha de luz no topo e detalhes discretos (pedrinhas/manchas). y = linha do chão. */
export const Chao: React.FC<P> = ({ cor = "#5a3a22", cor2 = "#2a1a10", h = 500, detalhe = true, seed = 4 }) => {
  const id = useUid("chao");
  const rnd = mulberry32(seed);
  const det = detalhe
    ? Array.from({ length: 34 }, () => ({ x: rnd() * 1080, y: 14 + Math.pow(rnd(), 1.4) * h * 0.55, rx: 6 + rnd() * 20, k: rnd() }))
    : [];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cor} />
          <stop offset="0.45" stopColor={lerpColor(cor, cor2, 0.7)} />
          <stop offset="1" stopColor={cor2} />
        </linearGradient>
      </defs>
      <rect x={-100} y={0} width={1300} height={h} fill={`url(#${id})`} />
      <rect x={-100} y={0} width={1300} height={6} fill={clarear(cor, 0.25)} opacity={0.55} />
      {det.map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={d.rx * (0.5 + d.y / h)} ry={(d.rx / 4) * (0.5 + d.y / h)} fill={d.k > 0.5 ? escurecer(cor2, 0.2) : clarear(cor, 0.18)} opacity={0.3} />
      ))}
    </g>
  );
};

/** Montanha em duas faces (luz/sombra), degradê que some na névoa na base, cume nevado opcional. */
export const Montanha: React.FC<P> = ({ ctx, w = 700, h = 300, cor = "#6b4e71", neve = false, prof = 0.2 }) => {
  const id = useUid("mt");
  const topo = tintar(cor, ctx, prof * 0.5);
  const base = tintar(cor, ctx, Math.min(0.85, prof + 0.4));
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={topo} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <path d={`M${-w / 2} 0 L${-w * 0.15} ${-h} L${w * 0.05} ${-h * 0.72} L${w * 0.25} ${-h * 0.95} L${w / 2} 0 Z`} fill={`url(#${id})`} />
      <path d={`M${-w * 0.15} ${-h} L${-w * 0.02} ${-h * 0.5} L${-w * 0.2} 0 L${w * 0.05} 0 L${w * 0.05} ${-h * 0.72} Z`} fill="#000" opacity={0.16} />
      <path d={`M${w * 0.25} ${-h * 0.95} L${w / 2} 0 L${w * 0.28} 0 L${w * 0.2} ${-h * 0.55} Z`} fill="#000" opacity={0.12} />
      <path d={`M${-w * 0.15} ${-h} L${-w * 0.23} ${-h * 0.8} L${-w * 0.1} ${-h * 0.7} Z`} fill="#fff" opacity={0.1} />
      {neve && (
        <g>
          <path d={`M${-w * 0.15} ${-h} L${-w * 0.235} ${-h * 0.79} L${-w * 0.17} ${-h * 0.84} L${-w * 0.12} ${-h * 0.77} L${-w * 0.08} ${-h * 0.8} Z`} fill="#f4f7ff" />
          <path d={`M${-w * 0.15} ${-h} L${-w * 0.08} ${-h * 0.8} L${-w * 0.12} ${-h * 0.77} L${-w * 0.13} ${-h * 0.88} Z`} fill="#c9d4ea" opacity={0.8} />
        </g>
      )}
    </g>
  );
};

export const Ilha: React.FC<P> = ({ ctx, w = 700, h = 150, cor = "#7a8f4b", cor2 = "#a99763", arvores = 4, prof = 0.1 }) => {
  const id = useUid("il");
  const verde = tintar(cor, ctx, prof);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={clarear(verde, 0.12)} />
          <stop offset="1" stopColor={escurecer(verde, 0.12)} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={-2} rx={w * 0.54} ry={16} fill="#ffffff" opacity={0.3} />
      <path d={`M${-w / 2} 0 C${-w * 0.4} ${-h * 0.9} ${-w * 0.2} ${-h} 0 ${-h} C${w * 0.25} ${-h} ${w * 0.4} ${-h * 0.8} ${w / 2} 0 Z`} fill={`url(#${id})`} />
      <path d={`M${-w / 2} 0 C${-w * 0.45} ${-h * 0.2} ${w * 0.45} ${-h * 0.2} ${w / 2} 0 Z`} fill={tintar(cor2, ctx, prof)} />
      {Array.from({ length: arvores }, (_, i) => {
        const x = -w * 0.3 + (i * (w * 0.6)) / Math.max(1, arvores - 1);
        const s = 0.8 + ((i * 37) % 5) / 10;
        return (
          <g key={i} transform={`translate(${x},${-h * 0.8}) scale(${s})`}>
            <rect x={-4} y={-10} width={8} height={30} fill="#4b3621" />
            <ellipse cx={0} cy={-34} rx={26} ry={40} fill={escurecer(verde, 0.28)} />
            <ellipse cx={-6} cy={-42} rx={16} ry={28} fill={verde} opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

export const Rochedo: React.FC<P> = ({ w = 280, h = 220, cor = "#5b5f6e" }) => {
  const id = useUid("ro");
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={clarear(cor, 0.12)} />
          <stop offset="1" stopColor={escurecer(cor, 0.18)} />
        </linearGradient>
      </defs>
      <path d={`M${-w / 2} 0 L${-w * 0.42} ${-h * 0.55} L${-w * 0.2} ${-h * 0.85} L${w * 0.02} ${-h} L${w * 0.22} ${-h * 0.8} L${w * 0.42} ${-h * 0.45} L${w / 2} 0 Z`} fill={`url(#${id})`} />
      <path d={`M${w * 0.02} ${-h} L${w * 0.22} ${-h * 0.8} L${w * 0.42} ${-h * 0.45} L${w / 2} 0 L${w * 0.1} 0 Z`} fill="#000" opacity={0.2} />
      <path d={`M${-w * 0.2} ${-h * 0.85} L${w * 0.02} ${-h} L${-w * 0.05} ${-h * 0.6} Z`} fill="#fff" opacity={0.1} />
    </g>
  );
};

export const Pedra: React.FC<P> = ({ t, r = 40 }) => (
  <g transform={`rotate(${t * 200})`}>
    <circle r={r} fill="#6f6a60" />
    <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.25} fill="#585349" />
    <circle cx={r * 0.35} cy={r * 0.3} r={r * 0.18} fill="#585349" />
  </g>
);

export const Redemoinho: React.FC<P> = ({ t, r = 260 }) => {
  const arms = 4;
  const paths = [];
  for (let a = 0; a < arms; a++) {
    let d = "";
    for (let th = 0; th < 9; th += 0.25) {
      const rr = (th / 9) * r;
      const ang = th + (a * Math.PI * 2) / arms;
      d += `${th === 0 ? "M" : "L"} ${Math.cos(ang) * rr} ${Math.sin(ang) * rr} `;
    }
    paths.push(<path key={a} d={d} fill="none" stroke="#bfe3ee" strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />);
  }
  return (
    <g transform="scale(1,0.28)">
      <circle r={r} fill="#07202e" />
      <circle r={r * 0.6} fill="#031018" />
      <g transform={`rotate(${-t * 55})`}>{paths}</g>
      <circle r={r * 0.18} fill="#000" />
    </g>
  );
};
