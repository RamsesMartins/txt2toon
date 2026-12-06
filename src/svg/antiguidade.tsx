import React from "react";
import { useUid, escurecer, clarear } from "./estilo";

type P = { t: number; ctx: any; [k: string]: any };

/**
 * Sarcófago de ouro (Flat 2.0), deitado; origem na base/centro, ~520 larg × ~190 alt.
 * props: cor (ouro), carroca (rodas + tablado de cortejo), base (plinto de pedra), brilho (0 desliga o reflexo animado), rodar (graus/s das rodas), quicar (px de solavanco).
 */
export const Sarcofago: React.FC<P> = ({ t, cor = "#e3b53f", carroca = false, base = true, brilho = 1, rodar = 40, quicar = 0 }) => {
  const id = useUid("sarc");
  const escuro = escurecer(cor, 0.28);
  const claro = clarear(cor, 0.35);
  const y0 = carroca ? -92 : base ? -44 : 0; // chão do caixão
  const sh = ((t * 0.35) % 1) * 640 - 320;
  const quica = quicar ? -Math.abs(Math.sin(t * 9)) * quicar : 0; // solavancos da carroça
  return (
    <g transform={`translate(0 ${quica})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={claro} />
          <stop offset="0.55" stopColor={cor} />
          <stop offset="1" stopColor={escuro} />
        </linearGradient>
        <clipPath id={id + "c"}>
          <rect x={-250} y={y0 - 120} width={500} height={120} rx={44} />
        </clipPath>
      </defs>
      {carroca && (
        <g>
          <rect x={-290} y={-92} width={580} height={26} rx={10} fill="#7a4a2a" />
          <rect x={-290} y={-80} width={580} height={14} rx={7} fill="#5e3a21" />
          {[-190, 190].map((x) => (
            <g key={x} transform={`translate(${x},-44)`}>
              <circle r={46} fill="#5e3a21" />
              <circle r={34} fill="#8a5a33" />
              <g transform={`rotate(${t * rodar})`}>
                {[0, 60, 120].map((a) => <rect key={a} x={-3} y={-34} width={6} height={68} fill="#5e3a21" transform={`rotate(${a})`} />)}
              </g>
              <circle r={7} fill="#3d2616" />
            </g>
          ))}
        </g>
      )}
      {!carroca && base && (
        <g>
          <rect x={-290} y={-44} width={580} height={44} rx={6} fill="#b9a994" />
          <rect x={-290} y={-44} width={580} height={14} rx={6} fill="#d4c8ae" />
        </g>
      )}
      <rect x={-250} y={y0 - 120} width={500} height={120} rx={44} fill={`url(#${id})`} />
      {/* cabeceira com máscara */}
      <circle cx={178} cy={y0 - 66} r={46} fill={claro} />
      <ellipse cx={178} cy={y0 - 66} rx={30} ry={36} fill={cor} />
      <rect x={160} y={y0 - 80} width={10} height={6} rx={3} fill={escuro} />
      <rect x={186} y={y0 - 80} width={10} height={6} rx={3} fill={escuro} />
      <rect x={168} y={y0 - 54} width={20} height={5} rx={2.5} fill={escuro} />
      {/* faixas decorativas */}
      {[-150, -90, -30, 30].map((x) => <rect key={x} x={x} y={y0 - 112} width={14} height={104} rx={7} fill={escuro} opacity={0.35} />)}
      {brilho > 0 && (
        <g clipPath={`url(#${id}c)`}>
          <rect x={sh} y={y0 - 120} width={36} height={120} fill="#ffffff" opacity={0.28 * brilho} transform={`skewX(-20)`} />
        </g>
      )}
    </g>
  );
};
