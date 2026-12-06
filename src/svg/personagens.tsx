import React from "react";

type P = { t: number; ctx: any; [k: string]: any };
const TRACO = "#2a1710";

/** Poses compartilhadas dos personagens novos (Sábio, Pesquisadora, Monge, Mercador). */
export const POSES_PESSOA = ["pe", "lendo", "apontando", "pensando", "escrevendo", "acenando"];

/** Ângulos [ombro, cotovelo] de cada braço por pose (graus; braço D = x positivo). */
function bracos(pose: string, t: number, anim?: string) {
  const g = anim === "gesticular" ? Math.sin(t * 4.5) * 14 : 0;
  let E: [number, number] = [8, 6], D: [number, number] = [-8, -6];
  if (pose === "lendo") { E = [-22, -35]; D = [22, 35]; }
  if (pose === "apontando") { D = [-105, -10]; }
  if (pose === "pensando") { D = [-10, 134]; }
  if (pose === "escrevendo") { E = [-25, -45]; D = [-38, -52 + Math.sin(t * 9) * 12]; }
  if (pose === "acenando") { D = [-150 + Math.sin(t * 7) * 14, -20]; }
  const andar = anim === "andar" || anim === "correr";
  const f = t * (anim === "correr" ? 12 : 8), s = Math.sin(f) * (anim === "correr" ? 38 : 24);
  if (andar && pose === "pe") { E = [8 - s, 6]; D = [-8 + s, -6]; }
  if (g) { D = [D[0] + g, D[1] + g * 0.6]; E = [E[0] - g * 0.4, E[1]]; }
  const resp = Math.sin(t * 1.7) * 3;
  return { E: [E[0] + resp, E[1]] as [number, number], D: [D[0] - resp, D[1]] as [number, number] };
}

const Braco: React.FC<{ x: number; a: [number, number]; cor: string; mao: string; sy?: number; w?: number }> = ({ x, a, cor, mao, sy = -205, w = 16 }) => (
  <g transform={`translate(${x},${sy}) rotate(${a[0]})`}>
    <rect x={-w / 2} y={-4} width={w} height={52} rx={w / 2} fill={cor} />
    <g transform={`translate(0,48) rotate(${a[1]})`}>
      <rect x={-w / 2 + 1} y={-4} width={w - 2} height={48} rx={(w - 2) / 2} fill={cor} />
      <circle cx={0} cy={46} r={9.5} fill={mao} />
    </g>
  </g>
);

const mov = (t: number, anim?: string) => {
  const andar = anim === "andar" || anim === "correr";
  const fase = t * (anim === "correr" ? 12 : 8);
  return {
    resp: Math.sin(t * 2) * 1.5,
    perna: andar ? Math.sin(fase) * (anim === "correr" ? 38 : 24) : 0,
    piscar: t % 3.6 < 0.12 ? 0.4 : 3.2,
    fala: anim === "gesticular" || anim === "falar" ? Math.abs(Math.sin(t * 11)) : 0,
    andar,
  };
};

