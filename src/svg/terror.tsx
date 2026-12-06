import React from "react";
import { tintar } from "./estilo";
import { mulberry32 } from "./util";

type P = { t: number; ctx: any; [k: string]: any };
const PELE = "#e0b080";

export const POSES_GABRIEL = ["pe", "anda", "olha", "celular", "carta"];

/** Gabriel (adulto) / policial (quepe). Origem nos pés, ~340px. pose: pe|anda|olha|celular|carta; maleta, quepe */
export const Gabriel: React.FC<P> = ({ t, pose = "pe", casaco = "#3f5a8a", maleta = false, quepe = false }) => {
  const resp = Math.sin(t * 2) * 1.5;
  const passo = pose === "anda" ? Math.sin(t * 5) : 0;
  const manga = { stroke: casaco, strokeWidth: 20, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const bracoSolto = (sx: number, ang: number) => (
    <g transform={`rotate(${ang} ${sx} -250)`}>
      <polyline points={`${sx},-250 ${sx * 1.15},-178 ${sx * 1.1},-118`} {...manga} />
      <circle cx={sx * 1.1} cy={-108} r={11} fill={PELE} />
    </g>
  );
  return (
    <g>
      {/* pernas */}
      <g transform={`rotate(${passo * 10} -16 -110)`}><rect x={-30} y={-112} width={26} height={104} rx={8} fill="#3a4060" /><rect x={-36} y={-12} width={36} height={12} rx={5} fill="#15151d" /></g>
      <g transform={`rotate(${-passo * 10} 16 -110)`}><rect x={4} y={-112} width={26} height={104} rx={8} fill="#3a4060" /><rect x={0} y={-12} width={36} height={12} rx={5} fill="#15151d" /></g>
      {maleta && (
        <g transform={`translate(78,${-8 + passo * 2})`}>
          <rect x={-40} y={-62} width={80} height={62} rx={8} fill="#8a5a33" />
          <rect x={-40} y={-62} width={80} height={14} rx={6} fill="#a8703f" />
          <path d="M-18 -62 L-18 -74 L18 -74 L18 -62" fill="none" stroke="#5b3a1f" strokeWidth={6} />
        </g>
      )}
      {/* braço esquerdo (do espectador) */}
      {pose === "carta" ? (
        <polyline points="-44,-250 -100,-196 -42,-190" {...manga} />
      ) : (
        bracoSolto(-44, pose === "anda" ? passo * 24 : 5)
      )}
      {/* tronco */}
      <path d={`M-52 ${-250 + resp} Q0 ${-270 + resp} 52 ${-250 + resp} L56 -104 Q0 -92 -56 -104 Z`} fill={casaco} />
      <path d={`M10 ${-258 + resp} Q50 ${-250 + resp} 56 -104 Q30 -96 10 -100 Z`} fill="#000" opacity={0.14} />
      <rect x={-52} y={-130} width={104} height={9} fill="#1d1d28" />
      <path d={`M-18 ${-258 + resp} L0 -224 L18 ${-258 + resp} Z`} fill="#e8e4d8" />
      {/* braço direito */}
      {pose === "celular" && <polyline points="44,-250 115,-215 43,-286" {...manga} />}
      {pose === "olha" && <polyline points="44,-250 100,-190 26,-196" {...manga} />}
      {pose === "carta" && <polyline points="44,-250 100,-196 42,-190" {...manga} />}
      {(pose === "pe" || pose === "anda") && bracoSolto(44, pose === "anda" ? -passo * 24 : -5)}
      {/* cabeça */}
      <rect x={-12} y={-276 + resp} width={24} height={24} fill={PELE} />
      <circle cx={0} cy={-302 + resp} r={32} fill={PELE} />
      <path d={`M-33 ${-306 + resp} Q-30 -346 4 -344 Q36 -342 33 ${-306 + resp} Q20 -326 -8 -322 Q-24 -318 -33 ${-306 + resp} Z`} fill="#2a1f1a" />
      <circle cx={-12} cy={-302 + resp} r={3.4} fill="#1b1b1b" />
      <circle cx={12} cy={-302 + resp} r={3.4} fill="#1b1b1b" />
      <path d={`M-9 ${-282 + resp} Q0 ${-287 + resp} 9 ${-282 + resp}`} fill="none" stroke="#7a4a33" strokeWidth={3} strokeLinecap="round" />
      {quepe && (
        <g>
          <path d={`M-36 ${-318 + resp} Q0 ${-372 + resp} 36 ${-318 + resp} Z`} fill="#1f2a44" />
          <rect x={-40} y={-322 + resp} width={80} height={11} rx={4} fill="#121a2e" />
          <circle cx={0} cy={-342 + resp} r={6} fill="#e0b85a" />
        </g>
      )}
      {/* mão direita + objetos */}
      {pose === "celular" && (
        <g transform={`translate(40,${-290 + resp})`}>
          <rect x={-12} y={-30} width={24} height={52} rx={6} fill="#14141c" transform="rotate(-8)" />
          <rect x={-8} y={-26} width={16} height={42} rx={4} fill="#7fd6ff" transform="rotate(-8)" />
          <circle cx={0} cy={0} r={11} fill={PELE} />
        </g>
      )}
      {pose === "olha" && (
        <g transform="translate(26,-200)">
          <circle cx={0} cy={-36} r={34} fill="#7fd6ff" opacity={0.14} />
          <rect x={-16} y={-44} width={32} height={58} rx={7} fill="#14141c" />
          <rect x={-12} y={-40} width={24} height={50} rx={5} fill="#7fd6ff" />
          <text x={0} y={-8} fontSize={26} fontWeight="bold" fill="#14141c" textAnchor="middle">?</text>
          <circle cx={0} cy={18} r={11} fill={PELE} />
        </g>
      )}
      {pose === "carta" && (
        <g transform="translate(0,-196)">
          <rect x={-62} y={-48} width={124} height={92} rx={4} fill="#efe6cf" transform="rotate(-3)" />
          <rect x={-50} y={-38} width={42} height={40} rx={3} fill="#9a8a70" transform="rotate(-3)" />
          <circle cx={-30} cy={-24} r={8} fill="#3a2a22" transform="rotate(-3)" />
          {[6, 18, 30].map((y) => <rect key={y} x={y === 30 ? -2 : 0} y={-34 + y} width={y === 30 ? 40 : 52} height={4} rx={2} fill="#b3342e" transform="rotate(-3)" />)}
          <circle cx={-46} cy={4} r={10} fill={PELE} />
          <circle cx={46} cy={4} r={10} fill={PELE} />
        </g>
      )}
    </g>
  );
};

/** Helena, 8 anos, camisola. Origem nos pés, ~230px */
export const Helena: React.FC<P> = ({ t }) => {
  const resp = Math.sin(t * 1.6) * 1.2;
  return (
    <g>
      <rect x={-16} y={-70} width={12} height={70} rx={5} fill="#d9d2dc" />
      <rect x={4} y={-70} width={12} height={70} rx={5} fill="#d9d2dc" />
      <path d={`M-12 ${-130 + resp} L-70 ${-132 + resp} L-60 -80 L-8 -80 Z`} fill="#d9d2dc" transform="scale(-1,1)" opacity={0} />
      <rect x={-52} y={-136 + resp} width={13} height={64} rx={6} fill="#d9d2dc" />
      <rect x={39} y={-136 + resp} width={13} height={64} rx={6} fill="#d9d2dc" />
      <path d={`M-34 ${-140 + resp} L34 ${-140 + resp} L50 -52 L-50 -52 Z`} fill="#eceaf6" />
      <path d={`M6 ${-140 + resp} L34 ${-140 + resp} L50 -52 L12 -52 Z`} fill="#000" opacity={0.1} />
      <path d={`M-30 -92 Q0 -80 30 -92`} fill="none" stroke="#c9c4de" strokeWidth={4} />
      <path d={`M-30 ${-196 + resp} Q-46 -120 -34 -92 L-20 -100 L-18 -190 Z`} fill="#17121a" />
      <path d={`M30 ${-196 + resp} Q46 -120 34 -92 L20 -100 L18 -190 Z`} fill="#17121a" />
      <circle cx={0} cy={-176 + resp} r={28} fill="#efe3e0" />
      <path d={`M-30 ${-180 + resp} Q-28 -214 0 -212 Q28 -214 30 ${-180 + resp} Q12 -196 0 -194 Q-12 -196 -30 ${-180 + resp} Z`} fill="#17121a" />
      <ellipse cx={-10} cy={-174 + resp} rx={4} ry={5.5} fill="#1b1b1b" />
      <ellipse cx={10} cy={-174 + resp} rx={4} ry={5.5} fill="#1b1b1b" />
      <path d={`M-6 ${-158 + resp} Q0 ${-155 + resp} 6 ${-158 + resp}`} fill="none" stroke="#b07a7a" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

/** Casa antiga (fachada), base no centro. props: w, h, cor, telhado, luz (janela de cima acesa), prof */
export const Casa: React.FC<P> = ({ t, ctx, w = 700, h = 560, cor = "#8a8478", telhado = "#3a3340", luz = true, prof = 0.15 }) => {
  const par = tintar(cor, ctx, prof);
  const tel = tintar(telhado, ctx, prof);
  const corpo = h * 0.62;
  const jan = (x: number, y: number, acesa: boolean) => (
    <g>
      <rect x={x - 38} y={y - 54} width={76} height={108} rx={6} fill="#2a2630" />
      <rect x={x - 32} y={y - 48} width={64} height={96} rx={4} fill={acesa ? "#ffd27a" : "#3a4258"} opacity={acesa ? 0.9 + Math.sin(t * 7) * 0.05 : 1} />
      <rect x={x - 2} y={y - 48} width={4} height={96} fill="#2a2630" />
      <rect x={x - 32} y={y - 2} width={64} height={4} fill="#2a2630" />
    </g>
  );
  return (
    <g>
      <rect x={-w * 0.62} y={-6} width={w * 1.24} height={12} rx={6} fill="#000" opacity={0.12} />
      <rect x={-w / 2} y={-corpo} width={w} height={corpo} fill={par} />
      <rect x={w * 0.1} y={-corpo} width={w * 0.4} height={corpo} fill="#000" opacity={0.1} />
      {[[-w * 0.3, -corpo * 0.8, 60, 30], [w * 0.2, -corpo * 0.3, 80, 40], [-w * 0.1, -corpo * 0.55, 40, 24]].map(([x, y, a, b], i) => <rect key={i} x={x} y={y} width={a} height={b} rx={6} fill="#b8b0a0" opacity={0.35} />)}
      <path d={`M${-w / 2 - 30} ${-corpo} L0 ${-h} L${w / 2 + 30} ${-corpo} Z`} fill={tel} />
      <path d={`M0 ${-h} L${w / 2 + 30} ${-corpo} L${w * 0.15} ${-corpo} Z`} fill="#000" opacity={0.18} />
      <rect x={w * 0.28} y={-h + 20} width={44} height={110} fill={tel} />
      {jan(-w * 0.27, -corpo * 0.72, false)}
      {jan(w * 0.27, -corpo * 0.72, luz)}
      {jan(-w * 0.3, -corpo * 0.26, false)}
      {jan(w * 0.3, -corpo * 0.26, false)}
      <rect x={-46} y={-150} width={92} height={150} rx={8} fill="#4a3426" />
      <circle cx={26} cy={-76} r={6} fill="#e0b85a" />
      <rect x={-70} y={0} width={140} height={14} fill="#6b665e" />
    </g>
  );
};

/** Sala/quarto interno: parede + rodapé + piso. Origem = linha do piso (y = hy), cobre a tela toda. props: parede, piso, descascada, listras */
export const Sala: React.FC<P> = ({ parede = "#5a5560", piso = "#2f2a33", descascada = true }) => {
  const rnd = mulberry32(21);
  return (
    <g>
      <rect x={-200} y={-1400} width={1480} height={1400} fill={parede} />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 90 - 40} y={-1400} width={44} height={1400} fill="#000" opacity={0.05} />)}
      {descascada && Array.from({ length: 6 }, (_, i) => {
        const x = rnd() * 980, y = -300 - rnd() * 700, a = 60 + rnd() * 110;
        return <path key={i} d={`M${x} ${y} q${a * 0.5} ${-a * 0.3} ${a} 0 q${a * 0.1} ${a * 0.6} ${-a * 0.3} ${a * 0.9} q${-a * 0.4} ${-a * 0.2} ${-a * 0.7} ${-a * 0.9} Z`} fill="#8a8272" opacity={0.45} />;
      })}
      <rect x={-200} y={-70} width={1480} height={70} fill="#3a3540" />
      <rect x={-200} y={0} width={1480} height={1000} fill={piso} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-200} y={30 + i * i * 14} width={1480} height={3} fill="#000" opacity={0.18} />)}
    </g>
  );
};

