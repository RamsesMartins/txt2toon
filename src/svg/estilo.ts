import { useId } from "react";
import { lerpColor } from "./util";

/** Flat 2.0: id único por instância para gradientes (evita colisão entre assets iguais com cores diferentes). */
export const useUid = (prefixo: string) => prefixo + useId().replace(/[^a-zA-Z0-9]/g, "");

/** Cor do horizonte da cena — usada como "névoa" para suavizar o cenário (perspectiva atmosférica). */
export const nevoa = (ctx: any): string => ctx?.ceu?.[2] ?? "#ffffff";
/** Aproxima uma cor da névoa: prof 0 = cor original (perto), 1 = totalmente na cor do horizonte (longe). */
export const tintar = (cor: string, ctx: any, prof: number) => lerpColor(cor, nevoa(ctx), prof);
export const escurecer = (cor: string, k: number) => lerpColor(cor, "#000000", k);
export const clarear = (cor: string, k: number) => lerpColor(cor, "#ffffff", k);
