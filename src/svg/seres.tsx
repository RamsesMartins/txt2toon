import React from "react";

type P = { t: number; ctx: any; [k: string]: any };
const PELE = "#d9a066";

type Pose = { manto: boolean; bracoE: number; bracoD: number; cajado: boolean; arco: boolean; corda: boolean; capuz: boolean; tunica: string; inclinar: number };
export const POSES: Record<string, Pose> = {
  pe: { manto: true, bracoE: 8, bracoD: -8, cajado: false, arco: false, corda: false, capuz: false, tunica: "#c9573a", inclinar: 0 },
  mastro: { manto: false, bracoE: 14, bracoD: -14, cajado: false, arco: false, corda: true, capuz: false, tunica: "#c9573a", inclinar: 0 },
  mendigo: { manto: false, bracoE: 10, bracoD: -35, cajado: true, arco: false, corda: false, capuz: true, tunica: "#6c6a62", inclinar: 6 },
  arco: { manto: true, bracoE: 100, bracoD: 70, cajado: false, arco: true, corda: false, capuz: false, tunica: "#c9573a", inclinar: 0 },
  olhando: { manto: true, bracoE: 8, bracoD: -150, cajado: false, arco: false, corda: false, capuz: false, tunica: "#c9573a", inclinar: 0 },
};

/** Odisseu — origem nos pés, ~300px de altura */
export const Heroi: React.FC<P> = ({ t, pose = "pe", tunica, anim }) => {
  const p = POSES[pose] ?? POSES.pe;
  const cor = tunica ?? p.tunica;
  const resp = Math.sin(t * 2) * 1.5;
  // vivacidade: pernas/braços balançam ao andar/correr; braços respiram parado; piscar; manto esvoaça mais em movimento
  const anda = anim === "andar" || anim === "correr";
  const fase = t * (anim === "correr" ? 12 : 8);
  const amp = anim === "correr" ? 40 : 26;
  const perna = anda ? Math.sin(fase) * amp : 0;
  const gesto = anim === "gesticular" ? Math.sin(t * 4.5) * 16 : 0;
  const bE = p.bracoE + (anda ? -perna * 0.9 : Math.sin(t * 1.7) * 4);
  const bD = p.bracoD + (anda ? perna * 0.9 : Math.sin(t * 1.7 + 1.6) * 4) + gesto;
  const piscar = t % 3.4 < 0.12 ? 0.5 : 3.2;
  const manto = anda ? Math.sin(fase * 0.5) * 14 : Math.sin(t * 2) * 6;
  const braco = (x: number, ang: number) => (
    <g transform={`translate(${x},-205) rotate(${ang})`}>
      <rect x={-8} y={0} width={16} height={86} rx={8} fill={PELE} />
    </g>
  );
  return (
    <g transform={`rotate(${p.inclinar})`}>
      {pose === "mastro" && <rect x={-9} y={-420} width={18} height={420} fill="#7a4a24" />}
      {p.manto && (
        <path d={`M-38 -215 C-70 -150 -64 -80 -${52 + manto} -30 L-30 -60 Z`} fill="#8a2d2d" />
      )}
      {/* pernas */}
      <g transform={`translate(-15,-112) rotate(${perna})`}>
        <rect x={-9} y={0} width={18} height={110} fill={PELE} />
        <rect x={-13} y={104} width={26} height={8} rx={3} fill="#4b3621" />
      </g>
      <g transform={`translate(15,-112) rotate(${-perna})`}>
        <rect x={-9} y={0} width={18} height={110} fill={PELE} />
        <rect x={-11} y={104} width={26} height={8} rx={3} fill="#4b3621" />
      </g>
      {braco(-40, bE)}
      {/* túnica */}
      <path d={`M-40 ${-218 + resp} L40 ${-218 + resp} L50 -92 L-50 -92 Z`} fill={cor} />
      <rect x={-46} y={-140} width={92} height={10} fill="#e0b85a" />
      {braco(40, bD)}
      {p.corda && [0, 1, 2].map((i) => <line key={i} x1={-48} y1={-200 + i * 28} x2={48} y2={-178 + i * 28} stroke="#c9a66b" strokeWidth={7} />)}
      {/* cabeça */}
      <circle cx={0} cy={-250 + resp} r={32} fill={PELE} />
      {!p.capuz && <path d={`M-33 ${-252 + resp} C-34 -292 34 -292 33 ${-252 + resp} C20 -270 -20 -270 -33 ${-252 + resp}Z`} fill="#3b2418" />}
      <path d={`M-30 ${-246 + resp} C-30 -205 30 -205 30 ${-246 + resp} C22 -226 -22 -226 -30 ${-246 + resp}Z`} fill="#3b2418" />
      <ellipse cx={-11} cy={-254 + resp} rx={3.2} ry={piscar} fill="#222" />
      <ellipse cx={11} cy={-254 + resp} rx={3.2} ry={piscar} fill="#222" />
      {!p.capuz && <path d={`M-25 ${-274 + resp} Q-8 ${-292 + resp} -2 ${-342 + resp} Q16 ${-300 + resp} 25 ${-274 + resp} Q0 ${-284 + resp} -25 ${-274 + resp} Z`} fill="#d9d2b4" />}
      {p.capuz && <path d={`M-42 ${-218} C-52 -300 52 -300 42 -218 C28 -236 -28 -236 -42 -218Z`} fill="#55534d" />}
      {p.cajado && <rect x={62} y={-250} width={10} height={250} rx={5} fill="#6b4a2b" transform="rotate(4)" />}
      {p.arco && (
        <g transform="translate(70,-200)">
          <path d="M0 -90 Q72 0 0 90" fill="none" stroke="#6b3d1c" strokeWidth={9} strokeLinecap="round" />
          <line x1={0} y1={-90} x2={-36} y2={0} stroke="#e8dcc0" strokeWidth={2.5} />
          <line x1={-36} y1={0} x2={0} y2={90} stroke="#e8dcc0" strokeWidth={2.5} />
        </g>
      )}
    </g>
  );
};

