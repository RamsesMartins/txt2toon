/**
 * Interface web LOCAL para gerenciar histórias, roteiros e vídeos:  npm run ui  →  http://localhost:4321
 * Só lê/escreve os arquivos do estúdio e chama o pipeline existente (pipeline/cli.ts). A direção (escrever o roteiro de cenas)
 * continua sendo feita pelo Claude Code com `/animar <txt>`: a interface mostra o comando para copiar.
 */
import http from "node:http";
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lerTxt, slugify } from "../pipeline/lib";

const RAIZ = process.cwd();
const PORTA = Number(process.env.PORT ?? 4321);
const HOST = "127.0.0.1";
const MIME: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".mp4": "video/mp4", ".json": "application/json" };
const ETAPAS = ["validar", "stills", "quadros", "voz", "sync", "audio", "render", "tudo"] as const;
type Etapa = (typeof ETAPAS)[number];

const lerJson = <T,>(f: string): T | null => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
const mtime = (f: string) => statSync(f).mtimeMs;
const norm = (t: string) => t.replace(/\s+/g, " ").trim();

type Cena = { id: string; titulo?: string; narracao: string; personagem?: string; voz?: string; duracao: number; mood?: string };
type Roteiro = { titulo?: string; cenas: Cena[] };

/** Histórias = união de historias/*.txt e src/data/*.json (menos ativa.json), indexadas pelo slug. */
function descobrir() {
  const mapa = new Map<string, { slug: string; txt: string | null }>();
  if (existsSync("historias")) for (const f of readdirSync("historias")) if (/\.(txt|md)$/.test(f)) { const slug = slugify(path.basename(f, path.extname(f))); mapa.set(slug, { slug, txt: `historias/${f}` }); }
  if (existsSync("src/data")) for (const f of readdirSync("src/data")) if (f.endsWith(".json") && f !== "ativa.json") { const slug = f.slice(0, -5); if (!mapa.has(slug)) mapa.set(slug, { slug, txt: null }); }
  return [...mapa.values()];
}
const achar = (slug: string) => descobrir().find((h) => h.slug === slug);

function videos(slug: string) {
  if (!existsSync("out")) return [];
  const re = new RegExp(`^${slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(-v\\d+)?\\.mp4$`);
  return readdirSync("out").filter((f) => re.test(f)).map((f) => ({ nome: f, url: `/out/${f}`, bytes: statSync(`out/${f}`).size, data: mtime(`out/${f}`) })).sort((a, b) => b.data - a.data);
}
const imagem = (dir: string, id: string) => (existsSync(`out/${dir}/${id}.png`) ? `/out/${dir}/${id}.png?v=${Math.round(mtime(`out/${dir}/${id}.png`))}` : null);

function resumo(h: { slug: string; txt: string | null }) {
  const json = `src/data/${h.slug}.json`;
  const r = existsSync(json) ? lerJson<Roteiro>(json) : null;
  const v = videos(h.slug);
  const primeira = r?.cenas[0] ? imagem(`${h.slug}/stills`, r.cenas[0].id) : null;
  return {
    slug: h.slug, titulo: r?.titulo || (h.txt ? readFileSync(h.txt, "utf8").split("\n")[0].trim() : h.slug),
    temTxt: !!h.txt, temRoteiro: !!r, cenas: r?.cenas.length ?? 0, duracao: r ? r.cenas.reduce((a, c) => a + c.duracao, 0) : 0,
    video: v[0] ?? null, miniatura: primeira, atualizado: Math.max(h.txt ? mtime(h.txt) : 0, r ? mtime(json) : 0, v[0]?.data ?? 0),
  };
}

function detalhe(h: { slug: string; txt: string | null }) {
  const json = `src/data/${h.slug}.json`;
  const r = existsSync(json) ? lerJson<Roteiro>(json) : null;
  let desatualizado = false;
  if (h.txt && r && h.txt.endsWith(".txt")) {
    const t = lerTxt(h.txt);
    desatualizado = t.length > 1 && !(t.length === r.cenas.length && t.every((x, i) => norm(r.cenas[i].narracao) === x.texto && (r.cenas[i].personagem ?? "") === (x.personagem ?? "")));
  }
  const job = [...jobs.values()].find((j) => j.slug === h.slug && j.status === "rodando");
  const ultimo = [...jobs.values()].filter((j) => j.slug === h.slug).pop();
  const cenas = r?.cenas ?? [];
  const mp3 = existsSync(`public/audio/${h.slug}`) ? readdirSync(`public/audio/${h.slug}`).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)) : [];
  const vozes = [...new Set(cenas.map((c) => c.voz ?? c.id))];
  const v0 = videos(h.slug)[0];
  const fonte = Math.max(h.txt ? mtime(h.txt) : 0, r ? mtime(json) : 0);
  const etapas = {
    roteiro: !!r,
    stills: cenas.length > 0 && cenas.every((c) => imagem(`${h.slug}/stills`, c.id)),
    voz: vozes.length > 0 && vozes.every((v) => mp3.includes(v)),
    video: !v0 ? "nao" : v0.data < fonte ? "desatualizado" : "ok",
  };
  return {
    ...resumo(h), etapas, gerados: gerados(h.slug), ultimoJob: ultimo?.id ?? null, txtPath: h.txt, txt: h.txt ? readFileSync(h.txt, "utf8") : "", desatualizado, videos: videos(h.slug), jobAtivo: job?.id ?? null,
    cenas: (r?.cenas ?? []).map((c) => ({ id: c.id, titulo: c.titulo, narracao: c.narracao, personagem: c.personagem ?? null, voz: c.voz ?? null, duracao: c.duracao, mood: c.mood ?? null,
      still: imagem(`${h.slug}/stills`, c.id), quadros: imagem(`${h.slug}/quadros`, c.id) })),
  };
}