/** Sábio / estudioso: idoso alto de barba branca longa, óculos redondos, careca com tufos, túnica longa. ~320px. poses: ver POSES_PESSOA. props: manto, barba, capelo */
export const Sabio: React.FC<P> = ({ t, pose = "pe", anim, manto = "#2f7a82", barba = "#f2efe6", capelo = false }) => {
  const m = mov(t, anim), b = bracos(pose, t, anim), PELE = "#e3b48a";
  const bal = m.andar ? Math.sin(t * 4) * 6 : Math.sin(t * 1.5) * 2;
  const escuro = "#00000026";
  return (
    <g>
      {/* pés aparecendo sob a bainha */}
      <rect x={-34} y={-14} width={30} height={14} rx={6} fill="#4a3322" transform={`translate(${m.perna * 0.3},0)`} />
      <rect x={4} y={-14} width={30} height={14} rx={6} fill="#4a3322" transform={`translate(${-m.perna * 0.3},0)`} />
      <Braco x={-44} a={b.E} cor={manto} mao={PELE} w={19} />
      {/* túnica longa em duas faces */}
      <path d={`M-42 ${-222 + m.resp} L42 ${-222 + m.resp} L${62 + bal} -16 Q0 ${-6} ${-62 + bal} -16 Z`} fill={manto} />
      <path d={`M0 ${-222 + m.resp} L42 ${-222 + m.resp} L${62 + bal} -16 Q30 -9 0 -8 Z`} fill={escuro} />
      <rect x={-48} y={-130} width={96} height={12} rx={4} fill="#c8923a" />
      <path d={`M-18 ${-222 + m.resp} L0 -190 L18 ${-222 + m.resp}`} fill="#efe6d0" />
      <Braco x={44} a={b.D} cor={manto} mao={PELE} w={19} />
      {pose === "lendo" && <g transform="translate(0,-150)"><rect x={-26} y={-18} width={52} height={38} rx={4} fill="#7a3b2e" /><rect x={-22} y={-14} width={44} height={30} fill="#efe0b8" /><rect x={-1.5} y={-14} width={3} height={30} fill="#6b3f24" /></g>}
      {/* cabeça */}
      <circle cx={0} cy={-252 + m.resp} r={31} fill={PELE} />
      <ellipse cx={-31} cy={-250 + m.resp} rx={7} ry={13} fill={barba} />
      <ellipse cx={31} cy={-250 + m.resp} rx={7} ry={13} fill={barba} />
      {capelo && <g transform={`translate(0,${-282 + m.resp})`}><rect x={-34} y={-6} width={68} height={12} rx={3} fill="#1e1e2a" /><path d="M-44 -8 L0 -26 L44 -8 L0 4 Z" fill="#26263a" /><line x1={30} y1={-8} x2={38} y2={14} stroke="#e0b85a" strokeWidth={3} /></g>}
      {/* barba longa */}
      <path d={`M-28 ${-244 + m.resp} Q-34 -190 0 ${-170 + bal * 0.3} Q34 -190 28 ${-244 + m.resp} Q0 ${-226 + m.resp} -28 ${-244 + m.resp}Z`} fill={barba} />
      {/* bigode + boca */}
      <path d={`M-16 ${-240 + m.resp} Q0 ${-246 + m.resp} 16 ${-240 + m.resp} Q0 ${-232 + m.resp} -16 ${-240 + m.resp}Z`} fill="#fff" />
      <ellipse cx={0} cy={-231 + m.resp} rx={5} ry={1.5 + m.fala * 5} fill="#6b2d2d" />
      {/* óculos redondos */}
      <g fill="#ffffff22" stroke={TRACO} strokeWidth={2.6}>
        <circle cx={-12} cy={-256 + m.resp} r={9.5} /><circle cx={12} cy={-256 + m.resp} r={9.5} /><line x1={-2.5} y1={-257 + m.resp} x2={2.5} y2={-257 + m.resp} />
      </g>
      <ellipse cx={-12} cy={-256 + m.resp} rx={2.8} ry={m.piscar * 0.85} fill="#222" /><ellipse cx={12} cy={-256 + m.resp} rx={2.8} ry={m.piscar * 0.85} fill="#222" />
      <path d={`M-22 ${-270 + m.resp} l12 -3 M10 ${-273 + m.resp} l12 3`} stroke={barba} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/** Pesquisadora: mulher de coque, óculos, jaleco/casaco e saia, prancheta. ~300px. props: roupa, cabelo, pele, saia */
export const Pesquisadora: React.FC<P> = ({ t, pose = "pe", anim, roupa = "#a8486a", cabelo = "#2a1a28", pele = "#c98f64", saia = "#3a2e4a" }) => {
  const m = mov(t, anim), b = bracos(pose, t, anim);
  const bal = m.andar ? Math.sin(t * 5) * 5 : 0;
  return (
    <g>
      <g transform={`translate(-14,-98) rotate(${m.perna})`}><rect x={-7} y={0} width={14} height={92} rx={5} fill={pele} /><rect x={-11} y={86} width={24} height={10} rx={4} fill="#2a1f2a" /></g>
      <g transform={`translate(14,-98) rotate(${-m.perna})`}><rect x={-7} y={0} width={14} height={92} rx={5} fill={pele} /><rect x={-11} y={86} width={24} height={10} rx={4} fill="#2a1f2a" /></g>
      {/* cabelo atrás */}
      <path d={`M-30 ${-246 + m.resp} Q-40 -190 -26 -170 L26 -170 Q40 -190 30 ${-246 + m.resp}Z`} fill={cabelo} />
      <Braco x={-34} a={b.E} cor={roupa} mao={pele} w={14} />
      {/* saia e casaco */}
      <path d={`M-30 -112 L30 -112 L${52 + bal} -62 L${-52 - bal} -62 Z`} fill={saia} />
      <path d={`M-34 ${-216 + m.resp} L34 ${-216 + m.resp} L38 -108 L-38 -108 Z`} fill={roupa} />
      <path d={`M0 ${-216 + m.resp} L34 ${-216 + m.resp} L38 -108 L0 -108 Z`} fill="#00000022" />
      <path d={`M-12 ${-216 + m.resp} L0 -190 L12 ${-216 + m.resp}`} fill="#f3e9e6" />
      <rect x={-38} y={-136} width={76} height={8} fill="#efe0b8" />
      <Braco x={34} a={b.D} cor={roupa} mao={pele} w={14} />
      {pose === "lendo" && <g transform="translate(0,-146)"><rect x={-22} y={-26} width={44} height={50} rx={4} fill="#8a6240" /><rect x={-18} y={-20} width={36} height={40} fill="#f5efe0" />{[-10, 0, 10].map((y) => <line key={y} x1={-12} y1={y} x2={12} y2={y} stroke="#4a2f1e" strokeWidth={2} />)}</g>}
      {/* cabeça */}
      <circle cx={0} cy={-246 + m.resp} r={29} fill={pele} />
      <path d={`M-30 ${-250 + m.resp} Q-30 -284 0 -284 Q30 -284 30 ${-250 + m.resp} Q12 -270 -30 ${-250 + m.resp}Z`} fill={cabelo} />
      <circle cx={0} cy={-292 + m.resp} r={13} fill={cabelo} />
      <ellipse cx={-10} cy={-250 + m.resp} rx={3} ry={m.piscar} fill="#222" /><ellipse cx={10} cy={-250 + m.resp} rx={3} ry={m.piscar} fill="#222" />
      <g fill="none" stroke="#b03a4a" strokeWidth={2.6}><rect x={-20} y={-258 + m.resp} width={16} height={13} rx={5} /><rect x={4} y={-258 + m.resp} width={16} height={13} rx={5} /><line x1={-4} y1={-252 + m.resp} x2={4} y2={-252 + m.resp} /></g>
      <ellipse cx={0} cy={-232 + m.resp} rx={5.5} ry={1.6 + m.fala * 5} fill="#a8333a" />
      <circle cx={-18} cy={-238 + m.resp} r={5} fill="#e8808055" /><circle cx={18} cy={-238 + m.resp} r={5} fill="#e8808055" />
    </g>
  );
};

/** Monge / escriba: capuz fundo, rosto na sombra com olhos brilhantes, manga larga, corda na cintura. ~310px. props: habito, corda */
export const Monge: React.FC<P> = ({ t, pose = "pe", anim, habito = "#3a2e4c", corda = "#c8a66b" }) => {
  const m = mov(t, anim), b = bracos(pose, t, anim), PELE = "#d9b08a";
  const bal = m.andar ? Math.sin(t * 4) * 6 : Math.sin(t * 1.4) * 2;
  return (
    <g>
      <rect x={-30} y={-12} width={26} height={12} rx={5} fill="#2a1f2a" transform={`translate(${m.perna * 0.3},0)`} />
      <rect x={4} y={-12} width={26} height={12} rx={5} fill="#2a1f2a" transform={`translate(${-m.perna * 0.3},0)`} />
      <Braco x={-40} a={b.E} cor={habito} mao={PELE} w={24} />
      <path d={`M-40 ${-218 + m.resp} L40 ${-218 + m.resp} L${64 + bal} -12 Q0 0 ${-64 + bal} -12 Z`} fill={habito} />
      <path d={`M0 ${-218 + m.resp} L40 ${-218 + m.resp} L${64 + bal} -12 Q32 -4 0 -2 Z`} fill="#00000030" />
      <path d={`M-46 -128 Q0 -112 46 -128`} fill="none" stroke={corda} strokeWidth={8} strokeLinecap="round" />
      <path d="M12 -122 q10 24 2 52" fill="none" stroke={corda} strokeWidth={6} strokeLinecap="round" />
      <Braco x={40} a={b.D} cor={habito} mao={PELE} w={24} />
      {pose === "lendo" && <g transform="translate(0,-150)"><rect x={-26} y={-18} width={52} height={38} rx={4} fill="#5a3a22" /><rect x={-22} y={-14} width={44} height={30} fill="#efe0b8" /></g>}
      {/* capuz */}
      <path d={`M-48 ${-206 + m.resp} C-58 -300 58 -300 48 ${-206 + m.resp} C30 -222 -30 -222 -48 ${-206 + m.resp}Z`} fill={habito} />
      <ellipse cx={0} cy={-250 + m.resp} rx={25} ry={29} fill="#120c18" />
      <path d={`M-48 ${-206 + m.resp} C-58 -300 0 -310 0 -306 C0 -300 0 -240 0 -224 C-20 -218 -34 -214 -48 ${-206 + m.resp}Z`} fill="#00000018" />
      <ellipse cx={-9} cy={-252 + m.resp} rx={4} ry={m.piscar * 1.1} fill="#fff4c0" /><ellipse cx={9} cy={-252 + m.resp} rx={4} ry={m.piscar * 1.1} fill="#fff4c0" />
      {m.fala > 0.1 && <ellipse cx={0} cy={-236 + m.resp} rx={4} ry={m.fala * 4} fill="#ffe0a0" />}
    </g>
  );
};

/** Mercador: baixo e redondo, chapéu de aba larga com pena, bigodão, colete e saco de moedas. ~280px. props: colete, chapeu */
export const Mercador: React.FC<P> = ({ t, pose = "pe", anim, colete = "#8a3b2e", chapeu = "#5a3a22" }) => {
  const m = mov(t, anim), b = bracos(pose, t, anim), PELE = "#e0a574";
  return (
    <g>
      <g transform={`translate(-18,-84) rotate(${m.perna})`}><rect x={-10} y={0} width={20} height={78} rx={7} fill="#3a2e4a" /><rect x={-14} y={72} width={30} height={12} rx={5} fill="#2a1f1a" /></g>
      <g transform={`translate(18,-84) rotate(${-m.perna})`}><rect x={-10} y={0} width={20} height={78} rx={7} fill="#3a2e4a" /><rect x={-14} y={72} width={30} height={12} rx={5} fill="#2a1f1a" /></g>
      <Braco x={-52} a={b.E} cor="#e9dcc0" mao={PELE} sy={-190} w={20} />
      {/* corpo redondo */}
      <ellipse cx={0} cy={-140 + m.resp} rx={62} ry={66} fill="#e9dcc0" />
      <path d={`M-40 ${-190 + m.resp} Q-66 -140 -44 -92 L44 -92 Q66 -140 40 ${-190 + m.resp} L18 ${-190 + m.resp} L0 -120 L-18 ${-190 + m.resp}Z`} fill={colete} />
      <path d="M0 -190 L0 -92" stroke="#00000026" strokeWidth={3} />
      {[-150, -125, -100].map((y) => <circle key={y} cx={0} cy={y} r={4} fill="#e0b85a" />)}
      <rect x={-52} y={-102} width={104} height={10} rx={4} fill="#2a1f1a" />
      <Braco x={52} a={b.D} cor="#e9dcc0" mao={PELE} sy={-190} w={20} />
      {/* saco de moedas na mão esquerda */}
      <g transform={`translate(${-52 + Math.sin(0) * 0},-80)`}><ellipse cx={0} cy={14} rx={18} ry={20} fill="#a8703f" /><path d="M-8 -4 Q0 -14 8 -4" fill="#a8703f" /><circle cx={0} cy={14} r={6} fill="#e0b85a" /></g>
      {pose === "lendo" && <g transform="translate(0,-130)"><rect x={-24} y={-16} width={48} height={34} rx={4} fill="#efe0b8" stroke="#6b3f24" strokeWidth={3} /></g>}
      {/* cabeça */}
      <circle cx={0} cy={-226 + m.resp} r={30} fill={PELE} />
      <ellipse cx={-10} cy={-230 + m.resp} rx={3.2} ry={m.piscar} fill="#222" /><ellipse cx={10} cy={-230 + m.resp} rx={3.2} ry={m.piscar} fill="#222" />
      <circle cx={0} cy={-222 + m.resp} r={5.5} fill="#cf8a5c" />
      <path d={`M-26 ${-216 + m.resp} Q-12 -230 0 -218 Q12 -230 26 ${-216 + m.resp} Q12 -206 0 -214 Q-12 -206 -26 ${-216 + m.resp}Z`} fill="#3a2418" />
      <ellipse cx={0} cy={-204 + m.resp} rx={5} ry={1.4 + m.fala * 5} fill="#6b2d2d" />
      {/* chapéu de aba larga + pena */}
      <ellipse cx={0} cy={-246 + m.resp} rx={52} ry={9} fill={chapeu} />
      <path d={`M-28 ${-246 + m.resp} Q-26 -290 0 -290 Q26 -290 28 ${-246 + m.resp}Z`} fill={chapeu} />
      <rect x={-28} y={-258 + m.resp} width={56} height={8} fill="#c8923a" />
      <path d={`M20 ${-268 + m.resp} Q52 -310 40 -330 Q30 -300 14 ${-272 + m.resp}Z`} fill="#c0392b" />
    </g>
  );
};