/** Porta. Origem na base/centro. props: w, h, cor, aberta (0–1), luz (cor da luz que escapa, vazio = escuro) */
export const Porta: React.FC<P> = ({ w = 240, h = 500, cor = "#6b4a33", aberta = 0, luz = "", trava = false }) => {
  const a = aberta;
  const x0 = -w / 2 + 10;
  const fim = x0 + (w - 20) * (1 - a * 0.82);
  const dy = a * 34;
  return (
    <g>
      <rect x={-w / 2 - 12} y={-h - 12} width={w + 24} height={h + 12} rx={6} fill="#2a2228" />
      <rect x={-w / 2 + 6} y={-h + 6} width={w - 12} height={h - 6} fill={a > 0 ? (luz || "#0d0a10") : "#1b1520"} />
      {a > 0 && luz && <path d={`M${-w / 2 + 6} 0 L${w / 2 - 6} 0 L${w * 0.9} ${h * 0.22} L${-w * 0.9} ${h * 0.22} Z`} fill={luz} opacity={0.25} />}
      <path d={`M${x0} ${-h + 10} L${fim} ${-h + 10 + dy} L${fim} ${-dy} L${x0} 0 Z`} fill={cor} />
      <path d={`M${(x0 + fim) / 2} ${-h + 10 + dy / 2} L${fim} ${-h + 10 + dy} L${fim} ${-dy} L${(x0 + fim) / 2} ${-dy / 2} Z`} fill="#000" opacity={0.14} />
      {[[0.08, 0.4], [0.5, 0.92]].map(([f1, f2], i) => {
        const xl = x0 + (fim - x0) * 0.14, xr = x0 + (fim - x0) * 0.86;
        const top = (x: number) => -h + 10 + (dy * (x - x0)) / (fim - x0);
        const bot = (x: number) => -(dy * (x - x0)) / (fim - x0);
        const y = (x: number, f: number) => top(x) + f * (bot(x) - top(x));
        return <path key={i} d={`M${xl} ${y(xl, f1)} L${xr} ${y(xr, f1)} L${xr} ${y(xr, f2)} L${xl} ${y(xl, f2)} Z`} fill="none" stroke="#000" strokeWidth={4} opacity={0.25} />;
      })}
      <circle cx={fim - 20} cy={-h * 0.46 - dy / 2} r={8} fill="#e0b85a" />
      {trava && <g transform={`translate(${fim - 20},${-h * 0.4 - dy / 2})`}><rect x={-12} y={-4} width={24} height={44} rx={8} fill="#e0b85a" /><circle cx={0} cy={12} r={6} fill="#2a2228" /><rect x={-2} y={14} width={4} height={16} fill="#2a2228" /></g>}
    </g>
  );
};

