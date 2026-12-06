import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Palavra } from "../types";
import { LEAD_S, TAIL_S } from "../formato";

type Grupo = { ws: Palavra[]; ini: number; fim: number };

/**
 * Agrupa as palavras (com o tempo REAL de cada uma no áudio) em legendas de até ~2 linhas no 9:16.
 * Quebra em pontuação forte (. ! ? ; :), em vírgula quando já há texto suficiente, ou ao estourar o limite.
 */
function agrupar(ps: Palavra[], max = 52): Grupo[] {
  const gs: Palavra[][] = [];
  let cur: Palavra[] = [];
  const len = (a: Palavra[]) => a.reduce((n, p) => n + p.w.length + 1, 0);
  for (const p of ps) {
    if (cur.length && len(cur) + p.w.length + 1 > max) { gs.push(cur); cur = []; }
    cur.push(p);
    if (/[.!?;:]["”)]?$/.test(p.w) || (/,["”)]?$/.test(p.w) && len(cur) >= 26)) { gs.push(cur); cur = []; }
  }
  if (cur.length) gs.push(cur);
  return gs.map((ws, i) => ({
    ws,
    ini: ws[0].t,
    // cada legenda fica até a próxima começar (sem piscar vazio entre elas)
    fim: i + 1 < gs.length ? gs[i + 1][0].t : ws[ws.length - 1].t + ws[ws.length - 1].d + 0.6,
  }));
}

/** Sem timing do TTS (áudio antigo): distribui as palavras pelo trecho útil da cena, proporcional ao tamanho. */
function estimar(texto: string, dur: number, atraso: number): Palavra[] {
  const toks = texto.trim().split(/\s+/);
  const total = toks.reduce((a, w) => a + w.length + 1, 0);
  const util = Math.max(1, dur - atraso - TAIL_S);
  let acc = 0;
  return toks.map((w) => {
    const t = (acc / total) * util;
    acc += w.length + 1;
    return { w, t, d: ((w.length + 1) / total) * util };
  });
}

export const Legenda: React.FC<{ texto: string; palavras?: Palavra[]; frames: number; atraso?: number }> = ({ texto, palavras, frames, atraso = LEAD_S }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const agora = frame / fps - atraso; // tempo dentro do áudio (o mp3 começa `atraso` s depois do início da cena)
  const ps = palavras?.length ? palavras : estimar(texto, frames / fps, atraso);
  const grupos = agrupar(ps);
  const g = grupos.find((x, i) => agora >= x.ini && agora < x.fim) ?? (agora < 0 ? undefined : grupos[grupos.length - 1]);
  if (!g || agora < g.ini - 0.05 || agora > g.fim + 0.3) return null;
  let atual = -1;
  g.ws.forEach((p, i) => { if (agora >= p.t) atual = i; });
  // zona segura de redes sociais: ~380px livres na base
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 380, display: "flex", justifyContent: "center" }}>
      <div style={{
        maxWidth: 940, padding: "22px 40px", background: "#1a0f0c", borderRadius: 28,
        fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 54, lineHeight: 1.22, textAlign: "center",
      }}>
        {g.ws.map((p, i) => (
          <span key={i} style={{ color: i === atual ? "#f2c14e" : "#fdf3dc" }}>{p.w}{i < g.ws.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </div>
  );
};