// ---------- arquivos gerados (apagáveis) ----------
// "video" = MP4 e versões; "cenas" = stills, quadros e áudio das cenas. O roteiro (.txt e .json) nunca é apagado.
const pastasCenas = (slug: string) => [`out/${slug}/stills`, `out/${slug}/quadros`, `public/audio/${slug}`];
function medir(p: string): { arquivos: number; bytes: number } {
  if (!existsSync(p)) return { arquivos: 0, bytes: 0 };
  const st = statSync(p);
  if (!st.isDirectory()) return { arquivos: 1, bytes: st.size };
  return readdirSync(p).reduce((a, f) => { const m = medir(path.join(p, f)); return { arquivos: a.arquivos + m.arquivos, bytes: a.bytes + m.bytes }; }, { arquivos: 0, bytes: 0 });
}
const somar = (xs: { arquivos: number; bytes: number }[]) => xs.reduce((a, x) => ({ arquivos: a.arquivos + x.arquivos, bytes: a.bytes + x.bytes }), { arquivos: 0, bytes: 0 });
const gerados = (slug: string) => ({ video: somar(videos(slug).map((v) => medir(`out/${v.nome}`))), cenas: somar(pastasCenas(slug).map(medir)) });

const CAMPOS_GERADOS = ["audio", "audioHash", "palavras", "audioFrom", "audioDelay"] as const;
function apagar(slug: string, alvos: string[]) {
  const antes = gerados(slug);
  if (alvos.includes("video")) for (const v of videos(slug)) rmSync(`out/${v.nome}`, { force: true });
  if (alvos.includes("cenas")) {
    for (const d of pastasCenas(slug)) rmSync(d, { recursive: true, force: true });
    // o roteiro volta ao estado "só autoral": remove os campos de áudio gerados (a voz os recria)
    const f = `src/data/${slug}.json`, r = existsSync(f) ? lerJson<Roteiro & { cenas: Record<string, unknown>[] }>(f) : null;
    if (r && r.cenas.some((c) => CAMPOS_GERADOS.some((k) => k in c))) {
      for (const c of r.cenas) for (const k of CAMPOS_GERADOS) delete c[k];
      writeFileSync(f, JSON.stringify(r, null, 1));
    }
  }
  const depois = gerados(slug);
  return { arquivos: antes.video.arquivos + antes.cenas.arquivos - depois.video.arquivos - depois.cenas.arquivos, bytes: antes.video.bytes + antes.cenas.bytes - depois.video.bytes - depois.cenas.bytes };
}

// ---------- execução do pipeline ----------
type Job = { id: string; slug: string; etapa: string; status: "rodando" | "ok" | "erro"; log: string; code: number | null };
const jobs = new Map<string, Job>();
let seq = 0;
const SEM_ANSI = /\x1b\[[0-9;]*[A-Za-z]/g;

function rodar(slug: string, txt: string, etapa: Etapa, opc: { cena?: string; force?: boolean }) {
  const passos: string[][] = (etapa === "audio" ? ["voz", "sync"] : [etapa]).map((e) => {
    const args = ["pipeline/cli.ts"];
    if (e === "tudo") args.push(txt); else args.push(e, txt);
    if (opc.cena && (e === "stills" || e === "quadros")) args.push(opc.cena);
    if (opc.force && e === "voz") args.push("--force");
    return args;
  });
  const job: Job = { id: String(++seq), slug, etapa, status: "rodando", log: `$ ${etapa} ${txt}\n`, code: null };
  jobs.set(job.id, job);
  const add = (b: Buffer) => { job.log = (job.log + b.toString().replace(SEM_ANSI, "")).slice(-60000); };
  const proximo = (i: number) => {
    if (i >= passos.length) { job.code = 0; job.status = "ok"; return; }
    const p = spawn(path.join(RAIZ, "node_modules/.bin/tsx"), passos[i], { cwd: RAIZ, env: { ...process.env, FORCE_COLOR: "0" } });
    p.stdout.on("data", add); p.stderr.on("data", add);
    p.on("close", (code) => { if (code === 0) proximo(i + 1); else { job.code = code; job.status = "erro"; } });
    p.on("error", (e) => { job.log += String(e); job.status = "erro"; });
  };
  proximo(0);
  return job;
}

// ---------- HTTP ----------
const json = (res: http.ServerResponse, code: number, body: unknown) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(body)); };
const corpo = (req: http.IncomingMessage) => new Promise<any>((ok, no) => { let s = ""; req.on("data", (c) => { s += c; if (s.length > 2e6) req.destroy(); }); req.on("end", () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } }); });

