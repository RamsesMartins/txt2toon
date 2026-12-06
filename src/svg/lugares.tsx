import React from "react";

type P = { t: number; ctx: any; [k: string]: any };

export const Chama: React.FC<{ x: number; y: number; s: number; t: number; ph: number }> = ({ x, y, s, t, ph }) => {
  const sy = 1 + 0.22 * Math.sin(t * 9 + ph) + 0.1 * Math.sin(t * 17 + ph * 2);
  const sx = 1 + 0.12 * Math.sin(t * 7 + ph);
  return (
    <g transform={`translate(${x},${y}) scale(${s * sx},${s * sy})`}>
      <path d="M0 0 C-26 -22 -20 -58 -2 -110 C6 -70 28 -48 22 -20 C20 -8 10 0 0 0Z" fill="#ff5a1f" />
      <path d="M0 0 C-14 -14 -12 -36 0 -66 C8 -42 18 -30 12 -12 C10 -4 5 0 0 0Z" fill="#ffb02e" />
      <path d="M0 0 C-6 -6 -5 -16 0 -30 C4 -18 8 -12 5 -5Z" fill="#fff0a0" />
    </g>
  );
};

/** Muralhas de Troia, base em y=0, ~1000 de largura */
export const Muralha: React.FC<P> = ({ t, chamas = true }) => {
  const blocos = [];
  for (let i = 0; i < 22; i++) blocos.push(<rect key={i} x={-500 + i * 46} y={-300} width={32} height={26} fill="#8c7a6b" />);
  const flames = [
    [-420, -300, 1.1, 0], [-250, -300, 1.5, 1.3], [-60, -300, 1.0, 2.1], [150, -300, 1.7, 0.7], [330, -300, 1.2, 3.4],
  ];
  return (
    <g>
      <rect x={-500} y={-280} width={1000} height={280} fill="#a38b78" />
      <rect x={-500} y={-280} width={1000} height={20} fill="#6d5a4c" />
      {blocos}
      {[-360, -120, 120, 360].map((x, i) => (
        <path key={i} d={`M${x - 24} 0 V-90 A24 24 0 0 1 ${x + 24} -90 V0 Z`} fill="#1a0f0c" />
      ))}
      {/* torres */}
      <rect x={-540} y={-420} width={110} height={420} fill="#968070" />
      <rect x={430} y={-420} width={110} height={420} fill="#968070" />
      {[-540, 430].map((x) => [0, 1, 2, 3].map((k) => <rect key={x + k} x={x + k * 30} y={-446} width={20} height={26} fill="#968070" />))}
      {chamas && flames.map(([x, y, s, ph], i) => <Chama key={i} x={x} y={y} s={s} t={t} ph={ph} />)}
    </g>
  );
};

export const Caverna: React.FC<P> = ({ t, w = 520, h = 380 }) => (
  <g>
    <path d={`M${-w / 2} 0 C${-w / 2} ${-h * 0.9} ${-w * 0.25} ${-h * 1.1} 0 ${-h * 1.1} C${w * 0.25} ${-h * 1.1} ${w / 2} ${-h * 0.9} ${w / 2} 0 Z`} fill="#5d5648" />
    <path d={`M${-w * 0.32} 0 C${-w * 0.32} ${-h * 0.7} ${-w * 0.15} ${-h * 0.85} 0 ${-h * 0.85} C${w * 0.15} ${-h * 0.85} ${w * 0.32} ${-h * 0.7} ${w * 0.32} 0 Z`} fill="#0c0806" />
    <ellipse cx={0} cy={-18} rx={w * 0.2} ry={26} fill="#ff8a2b" opacity={0.22 + 0.08 * Math.sin(t * 8)} />
  </g>
);

export const Palmeira: React.FC<P> = ({ t, h = 360 }) => {
  const folhas = Array.from({ length: 7 }, (_, i) => {
    const ang = -160 + i * 50;
    const sw = Math.sin(t * 1.4 + i) * 4;
    return (
      <path key={i} transform={`translate(34,${-h}) rotate(${ang + sw})`} d="M0 0 C60 -40 130 -30 190 20 C120 -4 60 4 0 0Z" fill={i % 2 ? "#3f7a3a" : "#4f9a46"} />
    );
  });
  return (
    <g>
      <path d={`M0 0 C20 ${-h * 0.4} 40 ${-h * 0.7} 34 ${-h}`} fill="none" stroke="#6b4a2b" strokeWidth={22} strokeLinecap="round" />
      {folhas}
    </g>
  );
};

/** Palácio de Ítaca: pórtico com colunas */
/** `aberto`: sem parede de fundo — a paisagem (colinas, árvores) aparece entre as colunas. */
export const Palacio: React.FC<P> = ({ t, w = 900, h = 420, luz = true, aberto = false }) => {
  const n = 6;
  const cols = Array.from({ length: n }, (_, i) => -w / 2 + 60 + (i * (w - 120)) / (n - 1));
  return (
    <g>
      <rect x={-w / 2 - 30} y={-30} width={w + 60} height={30} fill="#b9a994" />
      {!aberto && <rect x={-w / 2 - 10} y={-h + 60} width={w + 20} height={h - 90} fill="#2a1c18" />}
      {luz && !aberto && <rect x={-w / 2 - 10} y={-h + 60} width={w + 20} height={h - 90} fill="#ffb347" opacity={0.18 + 0.05 * Math.sin(t * 9)} />}
      {cols.map((x, i) => (
        <g key={i}>
          <rect x={x - 22} y={-h + 55} width={44} height={h - 85} fill="#e6dcc6" />
          <rect x={x - 28} y={-h + 40} width={56} height={18} fill="#d4c8ae" />
          {[-12, 0, 12].map((o) => <line key={o} x1={x + o} y1={-h + 62} x2={x + o} y2={-34} stroke="#c2b69c" strokeWidth={2} />)}
        </g>
      ))}
      <rect x={-w / 2 - 20} y={-h + 20} width={w + 40} height={26} fill="#d4c8ae" />
      <path d={`M${-w / 2 - 20} ${-h + 20} L0 ${-h - 80} L${w / 2 + 20} ${-h + 20} Z`} fill="#c9573a" />
      <path d={`M${-w / 2 + 40} ${-h + 10} L0 ${-h - 50} L${w / 2 - 40} ${-h + 10} Z`} fill="#e07a52" />
    </g>
  );
};
