import type { Layer } from "./types";
import { ease } from "./svg/util";

/** Movimento de uma camada no tempo (motion: from/to, keys, arc, bob, sway). Função pura, usada pelo render e pelo validador. */
export type Estado = { x: number; y: number; scale: number; rotate: number; opacity: number };
const CHAVES = ["x", "y", "scale", "rotate", "opacity"] as const;

export function resolve(layer: Layer, t: number, dur: number): Estado {
  const m = layer.motion;
  const base: Estado = { x: layer.x ?? 0, y: layer.y ?? 0, scale: layer.scale ?? 1, rotate: layer.rotate ?? 0, opacity: layer.opacity ?? 1 };
  if (!m) return base;
  const out = { ...base };
  if (m.keys?.length) {
    // keyframes: valores ausentes herdam o anterior (ou a base)
    const ks = [...m.keys].sort((a, b) => a.at - b.at);
    const tt = Math.min(1, Math.max(0, t / Math.max(0.001, dur)));
    const val = (k: (typeof ks)[number], c: (typeof CHAVES)[number], ate: number) => {
      for (let q = ate; q >= 0; q--) if (ks[q][c] !== undefined) return ks[q][c]!;
      return base[c];
    };
    let a = -1;
    for (let q = 0; q < ks.length; q++) if (ks[q].at <= tt) a = q;
    if (a < 0) { for (const c of CHAVES) out[c] = val(ks[0], c, 0); }
    else if (a >= ks.length - 1) { for (const c of CHAVES) out[c] = val(ks[a], c, a); }
    else {
      const k0 = ks[a], k1 = ks[a + 1];
      const raw = (tt - k0.at) / Math.max(0.0001, k1.at - k0.at);
      const p = ease[k1.ease ?? "inOut"](Math.min(1, Math.max(0, raw)));
      for (const c of CHAVES) { const va = val(k0, c, a), vb = val(k1, c, a + 1); out[c] = va + (vb - va) * p; }
    }
  } else {
    const delay = m.delay ?? 0;
    const raw = Math.min(1, Math.max(0, (t - delay) / Math.max(0.001, dur - delay)));
    const p = ease[m.ease ?? "inOut"](raw);
    for (const c of CHAVES) {
      const a = m.from?.[c] ?? base[c];
      const b = m.to?.[c] ?? base[c];
      out[c] = a + (b - a) * p;
    }
    if (m.arc) out.y -= m.arc * 4 * raw * (1 - raw);
  }
  if (m.bob) out.y += Math.sin(t * 1.5) * m.bob;
  if (m.sway) out.rotate += Math.sin(t * 1.2) * m.sway;
  return out;
}