/** Polifemo — ~520px de altura */
export const Ciclope: React.FC<P> = ({ t, cego = false }) => {
  const braco = Math.sin(t * 1.6) * 6;
  return (
    <g>
      <rect x={-70} y={-200} width={52} height={200} rx={20} fill="#9a6b4a" />
      <rect x={18} y={-200} width={52} height={200} rx={20} fill="#9a6b4a" />
      <path d="M-120 -190 C-150 -330 -90 -420 0 -420 C90 -420 150 -330 120 -190 Z" fill="#a8764f" />
      <path d="M-110 -200 L110 -200 L96 -140 L-96 -140 Z" fill="#6b4a2b" />
      {/* braços */}
      <g transform={`translate(-125,-370) rotate(${24 + braco})`}><rect x={-26} y={0} width={52} height={200} rx={24} fill="#a8764f" /></g>
      <g transform={`translate(125,-370) rotate(${-24 - braco})`}><rect x={-26} y={0} width={52} height={200} rx={24} fill="#a8764f" /></g>
      {/* cabeça */}
      <circle cx={0} cy={-470} r={88} fill="#b8845a" />
      <path d="M-92 -480 C-100 -580 100 -580 92 -480 C60 -540 -60 -540 -92 -480Z" fill="#2c1a10" />
      <ellipse cx={0} cy={-478} rx={38} ry={32} fill="#f3ecd8" />
      {cego ? (
        <>
          <path d="M-30 -478 Q0 -498 30 -478" fill="none" stroke="#3b2418" strokeWidth={6} />
          <circle cx={0} cy={-472} r={9} fill="#b81d1d" />
        </>
      ) : (
        <circle cx={Math.sin(t * 0.9) * 12} cy={-478} r={17} fill="#2f6f3f"><title>olho</title></circle>
      )}
      {!cego && <circle cx={Math.sin(t * 0.9) * 12} cy={-478} r={8} fill="#111" />}
      <path d="M-44 -430 Q0 -396 44 -430 Q0 -410 -44 -430Z" fill="#3b0f0f" />
      <path d="M-54 -516 L-8 -504" stroke="#2c1a10" strokeWidth={9} strokeLinecap="round" />
      <path d="M54 -516 L8 -504" stroke="#2c1a10" strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

export const Sereia: React.FC<P> = ({ t, cor = "#3fb6a8", ph = 0 }) => {
  const sw = Math.sin(t * 1.8 + ph);
  return (
    <g>
      {/* cauda */}
      <path d={`M-20 0 C-40 40 ${-10 + sw * 14} 80 ${20 + sw * 22} 110 L${60 + sw * 26} 90 L${52 + sw * 26} 130 L${10 + sw * 20} 125 C${-40 + sw * 6} 80 -50 30 -20 0Z`} fill={cor} />
      {/* cabelo */}
      <path d={`M-22 -120 C-60 -90 ${-52 + sw * 8} -30 ${-40 + sw * 14} 20 L-18 -30 Z`} fill="#c0392b" />
      <path d="M-22 -2 C-26 -50 -20 -80 0 -88 C20 -80 26 -50 22 -2Z" fill="#e9b88a" />
      <rect x={-22} y={-60} width={44} height={18} fill={cor} opacity={0.9} />
      <g transform={`translate(-22,-82) rotate(${-120 + sw * 10})`}><rect x={-6} y={0} width={12} height={60} rx={6} fill="#e9b88a" /></g>
      <g transform={`translate(22,-82) rotate(${120 - sw * 10})`}><rect x={-6} y={0} width={12} height={60} rx={6} fill="#e9b88a" /></g>
      <circle cx={0} cy={-108} r={22} fill="#e9b88a" />
      <path d="M-24 -112 C-26 -142 26 -142 24 -112 C14 -128 -14 -128 -24 -112Z" fill="#c0392b" />
      <ellipse cx={0} cy={-98} rx={6} ry={4 + (sw + 1) * 3} fill="#7a1f1f" />
    </g>
  );
};

export const Cila: React.FC<P> = ({ t }) => {
  const cabecas = Array.from({ length: 6 }, (_, i) => {
    const bx = -110 + i * 44;
    const hx = bx + (i - 2.5) * 46 + Math.sin(t * 1.3 + i * 1.1) * 40;
    const hy = -400 - (i % 3) * 36 + Math.cos(t * 1.7 + i) * 24;
    const cx = bx + Math.sin(t + i) * 60;
    return (
      <g key={i}>
        <path d={`M${bx} -120 Q${cx} ${(-120 + hy) / 2 - 40} ${hx} ${hy}`} fill="none" stroke="#5b3a7a" strokeWidth={30} strokeLinecap="round" />
        <g transform={`translate(${hx},${hy}) rotate(${(hx - bx) * 0.12})`}>
          <ellipse cx={0} cy={0} rx={38} ry={30} fill="#6d4a92" />
          <path d="M-8 6 L30 22 L36 6 Z" fill="#2a0a18" />
          {[-2, 8, 18, 28].map((x) => <path key={x} d={`M${x} 6 l5 12 l5 -12Z`} fill="#fff" />)}
          <circle cx={-12} cy={-8} r={7} fill="#ffe14d" />
          <circle cx={-12} cy={-8} r={3} fill="#111" />
        </g>
      </g>
    );
  });
  return (
    <g>
      <path d="M-210 0 L-170 -120 L-60 -160 L60 -170 L190 -110 L230 0 Z" fill="#4a4a58" />
      {cabecas}
    </g>
  );
};

export const Cavalo: React.FC<P> = ({ t }) => (
  <g>
    {/* patas */}
    {[-130, -80, 60, 100].map((x, i) => (
      <g key={i}>
        <rect x={x - 18} y={-140} width={36} height={112} fill="#8d5a2b" />
        <circle cx={x} cy={-22} r={22} fill="#3d2a18" />
        <circle cx={x} cy={-22} r={8} fill="#8d5a2b" />
      </g>
    ))}
    {/* corpo */}
    <rect x={-170} y={-250} width={300} height={130} rx={26} fill="#a8703a" />
    {[-120, -60, 0, 60].map((x) => <line key={x} x1={x} y1={-246} x2={x} y2={-124} stroke="#7d5126" strokeWidth={4} />)}
    <path d="M-170 -230 C-210 -220 -222 -170 -204 -130 L-176 -150 Z" fill="#8d5a2b" />
    {/* pescoço e cabeça */}
    <path d="M70 -250 L130 -250 L196 -366 L150 -388 L96 -310 Z" fill="#a8703a" />
    <path d="M150 -388 L238 -356 L262 -318 L232 -304 L196 -326 L168 -312 Z" fill="#b6803f" />
    <path d="M160 -388 L168 -424 L186 -388Z" fill="#8d5a2b" />
    <circle cx={190} cy={-352} r={6} fill="#1a0f08" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={116 + i * 14 - 4} y={-380 + i * 18 - 6} width={14} height={30} rx={4} fill="#4a2c12" transform={`rotate(${-34}, ${116 + i * 14}, ${-380 + i * 18})`} />)}
    <path d="M-160 -240 L-80 -240" stroke="#e8d3a2" strokeWidth={3} opacity={0.4} />
  </g>
);

