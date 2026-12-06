/**
 * npm run animar -- historias/minha-historia.txt        # tudo: validar → voz → sync → render
 * Etapas soltas (mesmo argumento .txt):  validar | stills [id-da-cena] | quadros [id-da-cena] | voz [--force] | sync | render | studio
 *   ex.: npm run etapa -- stills historias/minha-historia.txt
 *
 * O ROTEIRO (src/data/<nome>.json) é escrito pelo Claude Code como diretor: `/animar historias/minha-historia.txt`.
 */
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { ativar, garantirAtiva, carregar, lerTxt, projeto, temCenas } from "./lib";
import { validar, avisos } from "./validar";
import { aplicarElenco } from "./elenco";
import { gerarVoz } from "./voz";
import { sincronizar } from "./sync";
import { fazerQuadros, fazerStills, renderizar } from "./remotion";

garantirAtiva();
const [a, b, c] = process.argv.slice(2);
const ETAPAS = ["validar", "stills", "quadros", "voz", "sync", "render", "studio", "vozes"];
if (a === "vozes") {
  const { MsEdgeTTS } = await import("msedge-tts");
  const { carregarElenco } = await import("./lib");
  console.log("Vozes pt do Edge TTS (use o nome em vozes.json):");
  for (const v of (await new MsEdgeTTS().getVoices()).filter((x) => x.Locale.startsWith("pt-"))) console.log(`  ${v.ShortName}  ${v.Gender}`);
  console.log("\nElenco atual (vozes.json):");
  for (const [n, x] of Object.entries(carregarElenco().personagens)) console.log(`  ${n.padEnd(10)} ${x.voz}  tom ${x.tom ?? "0"}  vel ×${x.velocidade ?? 1}`);
  process.exit(0);
}
const etapa = ETAPAS.includes(a) ? a : "tudo";
const resto = etapa === "tudo" ? [a, b] : [b, c];
const arquivo = resto.find((x) => x && /\.(txt|md|json)$/.test(x));
const extra = resto.find((x) => x && x !== arquivo);

if (!arquivo || !existsSync(arquivo)) {
  console.error("uso: npm run animar -- arquivo.txt   |   npm run etapa -- <validar|stills|voz|sync|render|studio> arquivo.txt");
  process.exit(1);
}
const p = projeto(arquivo);

if (!temCenas(p)) {
  console.error(`✖ ainda não há roteiro de cenas (${p.json}).\n  Peça ao Claude Code (o diretor):  /animar ${arquivo}`);
  process.exit(2);
}
// aviso (não bloqueia): o roteiro de cenas ainda reflete o .txt? (mesmos trechos, e `|` ⇒ mesma voz)
if (arquivo.endsWith(".txt")) {
  const norm = (t: string) => t.replace(/\s+/g, " ").trim();
  const trechos = lerTxt(arquivo), cenas = carregar(p).cenas;
  const igual = trechos.length === cenas.length && trechos.every((t, i) => norm(cenas[i].narracao) === t.texto && (cenas[i].personagem ?? "") === (t.personagem ?? ""));
  if (!igual && trechos.length > 1) console.warn(`⚠ o .txt mudou desde que as cenas foram escritas (${trechos.length} trecho(s) no .txt, ${cenas.length} cena(s) no JSON). Rode /animar ${arquivo} para refazer as cenas.`);
}
const errosElenco = aplicarElenco(p); // mescla elenco global + série/tema + história e grava o snapshot no roteiro
const erros = [...errosElenco, ...validar(p)];
if (avisos.length) console.warn(`⚠ ${avisos.length} aviso(s) de posição/movimento (não bloqueiam; confira com: npm run etapa -- quadros ${arquivo}):\n` + avisos.map((e) => "  - " + e).join("\n"));
if (etapa === "validar" || erros.length) {
  if (erros.length) { console.error(`✖ ${erros.length} problema(s) em ${p.json}:\n` + erros.map((e) => "  - " + e).join("\n")); process.exit(3); }
  console.log(`✔ ${p.json} válido`);
  process.exit(0);
}

if (etapa === "stills") await fazerStills(p, extra);
else if (etapa === "quadros") await fazerQuadros(p, extra);
else if (etapa === "voz") await gerarVoz(p, extra === "--force");
else if (etapa === "sync") await sincronizar(p);
else if (etapa === "render") await renderizar(p);
else if (etapa === "studio") {
  ativar(p);
  spawn("npx", ["remotion", "studio", "src/index.ts"], { stdio: "inherit" });
} else {
  console.log("② voz…"); await gerarVoz(p, process.argv.includes("--force-voz"));
  console.log("③ sincronia…"); await sincronizar(p);
  console.log("④ render…"); await renderizar(p);
}