/** Relógio de parede parado às 3h17. Origem no centro. props: r */
export const Relogio: React.FC<P> = ({ r = 110 }) => (
  <g>
    <circle cx={0} cy={0} r={r + 14} fill="#4a3426" />
    <circle cx={0} cy={0} r={r} fill="#e9dfc6" />
    <circle cx={0} cy={0} r={r} fill="#000" opacity={0.08} transform="translate(8,8)" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180;
      return <line key={i} x1={Math.sin(a) * r * 0.82} y1={-Math.cos(a) * r * 0.82} x2={Math.sin(a) * r * 0.94} y2={-Math.cos(a) * r * 0.94} stroke="#3a2a22" strokeWidth={i % 3 === 0 ? 7 : 4} strokeLinecap="round" />;
    })}
    <line x1={0} y1={0} x2={Math.sin((98.5 * Math.PI) / 180) * r * 0.5} y2={-Math.cos((98.5 * Math.PI) / 180) * r * 0.5} stroke="#2a1f1a" strokeWidth={9} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin((102 * Math.PI) / 180) * r * 0.76} y2={-Math.cos((102 * Math.PI) / 180) * r * 0.76} stroke="#2a1f1a" strokeWidth={6} strokeLinecap="round" />
    <circle cx={0} cy={0} r={8} fill="#b3342e" />
  </g>
);