export const Navio: React.FC<P> = ({ t, vela = "#f3e6c8", cor = "#7a3b1e", remos = true, heroi = "" }) => {
  const sopro = Math.sin(t * 1.3) * 10;
  return (
    <g>
      {remos &&
        Array.from({ length: 5 }, (_, i) => {
          const x = -120 + i * 60;
          const a = 28 + Math.sin(t * 2.2 + i * 0.5) * 12;
          return <line key={i} x1={x} y1={-40} x2={x + Math.cos((a * Math.PI) / 180) * 120 * -1 + 20} y2={-40 + Math.sin((a * Math.PI) / 180) * 120 + 20} stroke="#caa56a" strokeWidth={6} strokeLinecap="round" />;
        })}
      {/* mastro e vela */}
      <rect x={-6} y={-350} width={12} height={290} fill="#5a3a1c" />
      <rect x={-175} y={-330} width={350} height={10} rx={4} fill="#5a3a1c" />
      <path d={`M-165 -322 Q0 ${-300 + sopro} 165 -322 L165 -170 Q0 ${-150 + sopro} -165 -170 Z`} fill={vela} />
      <path d={`M-165 -250 Q0 ${-232 + sopro} 165 -250 L165 -220 Q0 ${-202 + sopro} -165 -220 Z`} fill="#c9573a" />
      {heroi && <g transform="translate(-4,-70) scale(0.55)"><Heroi t={t} ctx={null} pose={heroi} /></g>}
      {/* casco */}
      <path d="M-230 -86 Q-250 -100 -246 -150 Q-222 -130 -208 -92Z" fill={cor} />
      <path d="M250 -80 Q270 -120 252 -170 Q236 -130 214 -90Z" fill={cor} />
      <path d="M-215 -86 L225 -86 Q200 14 0 18 Q-190 14 -215 -86Z" fill={cor} />
      <rect x={-215} y={-92} width={440} height={10} fill="#e0b85a" />
      <circle cx={170} cy={-52} r={16} fill="#fff" />
      <circle cx={176} cy={-52} r={7} fill="#1b3a5c" />
    </g>
  );
};

