import { REGISTRY } from "../src/svg/registry";
import { POSES } from "../src/svg/seres";
import { POSES_URSO } from "../src/svg/urso";
import { POSES_PESSOA } from "../src/svg/personagens";
import { POSES_GABRIEL } from "../src/svg/terror";
import { readdirSync, readFileSync } from "node:fs";
import { carregar, carregarElenco, type Projeto } from "./lib";
import { resolver } from "../src/elenco";
import { checarMovimento } from "./movimento";

/** Avisos não bloqueantes da última validação (posição/movimento). */
export const avisos: string[] = [];

/**
 * Regra de estilo FLAT 2.0: formas chapadas + degradês suaves do mesmo matiz, sombras suaves e duas faces (luz/sombra).
 * Proibido o que quebra o estilo limpo: texturas/imagens raster, ruído, mistura de blend e blur/sombra fortes (glow neon).
 */
const PROIBIDO = /feTurbulence|feImage|<image|mix-blend-mode|mixBlendMode|stdDeviation=["{ ]*(?:[9]|\d{2,})|blur\((?:[2-9]\d|\d{3,})|backgroundImage:\s*["`']?url\(/;
export function lintEstilo(): string[] {
  const e: string[] = [];
  const arqs = ["src/svg", "src/components", "src/pixi"].flatMap((d) => readdirSync(d).map((f) => `${d}/${f}`)).concat(["src/SceneView.tsx", "src/Film.tsx"]);
  for (const a of arqs.filter((x) => /\.tsx?$/.test(x)))
    readFileSync(a, "utf8").split("\n").forEach((l, i) => { if (PROIBIDO.test(l) && !l.trim().startsWith("//") && !l.trim().startsWith("/**")) e.push(`estilo Flat 2.0 violado em ${a}:${i + 1}: ${l.trim().slice(0, 80)}`); });
  return e;
}

const FX = ["stars", "embers", "rain", "spray", "notes", "dust", "fireflies"];

/** Valida o roteiro escrito pelo diretor (Claude Code). Retorna lista de erros (vazia = ok). */
export function validar(p: Projeto): string[] {
  const e: string[] = lintEstilo();
  let r;
  try { r = carregar(p); } catch (x) { return [`não consegui ler ${p.json}: ${(x as Error).message}`]; }
  if (!r.titulo) e.push("falta `titulo`");
  if (!r.cenas?.length) e.push("`cenas` vazio");
  const elenco = carregarElenco();
  const ids = new Set<string>();
  const vozes = new Map<string, number>(); // `voz` só vale para cenas consecutivas
  (r.cenas ?? []).forEach((c, i) => {
    if (!c.voz) return;
    const ant = vozes.get(c.voz);
    if (ant !== undefined && r.cenas[i - 1]?.voz !== c.voz) e.push(`[${c.id}] voz "${c.voz}" já usada em outra cena não vizinha: cenas que dividem a voz devem ser consecutivas`);
    vozes.set(c.voz, i);
  });
  const cor = /^#[0-9a-fA-F]{6}$/;
  for (const c of r.cenas ?? []) {
    const q = `[${c.id}]`;
    if (!c.id || ids.has(c.id)) e.push(`${q} id ausente ou repetido`);
    ids.add(c.id);
    if (!c.narracao?.trim()) e.push(`${q} sem narração`);
    if (c.personagem && !elenco.personagens[c.personagem] && !elenco.personagens[r.elenco?.[c.personagem]?.voz ?? ""]) e.push(`${q} personagem "${c.personagem}" não existe em vozes.json nem no elenco visual com \`voz\` (${Object.keys(elenco.personagens).join(", ")})`);
    if (typeof c.duracao !== "number" || c.duracao <= 0) e.push(`${q} duracao inválida`);
    if (c.horizonte !== undefined && (c.horizonte < 300 || c.horizonte > 1700)) e.push(`${q} horizonte deve ficar entre 300 e 1700`);
    if (!Array.isArray(c.ceu) || c.ceu.length !== 3 || !c.ceu.every((x) => cor.test(x))) e.push(`${q} ceu deve ter 3 cores #rrggbb`);
    if (c.mar && !c.mar.every((x) => cor.test(x))) e.push(`${q} mar deve ter 2 cores #rrggbb`);
    if (r.estilo === "2.5d") { if (!c.cena3d?.camera || !Array.isArray(c.cena3d?.objetos)) e.push(`${q} 2.5d exige cena3d.camera e cena3d.objetos`); continue; }
    if (!c.layers?.length) e.push(`${q} sem layers`);
    let mar = 0;
    for (const raw of c.layers ?? []) {
      if (!raw.type === !raw.ator) { e.push(`${q} cada layer precisa de \`type\` OU \`ator\` (não os dois)`); continue; }
      if (raw.ator) {
        const a = r.elenco?.[raw.ator];
        if (!a) { e.push(`${q} ator "${raw.ator}" não existe no elenco (${Object.keys(r.elenco ?? {}).join(", ") || "vazio"})`); continue; }
        if (raw.variante && !a.variantes?.[raw.variante]) e.push(`${q} ${raw.ator}: variante "${raw.variante}" não existe (${Object.keys(a.variantes ?? {}).join(", ") || "nenhuma"})`);
        const fixo: Record<string, unknown> = { ...a.props, ...(raw.variante ? a.variantes?.[raw.variante] : {}) };
        for (const k of Object.keys(raw.props ?? {})) if (k in fixo && JSON.stringify(fixo[k]) !== JSON.stringify(raw.props![k])) e.push(`${q} ${raw.ator}: props.${k} contradiz o cadastro do elenco (${JSON.stringify(fixo[k])}); mude no elenco ou use outra variante`);
      }
      const l = resolver(raw, r.elenco);
      if (!REGISTRY[l.type]) e.push(`${q} asset desconhecido "${l.type}" (existentes: ${Object.keys(REGISTRY).join(", ")})`);
      if (l.type === "mar") mar++;
      if (l.type === "heroi" && l.props?.pose && !(String(l.props.pose) in POSES)) e.push(`${q} pose inválida "${l.props.pose}" (${Object.keys(POSES).join(", ")})`);
      if (l.type === "urso" && l.props?.pose && !POSES_URSO.includes(String(l.props.pose))) e.push(`${q} pose de urso inválida "${l.props.pose}" (${POSES_URSO.join(", ")})`);
      if (l.type === "gabriel" && l.props?.pose && !POSES_GABRIEL.includes(String(l.props.pose))) e.push(`${q} pose de gabriel inválida "${l.props.pose}" (${POSES_GABRIEL.join(", ")})`);
      if (["sabio", "pesquisadora", "monge", "mercador"].includes(l.type) && l.props?.pose && !POSES_PESSOA.includes(String(l.props.pose))) e.push(`${q} pose de ${l.type} inválida "${l.props.pose}" (${POSES_PESSOA.join(", ")})`);
      if (l.type === "navio" && l.props?.heroi && !(String(l.props.heroi) in POSES)) e.push(`${q} navio.heroi inválido "${l.props.heroi}"`);
      if ((l.x ?? 0) < -300 || (l.x ?? 0) > 1400 || (l.y ?? 0) < -300 || (l.y ?? 0) > 2300) e.push(`${q} ${l.type} fora do canvas (x=${l.x}, y=${l.y})`);
    }
    if (mar === 1) e.push(`${q} "mar" deve aparecer 2x: parte "fundo" e depois parte "frente"`);
    if (mar > 0 && !c.mar) e.push(`${q} usa "mar" mas não define \`mar\` (2 cores)`);
    for (const f of c.fx ?? []) if (!FX.includes(f.kind)) e.push(`${q} fx desconhecido "${f.kind}" (${FX.join(", ")})`);
  }
  const m = checarMovimento(r);
  avisos.splice(0, avisos.length, ...m.avisos);
  e.push(...m.erros);
  return e;
}