/** Móvel coberto por lençol. Origem na base/centro. props: w, h, cor */
export const Lencol: React.FC<P> = ({ w = 380, h = 240, cor = "#d6d2c6" }) => (
  <g>
    <path d={`M${-w / 2} 0 C${-w / 2} ${-h * 0.8} ${-w * 0.3} ${-h} 0 ${-h} C${w * 0.3} ${-h} ${w / 2} ${-h * 0.8} ${w / 2} 0 L${w * 0.36} -10 L${w * 0.2} 0 L${w * 0.04} -12 L${-w * 0.14} 0 L${-w * 0.3} -10 Z`} fill={cor} />
    <path d={`M${w * 0.05} ${-h} C${w * 0.3} ${-h} ${w / 2} ${-h * 0.8} ${w / 2} 0 L${w * 0.36} -10 L${w * 0.2} 0 L${w * 0.1} -h Z`} fill="#000" opacity={0.12} />
    {[-0.2, 0.05, 0.25].map((k, i) => <path key={i} d={`M${w * k} ${-h * 0.9} Q${w * (k + 0.04)} ${-h * 0.5} ${w * (k - 0.02)} -14`} fill="none" stroke="#000" strokeWidth={4} opacity={0.12} />)}
  </g>
);

/** Boneca de porcelana sentada, ~170px. A cabeça inclina devagar. */
export const Boneca: React.FC<P> = ({ t }) => {
  const tilt = Math.sin(t * 0.7) * 5;
  const olho = Math.sin(t * 0.9) * 2.5;
  return (
    <g>
      <rect x={-34} y={-26} width={22} height={26} rx={8} fill="#efe3e0" />
      <rect x={12} y={-26} width={22} height={26} rx={8} fill="#efe3e0" />
      <rect x={-34} y={-12} width={22} height={12} rx={5} fill="#17121a" />
      <rect x={12} y={-12} width={22} height={12} rx={5} fill="#17121a" />
      <path d="M-44 -26 Q0 -50 44 -26 L56 -90 Q0 -108 -56 -90 Z" fill="#2f3f6a" />
      <path d="M-30 -80 Q0 -66 30 -80" fill="none" stroke="#efe3e0" strokeWidth={6} />
      <rect x={-72} y={-94} width={18} height={56} rx={8} fill="#efe3e0" />
      <rect x={54} y={-94} width={18} height={56} rx={8} fill="#efe3e0" />
      <g transform={`rotate(${tilt} 0 -100)`}>
        <circle cx={0} cy={-136} r={44} fill="#f3e9e6" />
        <path d="M-46 -132 Q-50 -190 0 -186 Q50 -190 46 -132 Q40 -166 0 -166 Q-40 -166 -46 -132 Z" fill="#17121a" />
        {[-48, 48].map((x) => <circle key={x} cx={x} cy={-120} r={14} fill="#17121a" />)}
        <circle cx={-16} cy={-134} r={7} fill="#1b1b1b" /><circle cx={16} cy={-134} r={7} fill="#1b1b1b" />
        <circle cx={-16 + olho} cy={-136} r={2.6} fill="#fff" /><circle cx={16 + olho} cy={-136} r={2.6} fill="#fff" />
        <circle cx={-26} cy={-118} r={8} fill="#e8a0a0" opacity={0.6} /><circle cx={26} cy={-118} r={8} fill="#e8a0a0" opacity={0.6} />
        <path d="M-9 -112 Q0 -106 9 -112" fill="none" stroke="#b3342e" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Escrivaninha. Origem na base/centro. props: w, h, boneca */
export const Escrivaninha: React.FC<P> = ({ t, ctx, w = 420, h = 300, boneca = true }) => (
  <g>
    <rect x={-w / 2} y={-h} width={w} height={22} rx={6} fill="#8a6240" />
    <rect x={-w / 2 + 14} y={-h + 22} width={22} height={h - 22} fill="#6b4a33" />
    <rect x={w / 2 - 36} y={-h + 22} width={22} height={h - 22} fill="#6b4a33" />
    <rect x={-w / 2 + 50} y={-h + 22} width={w * 0.36} height={90} rx={4} fill="#7a5638" />
    <circle cx={-w / 2 + 50 + w * 0.18} cy={-h + 66} r={7} fill="#e0b85a" />
    {boneca && <g transform={`translate(${w * 0.18},${-h})`}><Boneca t={t} ctx={ctx} /></g>}
    <g transform={`translate(${-w * 0.25},${-h})`}><rect x={-34} y={-14} width={68} height={14} fill="#c9573a" /><rect x={-28} y={-28} width={56} height={14} fill="#4a7ab8" /></g>
  </g>
);

/** Cama arrumada. Origem na base/centro. props: w */
export const Cama: React.FC<P> = ({ w = 500 }) => (
  <g>
    <rect x={-w / 2} y={-200} width={26} height={200} rx={8} fill="#6b4a33" />
    <rect x={w / 2 - 26} y={-140} width={26} height={140} rx={8} fill="#6b4a33" />
    <rect x={-w / 2 + 20} y={-110} width={w - 40} height={100} rx={14} fill="#efe6d8" />
    <rect x={-w / 2 + 28} y={-150} width={130} height={56} rx={22} fill="#fff7ee" />
    <rect x={-w / 2 + 20} y={-96} width={w - 40} height={80} rx={14} fill="#d98aa5" />
    <rect x={-w / 2 + 20} y={-96} width={w - 40} height={20} rx={10} fill="#e8a8c0" />
    <rect x={-w / 2 + 120} y={-90} width={20} height={74} fill="#c26a88" opacity={0.6} />
    <rect x={-w / 2 + 14} y={-10} width={w - 28} height={10} rx={4} fill="#4a3426" />
  </g>
);

/** Brinquedos organizados em fileira. props: w */
export const Brinquedos: React.FC<P> = ({ w = 360 }) => (
  <g>
    <rect x={-w / 2} y={-8} width={w} height={8} rx={3} fill="#000" opacity={0.15} />
    <circle cx={-w * 0.35} cy={-36} r={36} fill="#d9534f" />
    <rect x={-w * 0.2} y={-52} width={52} height={52} rx={6} fill="#4a7ab8" />
    <rect x={-w * 0.2 + 52} y={-40} width={44} height={40} rx={6} fill="#e0b85a" />
    <circle cx={w * 0.12} cy={-44} r={26} fill="#a8703f" />
    <circle cx={w * 0.12 - 18} cy={-66} r={10} fill="#a8703f" /><circle cx={w * 0.12 + 18} cy={-66} r={10} fill="#a8703f" />
    <rect x={w * 0.12 - 24} y={-26} width={48} height={26} rx={10} fill="#a8703f" />
    <rect x={w * 0.3} y={-64} width={44} height={64} rx={6} fill="#5aa86b" />
  </g>
);

/** Celular tocando. Origem no centro, ~300px. props: sinal (barras riscadas), toca */
export const Celular: React.FC<P> = ({ t, toca = true, sinal = true }) => {
  const tremor = toca ? Math.sin(t * 24) * 3 : 0;
  return (
    <g transform={`rotate(${tremor})`}>
      {toca && [0, 1, 2].map((i) => {
        const f = (t * 1.1 + i / 3) % 1;
        return <circle key={i} cx={0} cy={0} r={150 + f * 190} fill="none" stroke="#7fd6ff" strokeWidth={6} opacity={(1 - f) * 0.45} />;
      })}
      <rect x={-84} y={-160} width={168} height={320} rx={26} fill="#14141c" />
      <rect x={-74} y={-148} width={148} height={296} rx={18} fill="#7fd6ff" />
      <rect x={-74} y={-148} width={148} height={296} rx={18} fill="#2a6a9a" opacity={0.25} />
      {sinal && (
        <g transform="translate(-52,-124)">
          {[10, 18, 26, 34].map((h, i) => <rect key={i} x={i * 11} y={34 - h} width={7} height={h} rx={2} fill="#14141c" opacity={0.7} />)}
          <line x1={-6} y1={36} x2={50} y2={-4} stroke="#d9534f" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      <circle cx={0} cy={-8} r={46} fill="#14141c" opacity={0.85} />
      <text x={0} y={14} fontSize={70} fontWeight="bold" fill="#fff" textAnchor="middle">?</text>
      <rect x={-46} y={78} width={92} height={22} rx={11} fill="#5aa86b" />
    </g>
  );
};

/** Carro (sedã) de lado, base nas rodas, ~420 larg., proa à direita. Faróis acesos */
export const Carro: React.FC<P> = ({ t, cor = "#c0392b" }) => {
  const giro = t * 600;
  const roda = (x: number) => (
    <g transform={`translate(${x},-44)`}>
      <circle r={44} fill="#15151d" />
      <circle r={24} fill="#8a8a96" />
      <g transform={`rotate(${giro})`}>{[0, 90, 180, 270].map((a) => <rect key={a} x={-3} y={-22} width={6} height={20} fill="#15151d" transform={`rotate(${a})`} />)}</g>
    </g>
  );
  return (
    <g>
      <path d="M150 -62 L520 -62 L700 -62 L700 -130" fill="none" opacity={0} />
      <path d="M-10 -90 L440 -40 L440 -150 Z" fill="#ffe9a0" opacity={0.22} />
      <g transform="translate(-210,0)">
        <path d="M0 -46 L0 -96 Q0 -112 30 -118 L120 -128 Q160 -190 220 -192 L320 -192 Q364 -190 392 -134 L412 -128 Q430 -120 430 -96 L430 -46 Z" fill={cor} />
        <path d="M200 -46 L430 -46 L430 -96 Q430 -120 412 -128 L392 -134 Q380 -112 360 -110 L200 -110 Z" fill="#000" opacity={0.14} />
        <path d="M140 -128 Q172 -180 224 -182 L248 -182 L248 -128 Z" fill="#a8d8ee" />
        <path d="M262 -182 L318 -182 Q352 -180 372 -134 L262 -134 Z" fill="#a8d8ee" />
        <rect x={-6} y={-92} width={22} height={18} rx={6} fill="#ffe9a0" transform="translate(0,0)" opacity={0.0} />
        <rect x={406} y={-100} width={26} height={20} rx={8} fill="#fff3b0" />
        <rect x={-4} y={-98} width={18} height={18} rx={6} fill="#b3342e" />
        {roda(100)}{roda(332)}
      </g>
    </g>
  );
};

/** Estrada em perspectiva. Origem = ponto de fuga (centro do horizonte). props: h (comprimento até a base da tela), wBase */
export const Estrada: React.FC<P> = ({ t, h = 780, wBase = 1500, cor = "#2d2b38", faixa = "#d9c98a" }) => (
  <g>
    <path d={`M-6 0 L6 0 L${wBase / 2} ${h} L${-wBase / 2} ${h} Z`} fill={cor} />
    <path d={`M0 0 L6 0 L${wBase / 2} ${h} L${wBase * 0.05} ${h} Z`} fill="#000" opacity={0.1} />
    {Array.from({ length: 7 }, (_, i) => {
      const f = ((i + ((t * 0.5) % 1)) / 7);
      const y = h * f * f, s = f * f;
      return <rect key={i} x={-3 - 14 * s} y={y} width={6 + 28 * s} height={10 + 70 * s} fill={faixa} opacity={0.5 + 0.5 * f} />;
    })}
  </g>
);

/** Lápide. Origem na base/centro. props: w, h, cor */
export const Lapide: React.FC<P> = ({ w = 130, h = 190, cor = "#8c8a96" }) => (
  <g>
    <path d={`M${-w / 2} 0 L${-w / 2} ${-h * 0.7} Q${-w / 2} ${-h} 0 ${-h} Q${w / 2} ${-h} ${w / 2} ${-h * 0.7} L${w / 2} 0 Z`} fill={cor} />
    <path d={`M0 ${-h} Q${w / 2} ${-h} ${w / 2} ${-h * 0.7} L${w / 2} 0 L0 0 Z`} fill="#000" opacity={0.14} />
    <rect x={-5} y={-h * 0.82} width={10} height={h * 0.4} fill="#5a5866" />
    <rect x={-18} y={-h * 0.72} width={36} height={9} fill="#5a5866" />
    <ellipse cx={0} cy={4} rx={w * 0.7} ry={10} fill="#000" opacity={0.2} />
  </g>
);

/** Feixe de lanterna. Origem na lâmpada. props: len, ang (graus, 0 = direita) */
export const Lanterna: React.FC<P> = ({ t, len = 420, ang = 0 }) => {
  const a = ang + Math.sin(t * 1.3 + len) * 4;
  return (
    <g transform={`rotate(${a})`}>
      <path d={`M0 0 L${len} ${-len * 0.2} L${len} ${len * 0.2} Z`} fill="#fff0a0" opacity={0.28} />
      <path d={`M0 0 L${len * 0.7} ${-len * 0.1} L${len * 0.7} ${len * 0.1} Z`} fill="#fff0a0" opacity={0.25} />
      <circle cx={0} cy={0} r={10} fill="#fff7c8" />
    </g>
  );
};