export const Penelope: React.FC<P> = ({ t }) => {
  const tece = Math.sin(t * 2.4);
  const pano = Math.min(150, 30 + t * 8);
  return (
    <g>
      {/* tear */}
      <rect x={-210} y={-420} width={16} height={420} fill="#6b4a2b" />
      <rect x={90} y={-420} width={16} height={420} fill="#6b4a2b" />
      <rect x={-216} y={-430} width={332} height={18} fill="#6b4a2b" />
      {Array.from({ length: 22 }, (_, i) => <line key={i} x1={-190 + i * 13.5} y1={-412} x2={-190 + i * 13.5} y2={-90} stroke="#e8dcc0" strokeWidth={1.8} opacity={0.7} />)}
      <rect x={-192} y={-90 - pano} width={282} height={pano} fill="#c9573a" />
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-192} y={-90 - pano + i * (pano / 5)} width={282} height={pano / 10} fill="#e0b85a" opacity={0.6} />)}
      {/* Penélope sentada à frente (direita do tear) */}
      <path d="M140 0 L130 -120 C130 -190 200 -190 210 -120 L230 0 Z" fill="#e9dfc7" />
      <rect x={118} y={-130} width={110} height={10} fill="#e0b85a" />
      <g transform={`translate(150,-170) rotate(${70 + tece * 14})`}><rect x={-7} y={0} width={14} height={96} rx={7} fill="#e9b88a" /></g>
      <circle cx={178} cy={-215} r={26} fill="#e9b88a" />
      <path d="M150 -218 C146 -262 214 -262 206 -218 C196 -240 160 -240 150 -218Z" fill="#2b1a12" />
      <circle cx={178} cy={-262} r={14} fill="#2b1a12" />
      <path d="M150 -226 C140 -180 150 -150 150 -120 L170 -190Z" fill="#cfc3a6" opacity={0.8} />
      {/* lamparina */}
      <rect x={-300} y={-110} width={14} height={110} fill="#6b4a2b" />
      <ellipse cx={-293} cy={-114} rx={22} ry={10} fill="#caa56a" />
      <path d={`M-293 -120 C-306 -134 -302 -152 -293 -172 C-284 -152 -280 -134 -293 -120Z`} fill="#ffb02e" transform={`scale(1,${1 + Math.sin(t * 10) * 0.1})`} />
      <circle cx={-293} cy={-135} r={90} fill="#ffb347" opacity={0.1 + 0.03 * Math.sin(t * 8)} />
    </g>
  );
};
