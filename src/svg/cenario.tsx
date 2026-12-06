import React from "react";
import { mulberry32 } from "./util";
import { clarear, escurecer, nevoa, tintar, useUid } from "./estilo";

type P = { t: number; ctx: any; [k: string]: any };

/**
 * CENÁRIO Flat 2.0 — elementos de ambiente de BAIXO contraste, tingidos pela cor do horizonte (prop `prof`:
 * 0 = perto/saturado, 1 = longe/na névoa). Servem para dar profundidade sem competir com os atores.
 */

/** Colinas onduladas em camadas. Base em y=0 (desenhe com y = linha onde as colinas terminam). */
export const Colinas: React.FC<P> = ({ ctx, w = 1300, h = 260, cor = "#6f9a62", prof = 0.45, camadas = 2, seed = 3 }) => {
  const id = useUid("co");
  const rnd = mulberry32(seed);
  const fases = Array.from({ length: camadas }, () => [rnd() * 6, rnd() * 6]);
  return (
    <g>
      {fases.map(([a, b], k) => {
        const longe = prof + (camadas - 1 - k) * 0.18; // camadas de trás mais na névoa
        const c0 = tintar(clarear(cor, 0.1), ctx, Math.min(0.9, longe));
        const c1 = tintar(escurecer(cor, 0.1), ctx, Math.min(0.9, longe));
        let d = `M ${-w / 2} 700`;
        for (let x = -w / 2; x <= w / 2; x += 20) {
          const y = -(h * (0.5 + 0.28 * Math.sin(x * 0.004 + a) + 0.16 * Math.sin(x * 0.011 + b))) * (1 - k * 0.22) - k * 0 ;
          d += ` L ${x + 540} ${y}`;
        }
        d += ` L ${w / 2 + 540} 700 Z`;
        return (
          <g key={k}>
            <defs>
              <linearGradient id={id + k} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={c0} />
                <stop offset="1" stopColor={c1} />
              </linearGradient>
            </defs>
            <path d={d} transform="translate(-540 0)" fill={`url(#${id + k})`} />
          </g>
        );
      })}
    </g>
  );
};

/** Fileira de árvores (pinheiros ou copas redondas), duas faces, balanço leve. Base em y=0, centrada em x. */
export const Bosque: React.FC<P> = ({ t, ctx, n = 10, w = 900, h = 200, cor = "#3f6b45", prof = 0.35, seed = 5, tipo = "pinheiro" }) => {
  const rnd = mulberry32(seed);
  const verde = tintar(cor, ctx, prof);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = -w / 2 + (i + rnd() * 0.6) * (w / n);
        const s = (0.6 + rnd() * 0.4) * (h / 200);
        const ph = rnd() * 6;
        return (
          <g key={i} transform={`translate(${x},0) rotate(${Math.sin(t * 0.8 + ph) * 1.2}) scale(${s})`}>
            <ellipse cx={0} cy={4} rx={38} ry={7} fill="#000" opacity={0.12} />
            <rect x={-6} y={-40} width={12} height={44} fill={tintar("#5b3f26", ctx, prof)} />
            {tipo === "pinheiro" ? (
              <>
                {[0, 1, 2].map((k) => (
                  <g key={k} transform={`translate(0 ${-30 - k * 52})`}>
                    <path d={`M${-52 + k * 10} 0 L0 -86 L${52 - k * 10} 0 Z`} fill={k % 2 ? verde : escurecer(verde, 0.08)} />
                    <path d={`M0 -86 L${52 - k * 10} 0 L0 0 Z`} fill="#000" opacity={0.14} />
                  </g>
                ))}
              </>
            ) : (
              <>
                <ellipse cx={0} cy={-100} rx={56} ry={70} fill={escurecer(verde, 0.12)} />
                <ellipse cx={-10} cy={-110} rx={40} ry={52} fill={verde} />
                <ellipse cx={-20} cy={-126} rx={16} ry={22} fill={clarear(verde, 0.2)} opacity={0.7} />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Vilarejo distante: casinhas em duas faces com telhado e janelas acesas. Base em y=0. */
export const Vila: React.FC<P> = ({ t, ctx, n = 6, w = 900, cor = "#d9b99b", telhado = "#b5573f", prof = 0.4, seed = 2, noite = false }) => {
  const rnd = mulberry32(seed);
  const parede = tintar(cor, ctx, prof);
  const teto = tintar(telhado, ctx, prof);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cw = 90 + rnd() * 70;
        const ch = 70 + rnd() * 60;
        const x = -w / 2 + (i + 0.5) * (w / n);
        return (
          <g key={i} transform={`translate(${x},0)`}>
            <rect x={-cw / 2} y={-ch} width={cw} height={ch} fill={parede} />
            <rect x={0} y={-ch} width={cw / 2} height={ch} fill="#000" opacity={0.1} />
            <path d={`M${-cw / 2 - 10} ${-ch} L0 ${-ch - 46} L${cw / 2 + 10} ${-ch} Z`} fill={teto} />
            <path d={`M0 ${-ch - 46} L${cw / 2 + 10} ${-ch} L0 ${-ch} Z`} fill="#000" opacity={0.14} />
            <rect x={-cw * 0.28} y={-ch * 0.62} width={cw * 0.2} height={cw * 0.2} rx={3} fill={noite ? "#ffd27a" : tintar("#8fb4c8", ctx, prof)} opacity={noite ? 0.6 + 0.4 * Math.sin(t * 2 + i) ** 2 : 0.9} />
            <rect x={cw * 0.08} y={-ch * 0.5} width={cw * 0.2} height={ch * 0.5} rx={4} fill={escurecer(parede, 0.35)} />
          </g>
        );
      })}
    </g>
  );
};

