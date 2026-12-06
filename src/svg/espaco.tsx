import React from "react";
import { clamp, ease, mulberry32 } from "./util";
import { useUid } from "./estilo";

type P = { t: number; ctx: any; [k: string]: any };
const TINTA = "#2a1710";

/** Radiotelescópio (origem = base do pedestal, ~520px alto). props: incl (graus, inclinação inicial), giro (graus de varredura), vel, cor */
export const Radiotelescopio: React.FC<P> = ({ t, incl = -35, giro = 14, vel = 0.5, cor = "#dfe6ee", h = 300 }) => {
  const a = incl + Math.sin(t * vel) * giro;
  const sombra = "#9fb0c4";
  return (
    <g>
      <path d={`M-70 0 L-20 ${-h} L20 ${-h} L70 0 Z`} fill="#8a97a8" />
      <path d={`M0 ${-h} L20 ${-h} L70 0 L0 0 Z`} fill="#00000026" />
      <path d={`M-40 ${-h * 0.45} L40 ${-h * 0.45} M-52 ${-h * 0.2} L52 ${-h * 0.2}`} stroke="#6a7788" strokeWidth={6} />
      <rect x={-34} y={-h - 16} width={68} height={22} rx={8} fill="#6a7788" />
      <g transform={`translate(0,${-h - 8}) rotate(${a})`}>
        {/* braço do receptor */}
        <path d="M-168 -28 L0 -186 M168 -28 L0 -186" stroke="#6a7788" strokeWidth={7} strokeLinecap="round" />
        <rect x={-14} y={-196} width={28} height={30} rx={8} fill="#d6453a" />
        <circle cx={0} cy={-200} r={6} fill="#ffd27a" opacity={0.6 + 0.4 * Math.sin(t * 5)} />
        {/* prato em duas faces */}
        <path d="M-190 -34 Q0 100 190 -34 Q0 20 -190 -34 Z" fill={cor} />
        <path d="M0 62 Q150 40 190 -34 Q0 20 0 20 Z" fill={sombra} />
        <path d="M-190 -34 Q0 20 190 -34" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </g>
    </g>
  );
};

/** Impressão de computador dos anos 70 (origem = centro). props: w,h, em (s em que o círculo vermelho começa), dur, wow (mostrar "Wow!") */
export const Impressao: React.FC<P> = ({ t, w = 380, h = 520, em = 1, dur = 0.9, wow = true, seed = 3 }) => {
  const rnd = mulberry32(seed);
  const linhas = Math.floor((h - 70) / 26);
  const cols = 10;
  const destL = Math.floor(linhas * 0.55);
  const f = clamp((t - em) / dur, 0, 1), p = ease.out(f);
  const pop = clamp((t - em - dur) / 0.35, 0, 1);
  const bounce = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.35 : 1;
  const L = 2 * (w * 0.62 + 34) + 24;
  return (
    <g>
      <rect x={-w / 2 - 6} y={-h / 2 + 8} width={w + 12} height={h} rx={4} fill="#00000022" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3eddc" />
      <rect x={-w / 2} y={-h / 2} width={22} height={h} fill="#e4dcc4" />
      <rect x={w / 2 - 22} y={-h / 2} width={22} height={h} fill="#e4dcc4" />
      {Array.from({ length: Math.floor(h / 34) }, (_, i) => (
        <g key={i}><circle cx={-w / 2 + 11} cy={-h / 2 + 20 + i * 34} r={5} fill="#a8a08a" /><circle cx={w / 2 - 11} cy={-h / 2 + 20 + i * 34} r={5} fill="#a8a08a" /></g>
      ))}
      {Array.from({ length: linhas }, (_, i) => {
        const y = -h / 2 + 46 + i * 26;
        const alt = i % 2 === 0;
        return (
          <g key={i}>
            {alt && <rect x={-w / 2 + 28} y={y - 16} width={w - 56} height={26} fill="#dfe8d4" opacity={0.5} />}
            {Array.from({ length: cols }, (_, c) => {
              const v = i === destL && c >= 2 && c <= 7 ? "6EQUJ5"[c - 2] : String(Math.floor(rnd() * 3) + (rnd() > 0.7 ? 1 : 0)).replace("0", " ");
              return <text key={c} x={-w / 2 + 54 + c * ((w - 108) / (cols - 1))} y={y} fontSize={20} fontFamily="'Courier New',monospace" fontWeight={700} fill="#3a3a44" textAnchor="middle">{v}</text>;
            })}
          </g>
        );
      })}
      {/* círculo vermelho desenhado à mão */}
      {(() => {
        const y = -h / 2 + 46 + destL * 26 - 6, rx = w * 0.31 + 20;
        return <rect x={-rx} y={y - 20} width={rx * 2} height={40} rx={20} fill="none" stroke="#d6232a" strokeWidth={5} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />;
      })()}
      {wow && pop > 0 && (
        <g transform={`translate(${w * 0.27},${-h / 2 + 46 + destL * 26 - 46}) rotate(-8) scale(${bounce})`} opacity={pop}>
          <text x={0} y={0} fontSize={64} fontFamily="'Comic Sans MS','Marker Felt',cursive" fontWeight={900} fill="#d6232a" textAnchor="middle" stroke="#f3eddc" strokeWidth={6} paintOrder="stroke">Wow!</text>
        </g>
      )}
    </g>
  );
};

