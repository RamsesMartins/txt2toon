import type { Elenco, Layer } from "./types";

export type LayerResolvida = Layer & { type: string };

/** Resolve `ator` (+ `variante`) do elenco em `type` + `props` + `scale`. Aparência: ator < variante < props da cena. */
export function resolver(l: Layer, elenco?: Elenco): LayerResolvida {
  if (!l.ator) return l as LayerResolvida;
  const a = elenco?.[l.ator];
  if (!a) return { ...l, type: "" };
  const v = l.variante ? a.variantes?.[l.variante] : undefined;
  return { ...l, type: a.asset, scale: (l.scale ?? 1) * (a.escala ?? 1), props: { ...a.props, ...v, ...l.props } };
}
