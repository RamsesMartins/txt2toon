import { ATORES } from "../src/svg/registry";
import { resolve } from "../src/movimento";
import { resolver } from "../src/elenco";
import type { Roteiro } from "../src/types";

/**
 * Checagem automática de posição e movimento (erros visuais: objetos voando, atores cortados, saltos, excesso de balanço).
 * `erros` bloqueiam o render; `avisos` aparecem mas não bloqueiam (revise com `npm run etapa -- quadros <txt>`).
 */
export const LIMITES = { bob: 40, sway: 12, arc: 450, fx: 2.2, velPx: 45, zoom: 1.45, pan: 160, paralaxe: 180, flutua: 70 };
const SOLO = new Set(["chao", "sala"]);
const PLANO_FIXO = new Set(["chao", "mar", "grama", "bruma", "sala", "colinas", "bosque", "vila", "montanha", "ilha", "nuvem", "sol", "lua", "passaros", "reflexo", "clarao", "redemoinho"]);
const APOIADOS = new Set(["casa", "lapide", "cama", "escrivaninha", "palmeira", "carro", "caverna"]);
const SEM_CHAO = new Set(["navio", "sereia", "cila"]); // vivem na água/acima dela
const N = 24;

export function checarMovimento(r: Roteiro): { erros: string[]; avisos: string[] } {
  const erros: string[] = [], avisos: string[] = [];
  for (const c of r.cenas ?? []) {
    if (r.estilo === "2.5d") continue;
    const q = `[${c.id}]`;
    const dur = Math.max(0.5, c.duracao);
    const cam = c.camera ?? {};
    if ((cam.zoomTo ?? 1) > LIMITES.zoom || (cam.zoomFrom ?? 1) > LIMITES.zoom) erros.push(`${q} camera.zoom acima de ${LIMITES.zoom} (corta atores e mostra bordas)`);
    if (Math.abs(cam.panX ?? 0) > LIMITES.pan || Math.abs(cam.panY ?? 0) > LIMITES.pan) erros.push(`${q} camera.pan acima de ${LIMITES.pan}px`);
    if ((cam.paralaxe ?? 0) > LIMITES.paralaxe) erros.push(`${q} camera.paralaxe acima de ${LIMITES.paralaxe}px`);
    const layers = (c.layers ?? []).map((raw) => ({ raw, l: resolver(raw, r.elenco) })).filter((x) => x.l.type);
    const chaoY = Math.min(...layers.filter((x) => SOLO.has(x.l.type)).map((x) => x.l.y ?? 9999));
    const atores: { nome: string; x: number; y: number; s: number }[] = [];
    for (const { raw, l } of layers) {
      const nome = raw.ator ?? l.type;
      const m = l.motion;
      if ((m?.bob ?? 0) > LIMITES.bob) erros.push(`${q} ${nome}: motion.bob ${m!.bob} > ${LIMITES.bob}px (parece tremer/voar)`);
      if (Math.abs(m?.sway ?? 0) > LIMITES.sway) erros.push(`${q} ${nome}: motion.sway ${m!.sway} > ${LIMITES.sway}° (balanço exagerado)`);
      if ((m?.arc ?? 0) > LIMITES.arc) erros.push(`${q} ${nome}: motion.arc ${m!.arc} > ${LIMITES.arc}px`);
      const A = typeof l.anim === "object" ? l.anim : null;
      if ((A?.f ?? 1) > LIMITES.fx) erros.push(`${q} ${nome}: anim.f ${A!.f} > ${LIMITES.fx} (intensidade exagerada)`);
      if (PLANO_FIXO.has(l.type)) continue;
      const ator = ATORES[l.type] !== undefined;
      const flutua = (typeof l.anim === "string" ? l.anim : A?.tipo) === "flutuar" || l.props?.flutua || l.props?.apoio === "mesa"; // apoio:"mesa" = sobre móvel
      // amostra o movimento
      let maxV = 0, fora = 0, prev = resolve(l, 0, dur);
      for (let k = 1; k <= N; k++) {
        const t = (k / N) * dur, e = resolve(l, t, dur);
        maxV = Math.max(maxV, Math.hypot(e.x - prev.x, e.y - prev.y) / ((dur / N) * 30)); // px/quadro
        if (k / N >= 0.35 && (e.x < 30 || e.x > 1050) && e.opacity > 0.05) fora++;
        prev = e;
      }
      if (maxV > LIMITES.velPx) avisos.push(`${q} ${nome}: velocidade de ${maxV.toFixed(0)}px/quadro (salto brusco; alongue a cena ou use ease)`);
      if (ator && fora > 0) avisos.push(`${q} ${nome}: sai do quadro (x<30 ou >1050) na maior parte da cena`);
      if (ator && !m && ((l.x ?? 0) < 60 || (l.x ?? 0) > 1020)) avisos.push(`${q} ${nome}: parado perto da borda (x=${l.x}); corre o risco de ficar cortado`);
      const y0 = resolve(l, 0, dur).y, y1 = resolve(l, dur, dur).y;
      if ((ator || APOIADOS.has(l.type)) && !SEM_CHAO.has(l.type) && !flutua && Number.isFinite(chaoY)) {
        const alto = chaoY - Math.max(y0, y1) - (m?.arc ?? 0) * 0;
        if (alto > LIMITES.flutua) avisos.push(`${q} ${nome}: pés ${alto.toFixed(0)}px acima da linha do chão (y=${chaoY}); parece flutuar. Use anim "flutuar" se for de propósito`);
      }
      if (ator && (y0 > 1360 || y1 > 1360) && !m?.keys) avisos.push(`${q} ${nome}: base em y>1360, na zona da legenda/UI`);
      if (ator) atores.push({ nome, x: l.x ?? 0, y: l.y ?? 0, s: l.scale ?? 1 });
    }
    for (let i = 0; i < atores.length; i++) for (let j = i + 1; j < atores.length; j++) {
      const a = atores[i], b = atores[j];
      if (Math.abs(a.x - b.x) < 70 * Math.min(a.s, b.s) && Math.abs(a.y - b.y) < 40) avisos.push(`${q} ${a.nome} e ${b.nome} sobrepostos (mesmo x/y)`);
    }
  }
  return { erros, avisos };
}