/** Ondas de rádio saindo da origem. props: n, r (raio máx), cor, vel, arco (graus de abertura, 360 = círculo) */
export const Ondas: React.FC<P> = ({ t, n = 4, r = 420, cor = "#9fe8ff", vel = 0.5, arco = 360, rot = 0, sw = 5 }) => (
  <g transform={`rotate(${rot})`}>
    {Array.from({ length: n }, (_, i) => {
      const k = (t * vel + i / n) % 1, rr = 30 + k * r, o = (1 - k) * Math.min(1, k * 6);
      const A = (arco * Math.PI) / 360;
      const d = arco >= 360 ? undefined : `M${Math.cos(-A) * rr} ${Math.sin(-A) * rr} A${rr} ${rr} 0 0 1 ${Math.cos(A) * rr} ${Math.sin(A) * rr}`;
      return d ? <path key={i} d={d} fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={o * 0.85} />
        : <circle key={i} r={rr} fill="none" stroke={cor} strokeWidth={sw} opacity={o * 0.85} />;
    })}
  </g>
);

/** Tela de osciloscópio / gráfico de sinal com pico (origem = centro). props: w,h, pico (0..1 posição), alt (altura do pico 0..1), cor, ruido */
export const Sinal: React.FC<P> = ({ t, w = 520, h = 260, pico = 0.5, alt = 0.9, cor = "#8cffb0", ruido = 0.12, vel = 0.3, moldura = true, vp = 0 }) => {
  const N = 90;
  const pico0 = pico, pk = clamp(pico0 + t * vp, 0, 1);
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    const ph = u + t * vel;
    const n = (Math.sin(ph * 61) + Math.sin(ph * 37 + 1) * 0.7 + Math.sin(ph * 113 + 2) * 0.5) / 2.2;
    const sub = clamp((t - 0.3) / 1.6, 0, 1);
    const g = Math.exp(-Math.pow((u - pk) / 0.05, 2)) * alt * ease.inOut(sub) * (1 + Math.sin(t * 9) * 0.04);
    return `${(u - 0.5) * w},${h / 2 - h * 0.12 - (n * ruido + g) * h * 0.78}`;
  }).join(" ");
  return (
    <g>
      {moldura && <rect x={-w / 2 - 16} y={-h / 2 - 16} width={w + 32} height={h + 32} rx={22} fill="#1c2230" stroke="#5a6a82" strokeWidth={6} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#0e1a1a" />
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={-w / 2} x2={w / 2} y1={-h / 2 + h * k} y2={-h / 2 + h * k} stroke="#244a3a" strokeWidth={1.5} />)}
      {[0.2, 0.4, 0.6, 0.8].map((k) => <line key={k} y1={-h / 2} y2={h / 2} x1={-w / 2 + w * k} x2={-w / 2 + w * k} stroke="#244a3a" strokeWidth={1.5} />)}
      <polyline points={pts} fill="none" stroke={cor} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

/** Galáxia/nebulosa suave espiral (cenário de fundo). props: r, cor, rot */
export const Galaxia: React.FC<P> = ({ t, r = 300, cor = "#b9a2ff", vel = 0.04 }) => {
  const g = useUid("gx");
  const rnd = mulberry32(5);
  const pts = Array.from({ length: 70 }, (_, i) => {
    const a = i * 0.45 + rnd() * 0.4, d = 14 + i * (r / 80) + rnd() * 18;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.45, s: 1.5 + rnd() * 3 };
  });
  return (
    <g transform={`rotate(${-18 + t * vel * 57})`} opacity={0.9}>
      <defs><radialGradient id={g}><stop offset="0" stopColor="#fff4d0" stopOpacity={0.9} /><stop offset="0.25" stopColor={cor} stopOpacity={0.45} /><stop offset="1" stopColor={cor} stopOpacity={0} /></radialGradient></defs>
      <ellipse rx={r} ry={r * 0.45} fill={`url(#${g})`} />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.s} fill="#fff" opacity={0.7} />)}
    </g>
  );
};

/** Cronômetro digital que conta de 0 a `max` segundos em `dur` s (origem = centro). */
export const Cronometro: React.FC<P> = ({ t, max = 72, dur = 3, w = 260, h = 110, em = 0 }) => {
  const k = clamp((t - em) / dur, 0, 1);
  const v = Math.round(k * max);
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#1c2230" stroke="#5a6a82" strokeWidth={6} />
      <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={10} fill="#0e1a1a" />
      <text x={0} y={h * 0.2} fontSize={h * 0.6} fontFamily="'Courier New',monospace" fontWeight={900} fill="#ffd27a" textAnchor="middle">{String(v).padStart(2, "0")}s</text>
    </g>
  );
};
