import React from "react";

type P = { t: number; ctx: any; [k: string]: any };

const PELO = "#7a4a2b";
const PELO_ESC = "#573219";
const FOCINHO = "#c49a6c";
const BARRIGA = "#996540";
const PELE = "#e0b080";

/** Poses válidas do urso (usado pela validação). */
export const POSES_URSO = ["pe", "carrega", "caneca", "anda", "dorme", "luta"];

/** Wojtek — urso pardo em pé, origem nos pés, ~470px de altura (com boina).
 *  props: pose (pe|carrega|caneca|anda), uniforme (bool), boina (bool), cor (farda) */
export const Urso: React.FC<P> = ({ t, pose = "pe", uniforme = true, boina = true, cor = "#5b6b3a" }) => {
  const resp = Math.sin(t * 2.2) * 3;
  const passo = pose === "anda" || pose === "carrega" ? Math.sin(t * 5) : 0;
  const cabeca = Math.sin(t * 1.4) * 2;
  const braco = (x: number, ang: number) => (
    <g transform={`translate(${x},-292) rotate(${ang})`}>
      <ellipse cx={0} cy={78} rx={34} ry={92} fill={PELO} />
      <ellipse cx={0} cy={160} rx={30} ry={22} fill={PELO_ESC} />
    </g>
  );
  const luta = Math.sin(t * 4) * 12;
  const angE = pose === "carrega" ? -52 : pose === "caneca" ? 8 : pose === "luta" ? 125 + luta : 10 + passo * 14;
  const angD = pose === "carrega" ? 52 : pose === "caneca" ? -125 + Math.sin(t * 2) * 6 : pose === "luta" ? -125 - luta : -10 - passo * 14;
  const dorme = pose === "dorme";
  return (
    <g transform={dorme ? `translate(0,${-112 + resp * 0.3}) rotate(90)` : undefined}>
      {/* pernas */}
      <g transform={`translate(-58,-100) rotate(${passo * 10})`}>
        <ellipse cx={0} cy={50} rx={42} ry={58} fill={PELO} />
        <ellipse cx={-6} cy={96} rx={46} ry={16} fill={PELO_ESC} />
      </g>
      <g transform={`translate(58,-100) rotate(${-passo * 10})`}>
        <ellipse cx={0} cy={50} rx={42} ry={58} fill={PELO} />
        <ellipse cx={6} cy={96} rx={46} ry={16} fill={PELO_ESC} />
      </g>
      {/* corpo */}
      <g transform={`translate(0,${resp * 0.4})`}>
        <ellipse cx={0} cy={-205} rx={112} ry={142 + resp} fill={PELO} />
        <path d={`M20 -340 Q118 -300 108 -200 Q100 -90 20 -66 Z`} fill="#000" opacity={0.14} />
        <ellipse cx={0} cy={-190} rx={68} ry={98} fill={BARRIGA} />
        {uniforme && (
          <g>
            <path d="M-108 -270 Q0 -318 108 -270 L112 -138 L-112 -138 Z" fill={cor} />
            <rect x={-114} y={-160} width={228} height={18} fill="#3b2a16" />
            <rect x={-14} y={-164} width={28} height={26} rx={4} fill="#e0b85a" />
            {[-230, -205, -180].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#e0b85a" />)}
            <rect x={60} y={-262} width={36} height={14} fill="#f3ead2" />
            <rect x={60} y={-244} width={36} height={14} fill="#d62f3f" />
          </g>
        )}
      </g>
      {/* caixa de munição (pose carrega) */}
      {pose === "carrega" && (
        <g transform="translate(0,-196)">
          <rect x={-86} y={-56} width={172} height={112} rx={6} fill="#8a6b3a" />
          <rect x={-86} y={-56} width={172} height={22} fill="#6b5028" />
          <rect x={-86} y={-6} width={172} height={10} fill="#6b5028" />
          <rect x={-18} y={-30} width={36} height={18} fill="#e0b85a" />
        </g>
      )}
      {braco(-108, angE)}
      {braco(108, angD)}
      {/* caneca de cerveja na pata */}
      {pose === "caneca" && (
        <g transform={`translate(${108 + Math.sin(((angD + 0) * Math.PI) / 180) * -160},${-292 + Math.cos((angD * Math.PI) / 180) * 160}) rotate(${Math.sin(t * 2) * 4})`}>
          <rect x={-30} y={-62} width={60} height={78} rx={8} fill="#e3a92b" />
          <rect x={-30} y={-62} width={60} height={22} rx={8} fill="#f6f0dc" />
          <path d="M30 -44 Q58 -44 58 -20 Q58 4 30 2" fill="none" stroke="#f6f0dc" strokeWidth={9} />
        </g>
      )}
      {/* cabeça */}
      <g transform={`translate(0,${cabeca})`}>
        <circle cx={-66} cy={-440} r={30} fill={PELO} />
        <circle cx={66} cy={-440} r={30} fill={PELO} />
        <circle cx={-66} cy={-440} r={15} fill={FOCINHO} />
        <circle cx={66} cy={-440} r={15} fill={FOCINHO} />
        <circle cx={0} cy={-385} r={80} fill={PELO} />
        <ellipse cx={0} cy={-362} rx={42} ry={32} fill={FOCINHO} />
        <ellipse cx={0} cy={-378} rx={15} ry={10} fill="#2a1a10" />
        <path d="M0 -368 L0 -350 M-14 -344 Q0 -334 14 -344" fill="none" stroke="#2a1a10" strokeWidth={5} strokeLinecap="round" />
        {dorme ? (
          <path d="M-42 -402 Q-30 -392 -18 -402 M18 -402 Q30 -392 42 -402" fill="none" stroke="#1b1008" strokeWidth={5} strokeLinecap="round" />
        ) : (
          <>
            <circle cx={-30} cy={-402} r={8} fill="#1b1008" />
            <circle cx={30} cy={-402} r={8} fill="#1b1008" />
          </>
        )}
        {boina && (
          <g>
            <path d="M-78 -430 Q-70 -492 4 -492 Q78 -490 80 -426 Q0 -450 -78 -430 Z" fill={cor} />
            <rect x={-78} y={-436} width={158} height={10} rx={4} fill="#3b2a16" />
            <circle cx={-34} cy={-456} r={9} fill="#e0b85a" />
          </g>
        )}
      </g>
      {dorme && [0, 1, 2].map((i) => {
        const f = (t * 0.5 + i / 3) % 1;
        const zx = -150 - f * 70, zy = -470 - f * 120;
        return <text key={i} x={zx} y={zy} fontSize={44 + i * 14} fontWeight="bold" fill="#f3ead2" opacity={1 - f} transform={`rotate(-90 ${zx} ${zy})`}>Z</text>;
      })}
    </g>
  );
};

/** Soldado polonês genérico, ~300px de altura. props: farda, lata (bool, segura uma lata de comida) */
export const Soldado: React.FC<P> = ({ t, farda = "#5b6b3a", lata = false }) => {
  const resp = Math.sin(t * 2) * 1.5;
  return (
    <g>
      <rect x={-26} y={-110} width={22} height={110} fill="#3b3a30" />
      <rect x={4} y={-110} width={22} height={110} fill="#3b3a30" />
      <rect x={-32} y={-12} width={32} height={12} rx={4} fill="#1f1b14" />
      <rect x={2} y={-12} width={32} height={12} rx={4} fill="#1f1b14" />
      <path d={`M-44 ${-214 + resp} L44 ${-214 + resp} L50 -100 L-50 -100 Z`} fill={farda} />
      <rect x={-50} y={-134} width={100} height={12} fill="#3b2a16" />
      <g transform="translate(-48,-204) rotate(8)"><rect x={-9} y={0} width={18} height={90} rx={9} fill={farda} /><circle cx={0} cy={94} r={10} fill={PELE} /></g>
      <g transform={`translate(48,-204) rotate(${lata ? -70 : -8})`}>
        <rect x={-9} y={0} width={18} height={90} rx={9} fill={farda} />
        <circle cx={0} cy={94} r={10} fill={PELE} />
        {lata && <rect x={-14} y={84} width={28} height={30} rx={4} fill="#c9573a" />}
      </g>
      <circle cx={0} cy={-246 + resp} r={30} fill={PELE} />
      <circle cx={-10} cy={-250 + resp} r={3.2} fill="#222" />
      <circle cx={10} cy={-250 + resp} r={3.2} fill="#222" />
      <path d={`M-38 ${-256 + resp} Q0 ${-312 + resp} 38 ${-256 + resp} Z`} fill="#4a5530" />
      <rect x={-40} y={-260 + resp} width={80} height={8} rx={3} fill="#3b4424" />
    </g>
  );
};

/** Menino que vende o filhote, ~250px de altura */
export const Menino: React.FC<P> = ({ t }) => {
  const resp = Math.sin(t * 2.4) * 1.5;
  return (
    <g>
      <rect x={-18} y={-80} width={15} height={80} fill={PELE} />
      <rect x={3} y={-80} width={15} height={80} fill={PELE} />
      <path d={`M-34 ${-170 + resp} L34 ${-170 + resp} L40 -70 L-40 -70 Z`} fill="#d9d2b4" />
      <rect x={-40} y={-110} width={80} height={9} fill="#c9573a" />
      <g transform="translate(-36,-160) rotate(18)"><rect x={-7} y={0} width={14} height={70} rx={7} fill={PELE} /></g>
      <g transform={`translate(36,-160) rotate(${-50 + Math.sin(t * 2) * 6})`}><rect x={-7} y={0} width={14} height={70} rx={7} fill={PELE} /></g>
      <circle cx={0} cy={-200 + resp} r={26} fill={PELE} />
      <path d={`M-27 ${-204 + resp} Q0 ${-246 + resp} 27 ${-204 + resp} Q0 ${-216 + resp} -27 ${-204 + resp}Z`} fill="#2a1a10" />
      <circle cx={-9} cy={-200 + resp} r={3} fill="#222" />
      <circle cx={9} cy={-200 + resp} r={3} fill="#222" />
    </g>
  );
};

/** Tenda militar, base no centro. props: w, h, cor */
export const Tenda: React.FC<P> = ({ t, w = 500, h = 340, cor = "#8a8a5a" }) => (
  <g>
    <path d={`M${-w / 2} 0 L0 ${-h} L${w / 2} 0 Z`} fill={cor} />
    <path d={`M0 ${-h} L${w / 2} 0 L${w * 0.12} 0 Z`} fill="#000" opacity={0.18} />
    <path d={`M${-w * 0.14} 0 L0 ${-h * 0.58} L${w * 0.14} 0 Z`} fill="#2a2418" />
    <rect x={-3} y={-h - 40} width={6} height={44} fill="#3b2a16" />
    <path d={`M3 ${-h - 40} L${46 + Math.sin(t * 3) * 4} ${-h - 28} L3 ${-h - 16} Z`} fill="#d62f3f" />
  </g>
);

/** Cerca/grade de zoológico, base no centro. props: w, h, cor */
export const Cerca: React.FC<P> = ({ w = 900, h = 300, cor = "#2f3b3a" }) => {
  const n = Math.round(w / 56);
  return (
    <g>
      {Array.from({ length: n + 1 }, (_, i) => <rect key={i} x={-w / 2 + i * (w / n) - 5} y={-h} width={10} height={h} fill={cor} />)}
      <rect x={-w / 2 - 14} y={-h - 10} width={w + 28} height={20} rx={6} fill={cor} />
      <rect x={-w / 2 - 14} y={-h * 0.4} width={w + 28} height={14} fill={cor} />
      <rect x={-w / 2 - 14} y={-16} width={w + 28} height={16} fill={cor} />
    </g>
  );
};

/** Cão de guerra com divisas de sargento no colete, ~220px de altura (olha para a direita) */
export const Cao: React.FC<P> = ({ t }) => {
  const rabo = Math.sin(t * 8) * 16;
  const anda = Math.sin(t * 2.6) * 2;
  return (
    <g>
      <g transform={`translate(-100,-120) rotate(${-40 + rabo})`}><rect x={-8} y={-70} width={16} height={78} rx={8} fill="#a8794a" /></g>
      <rect x={-96} y={-76} width={22} height={76} rx={8} fill="#8a5f38" />
      <rect x={-34} y={-76} width={22} height={76} rx={8} fill="#8a5f38" />
      <rect x={-72} y={-170} width={190} height={100 + anda} rx={46} fill="#b98856" />
      <rect x={-8} y={-76} width={22} height={76} rx={8} fill="#a8794a" />
      <rect x={58} y={-76} width={22} height={76} rx={8} fill="#a8794a" />
      <rect x={-40} y={-168} width={96} height={64} rx={10} fill="#5b6b3a" />
      <path d="M-18 -158 L0 -146 L18 -158 M-18 -140 L0 -128 L18 -140" fill="none" stroke="#f3ead2" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={132} cy={-188 + anda} r={44} fill="#b98856" />
      <path d="M100 -214 L92 -168 L120 -190 Z" fill="#7a4f2a" />
      <ellipse cx={168} cy={-176 + anda} rx={28} ry={20} fill="#e8d2ae" />
      <circle cx={190} cy={-182 + anda} r={8} fill="#1b1008" />
      <circle cx={140} cy={-198 + anda} r={6} fill="#1b1008" />
    </g>
  );
};

/** Ruínas do mosteiro de Monte Cassino, base no centro. props: w, h */
export const Mosteiro: React.FC<P> = ({ t, w = 640, h = 360 }) => (
  <g>
    <rect x={-w / 2} y={-h * 0.62} width={w} height={h * 0.62} fill="#cbbd9c" />
    <path d={`M${-w / 2} ${-h * 0.62} L${-w * 0.36} ${-h * 0.8} L${-w * 0.2} ${-h * 0.7} L${-w * 0.06} ${-h * 0.86} L${w * 0.1} ${-h * 0.66} L${w * 0.3} ${-h * 0.74} L${w / 2} ${-h * 0.62} Z`} fill="#cbbd9c" />
    <rect x={-w * 0.12} y={-h} width={w * 0.24} height={h * 0.4} fill="#b8a982" />
    <path d={`M${-w * 0.12} ${-h} L${-w * 0.03} ${-h * 1.14} L${w * 0.04} ${-h * 1.02} L${w * 0.12} ${-h * 1.1} L${w * 0.12} ${-h} Z`} fill="#b8a982" />
    {[-0.36, -0.2, 0.2, 0.36].map((k, i) => (
      <path key={i} d={`M${w * k - 20} ${-h * 0.14} L${w * k - 20} ${-h * 0.34} Q${w * k} ${-h * 0.46} ${w * k + 20} ${-h * 0.34} L${w * k + 20} ${-h * 0.14} Z`} fill="#4a4538" />
    ))}
    <rect x={-22} y={-h * 0.9} width={44} height={h * 0.2} fill="#4a4538" />
    <circle cx={w * 0.2} cy={-h * 1.0 - 30 - Math.sin(t) * 6} r={26} fill="#6b6658" opacity={0.7} />
    <circle cx={w * 0.26} cy={-h * 1.0 - 80 - Math.sin(t + 1) * 8} r={34} fill="#6b6658" opacity={0.5} />
  </g>
);

/** Caderneta/documento de alistamento com estrela e linhas. ~200×280 */
export const Cartao: React.FC<P> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t * 1.5) * 4})`}>
    <rect x={-100} y={-140} width={200} height={280} rx={10} fill="#f3ead2" />
    <rect x={-100} y={-140} width={200} height={54} rx={10} fill="#d62f3f" />
    <rect x={-100} y={-110} width={200} height={24} fill="#d62f3f" />
    <circle cx={0} cy={-18} r={36} fill="#7a4a2b" />
    <circle cx={-22} cy={-52} r={14} fill="#7a4a2b" />
    <circle cx={22} cy={-52} r={14} fill="#7a4a2b" />
    {[60, 84, 108].map((y) => <rect key={y} x={-70} y={y} width={y === 108 ? 80 : 140} height={9} rx={4} fill="#8c8672" />)}
  </g>
);