/** Bando de pássaros em voo (desenhar no céu: x=0,y=0 e use `y0` para a altura). */
export const Passaros: React.FC<P> = ({ t, n = 5, y0 = 400, cor = "#3a3550", velocidade = 40, seed = 9 }) => {
  const rnd = mulberry32(seed);
  return (
    <g fill="none" stroke={cor} strokeWidth={3.5} strokeLinecap="round" opacity={0.75}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = rnd() * 1300, dy = (rnd() - 0.5) * 120, ph = rnd() * 6, s = 0.7 + rnd() * 0.7;
        const x = ((x0 + t * velocidade * s) % 1300) - 110;
        const y = y0 + dy + Math.sin(t * 0.9 + ph) * 14;
        const f = Math.sin(t * 8 + ph);
        return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d={`M-16 ${-4 * f} Q-8 ${-14 * f} 0 0 Q8 ${-14 * f} 16 ${-4 * f}`} />;
      })}
    </g>
  );
};

/** Névoa horizontal (degradê transparente → cor do horizonte → transparente). Posicione ENTRE o cenário e os atores. */
export const Bruma: React.FC<P> = ({ ctx, h = 300, alpha = 0.5, cor }) => {
  const id = useUid("br");
  const c = cor ?? nevoa(ctx);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0" />
          <stop offset="0.5" stopColor={c} stopOpacity={alpha} />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-100} y={-h} width={1300} height={h * 2} fill={`url(#${id})`} />
    </g>
  );
};

/** Reflexo do sol/lua na água: faixa de brilhos que cintilam. Origem no topo da faixa (horizonte). */
export const Reflexo: React.FC<P> = ({ t, cor = "#fff1b8", w = 240, h = 520 }) => (
  <g fill={cor}>
    {Array.from({ length: 16 }, (_, i) => {
      const f = i / 15;
      const y = Math.pow(f, 1.3) * h;
      const ww = w * (0.25 + 0.75 * f) * (0.55 + 0.45 * Math.sin(t * 2 + i * 1.3) ** 2);
      return <rect key={i} x={-ww / 2 + Math.sin(t + i) * 8} y={y} width={ww} height={4 + f * 5} rx={3} opacity={0.34 - f * 0.18} />;
    })}
  </g>
);

/** Tufos de grama ao longo do chão. Desenhar logo após o `chao`. y = linha do chão. */
export const Grama: React.FC<P> = ({ t, ctx, n = 36, w = 1080, cor = "#5b9150", prof = 0.15, seed = 11, h = 90 }) => {
  const rnd = mulberry32(seed);
  const c = tintar(cor, ctx, prof);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = rnd() * w, y = 8 + rnd() * h, s = 0.6 + rnd() * 0.9, ph = rnd() * 6;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={0.55 + y / (h * 4)}>
            {[-1, 0, 1].map((k) => (
              <path key={k} transform={`rotate(${k * 14 + Math.sin(t * 1.4 + ph) * 3})`} d="M-4 0 L0 -30 L4 0 Z" fill={k === 0 ? clarear(c, 0.15) : escurecer(c, 0.1)} />
            ))}
          </g>
        );
      })}
    </g>
  );
};
