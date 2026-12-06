import React, { useEffect, useRef, useState } from "react";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { Application, Container, Sprite, Texture } from "pixi.js";
import type { Fx } from "../types";
import { mulberry32 } from "../svg/util";

/**
 * Efeitos de partículas em PixiJS (WebGL), sincronizados ao frame do Remotion.
 * REGRA DE OURO: nenhum estado acumulado. A posição de cada partícula é uma função
 * pura de (parâmetros sorteados com seed, tempo). Assim o render paralelo funciona.
 */

type Particle = {
  sprite: Sprite;
  x0: number; y0: number; v: number; ph: number; size: number; f: number;
};

function dotTexture(): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; // flat: círculo sólido, sem halo
  g.beginPath();
  g.arc(32, 32, 30, 0, Math.PI * 2);
  g.fill();
  return Texture.from(c);
}

const DEFAULT_COLOR: Record<string, string> = {
  stars: "#ffffff", embers: "#ff9a3c", rain: "#cfe6ff", spray: "#ffffff",
  notes: "#ffd9f2", dust: "#ffe9c0", fireflies: "#fff3a0",
};
const DEFAULT_COUNT: Record<string, number> = {
  stars: 90, embers: 70, rain: 220, spray: 50, notes: 26, dust: 50, fireflies: 24,
};

const wrap = (v: number, m: number) => ((v % m) + m) % m;

function place(kind: Fx["kind"], p: Particle, t: number, W: number, H: number, k: number) {
  const s = p.sprite;
  switch (kind) {
    case "stars": {
      s.x = p.x0 * W; s.y = p.y0 * H * 0.55;
      s.alpha = (0.25 + 0.75 * Math.pow(Math.sin(t * p.v * 2 + p.ph) * 0.5 + 0.5, 2)) * k;
      s.scale.set(p.size * 0.12);
      break;
    }
    case "embers": {
      const y = H - wrap(p.y0 * H + t * p.v * 90, H + 80) + 40;
      s.x = p.x0 * W + Math.sin(t * p.f + p.ph) * 50 + t * 6;
      s.y = y;
      s.alpha = Math.min(1, (y / H) * 1.6) * (0.6 + 0.4 * Math.sin(t * 12 + p.ph)) * k;
      s.scale.set(p.size * 0.1);
      break;
    }
    case "rain": {
      const sp = 1300 + p.v * 700;
      s.x = wrap(p.x0 * (W + 400) - t * sp * 0.18, W + 400) - 200;
      s.y = wrap(p.y0 * H + t * sp, H + 80) - 40;
      s.rotation = 0.18;
      s.alpha = 0.35 * k;
      s.scale.set(0.05, 0.9 + p.size * 0.3);
      break;
    }
    case "spray": {
      const life = wrap(t * (0.4 + p.v * 0.3) + p.ph, 1);
      s.x = p.x0 * W + life * 90 * (p.f - 0.5);
      s.y = H * 0.55 + p.y0 * 220 - Math.sin(life * Math.PI) * (50 + p.size * 40);
      s.alpha = Math.sin(life * Math.PI) * 0.7 * k;
      s.scale.set(p.size * 0.06);
      break;
    }
    case "notes": {
      const life = wrap(t * (0.08 + p.v * 0.06) + p.ph, 1);
      s.x = p.x0 * W + Math.sin(life * 9 + p.ph * 6) * 70;
      s.y = H * 0.7 - life * H * 0.6;
      s.alpha = Math.sin(life * Math.PI) * 0.9 * k;
      s.scale.set(p.size * 0.18 * (0.8 + 0.2 * Math.sin(t * 5 + p.ph)));
      break;
    }
    case "dust": {
      s.x = wrap(p.x0 * W + t * (8 + p.v * 14), W);
      s.y = wrap(p.y0 * H + Math.sin(t * 0.6 + p.ph) * 30 - t * 4, H);
      s.alpha = (0.2 + 0.3 * Math.sin(t * 1.3 + p.ph) ** 2) * k;
      s.scale.set(p.size * 0.05);
      break;
    }
    case "fireflies": {
      s.x = p.x0 * W + Math.sin(t * 0.5 * p.v + p.ph) * 140 + Math.sin(t * 1.3 + p.ph) * 30;
      s.y = (0.45 + p.y0 * 0.5) * H + Math.cos(t * 0.4 * p.v + p.ph * 2) * 80;
      s.alpha = Math.pow(Math.sin(t * p.f * 0.6 + p.ph) * 0.5 + 0.5, 3) * k;
      s.scale.set(p.size * 0.16);
      break;
    }
  }
}

export const PixiFx: React.FC<{ fx: Fx[] }> = ({ fx }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const state = useRef<{ app: Application; groups: { fx: Fx; parts: Particle[] }[] } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender("pixi-init");
    let cancelled = false;
    let app: Application | null = null;
    (async () => {
      app = new Application();
      await app.init({
        width, height, backgroundAlpha: 0, antialias: true, autoStart: false,
        preference: "webgl", preserveDrawingBuffer: true, resolution: 1,
      });
      if (cancelled) { app.destroy(true); return; }
      host.current?.appendChild(app.canvas);
      app.canvas.style.width = "100%";
      app.canvas.style.height = "100%";
      const tex = dotTexture();
      const groups = fx.map((f, gi) => {
        const rnd = mulberry32((f.seed ?? 7) + gi * 101);
        const cont = new Container();
        const n = f.count ?? DEFAULT_COUNT[f.kind] ?? 40;
        const parts: Particle[] = [];
        for (let i = 0; i < n; i++) {
          const sprite = new Sprite(tex);
          sprite.anchor.set(0.5);
          sprite.tint = f.color ?? DEFAULT_COLOR[f.kind] ?? "#ffffff";
          cont.addChild(sprite);
          parts.push({ sprite, x0: rnd(), y0: rnd(), v: 0.4 + rnd() * 1.2, ph: rnd() * 6.283, size: 0.5 + rnd() * 1.1, f: 0.6 + rnd() * 1.6 });
        }
        app!.stage.addChild(cont);
        return { fx: f, parts };
      });
      state.current = { app, groups };
      setReady(true);
      continueRender(handle);
    })().catch((e) => { console.error(e); continueRender(handle); });
    return () => {
      cancelled = true;
      state.current = null;
      app?.destroy(true, { children: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const st = state.current;
    if (!ready || !st) return;
    const t = frame / fps;
    for (const g of st.groups) {
      const k = g.fx.intensity ?? 1;
      for (const p of g.parts) place(g.fx.kind, p, t, width, height, k);
    }
    st.app.renderer.render(st.app.stage);
  }, [frame, ready, fps, width, height]);

  return <div ref={host} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
};