function arquivo(req: http.IncomingMessage, res: http.ServerResponse, base: string, rel: string) {
  const f = path.resolve(base, "." + path.sep + decodeURIComponent(rel));
  if (!f.startsWith(path.resolve(base) + path.sep) || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404); return res.end("não encontrado"); }
  const { size } = statSync(f);
  const tipo = MIME[path.extname(f)] ?? "application/octet-stream";
  const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (range) { // vídeo precisa de Range para avançar/voltar
    const ini = range[1] ? Number(range[1]) : 0, fim = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { "content-type": tipo, "accept-ranges": "bytes", "content-range": `bytes ${ini}-${fim}/${size}`, "content-length": fim - ini + 1 });
    return createReadStream(f, { start: ini, end: fim }).pipe(res);
  }
  res.writeHead(200, { "content-type": tipo, "content-length": size, "accept-ranges": "bytes", "cache-control": "no-cache" });
  createReadStream(f).pipe(res);
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
    // só aceita acesso local (protege contra DNS rebinding) e, em escrita, só da própria página (protege contra CSRF)
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? "")) { res.writeHead(403); return res.end("host não permitido"); }
    if (req.method !== "GET" && req.method !== "HEAD" && req.headers.origin !== `http://${req.headers.host}`) return json(res, 403, { erro: "origem não permitida" });

    const p = url.pathname;
    if (p.startsWith("/out/")) return arquivo(req, res, path.join(RAIZ, "out"), p.slice(5));
    if (!p.startsWith("/api/")) return arquivo(req, res, path.join(RAIZ, "ui/public"), p === "/" ? "index.html" : p.slice(1));

    if (p === "/api/historias" && req.method === "GET") return json(res, 200, descobrir().map(resumo).sort((a, b) => b.atualizado - a.atualizado));
    if (p === "/api/historias" && req.method === "POST") {
      const { titulo, texto } = await corpo(req);
      if (!titulo?.trim() || !texto?.trim()) return json(res, 400, { erro: "informe título e texto" });
      const slug = slugify(titulo), f = `historias/${slug}.txt`;
      if (descobrir().some((h) => h.slug === slug)) return json(res, 409, { erro: `já existe uma história "${slug}"` });
      mkdirSync("historias", { recursive: true });
      writeFileSync(f, `${titulo.trim().toUpperCase()}\n\n${texto.trim().replace(/\r/g, "")}\n`);
      return json(res, 201, { slug });
    }
    let m = p.match(/^\/api\/historias\/([a-z0-9-]+)(\/txt|\/etapa|\/apagar)?$/);
    if (m) {
      const h = achar(m[1]);
      if (!h) return json(res, 404, { erro: "história não encontrada" });
      if (!m[2] && req.method === "GET") return json(res, 200, detalhe(h));
      if (m[2] === "/txt" && req.method === "PUT") {
        if (!h.txt) return json(res, 400, { erro: "esta história não tem .txt" });
        const { texto } = await corpo(req);
        if (typeof texto !== "string" || !texto.trim()) return json(res, 400, { erro: "texto vazio" });
        writeFileSync(h.txt, texto.endsWith("\n") ? texto : texto + "\n");
        return json(res, 200, detalhe(h));
      }
      if (m[2] === "/apagar" && req.method === "POST") {
        const { alvos } = await corpo(req);
        if (!Array.isArray(alvos) || !alvos.length || !alvos.every((a) => a === "video" || a === "cenas")) return json(res, 400, { erro: "alvos inválidos" });
        if ([...jobs.values()].some((j) => j.slug === h.slug && j.status === "rodando")) return json(res, 409, { erro: "há uma etapa rodando para esta história" });
        return json(res, 200, { apagado: apagar(h.slug, alvos), historia: detalhe(h) });
      }
      if (m[2] === "/etapa" && req.method === "POST") {
        const { etapa, cena, force } = await corpo(req);
        if (!ETAPAS.includes(etapa)) return json(res, 400, { erro: "etapa inválida" });
        if (!h.txt) return json(res, 400, { erro: "esta história não tem .txt" });
        if (cena && !/^[\w-]+$/.test(cena)) return json(res, 400, { erro: "id de cena inválido" });
        if ([...jobs.values()].some((j) => j.slug === h.slug && j.status === "rodando")) return json(res, 409, { erro: "já há uma etapa rodando para esta história" });
        return json(res, 202, { id: rodar(h.slug, h.txt, etapa, { cena, force }).id });
      }
    }
    m = p.match(/^\/api\/jobs\/(\d+)$/);
    if (m && req.method === "GET") { const j = jobs.get(m[1]); return j ? json(res, 200, j) : json(res, 404, { erro: "job não encontrado" }); }
    json(res, 404, { erro: "rota não encontrada" });
  } catch (e) { json(res, 500, { erro: String(e) }); }
}).listen(PORTA, HOST, () => console.log(`txt2toon UI → http://localhost:${PORTA}`));
