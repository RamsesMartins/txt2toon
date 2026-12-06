# txt2toon — Claude Code como diretor de animação

Stack: **Remotion** (timeline/render) + **PixiJS** (partículas WebGL) + **SVG procedural** (personagens/cenários) + **Edge TTS** (voz gratuita). Sem API key: o roteiro de cenas é escrito pelo Claude Code.

**Formato fixo: vídeo vertical 9:16 (1080×1920, 30 fps) · estilo Flat 2.0 (degradês suaves, sombras de contato, cenário rico e de baixo contraste; atores em destaque) · ritmo rápido: voz 1,5×, cortes secos, legendas sincronizadas por palavra** (cores sólidas, sem gradientes/sombras; o validador reprova).

## Uso
1. Escreva sua história em qualquer `.txt` (ex.: `historias/a-eneida.txt`).
   - Cada parágrafo (separado por linha em branco) = uma cena e um arquivo de voz. Para **várias cenas na mesma voz, sem cortes**, coloque `|` no meio do parágrafo: `...de um menino | em troca de comida enlatada.` (2 cenas, 1 áudio).
   - **Vozes por personagem:** comece o parágrafo com `NOME:` (`MENINO: Eu troco ele por comida!`); sem prefixo fala o NARRADOR. As vozes (Edge TTS, gratuito, com variação de `tom` e `velocidade`) ficam em `vozes.json`; `npm run etapa -- vozes` lista as disponíveis.
   - **Série em várias partes com os mesmos personagens:** logo abaixo do título, uma linha `@elenco: nome-da-serie` (ex.: `@elenco: wojtek`). Os personagens (aparência e voz) ficam em `elenco/<nome>.json` e são reutilizados por todas as partes. Escopos: `elenco/global.json` (todos) → série/tema (`@elenco:`) → história (`elenco/<slug>.json`, automático).
2. No Claude Code, dentro desta pasta: **`/animar historias/a-eneida.txt`**
   → eu leio, planejo as cenas, escrevo `src/data/a-eneida.json`, valido, renderizo stills, reviso a composição e produzo `out/a-eneida.mp4`.
3. Reexecutar sem mim (após editar o JSON à mão): `npm run animar -- historias/a-eneida.txt`.

## Comandos
| | |
|---|---|
| `npm run animar -- <txt>` | voz → sincronia → render |
| `npm run etapa -- validar <txt>` | checa o JSON de cenas |
| `npm run etapa -- stills <txt> [id]` | PNG por cena em `out/<nome>/stills/` |
| `npm run etapa -- voz <txt> [--force]` · `sync` · `render` | etapas soltas |
| `npm run studio -- <txt>` | Remotion Studio com a história (use `npm run etapa -- studio <txt>`) |

## Estrutura
- `historias/*.txt` — suas histórias. `src/data/<nome>.json` — roteiro de cenas (gerado por mim, editável).
- `.claude/skills/animar/SKILL.md` — o "manual do diretor" (catálogo de assets, regras de composição, fluxo).
- `src/svg/*` — assets (registro em `registry.tsx`); `src/pixi/PixiFx.tsx` — efeitos; `src/SceneView.tsx`, `src/Film.tsx` — composição.
- `elenco/*.json` — elenco VISUAL (personagens fixos por global/série-tema/história).
- `vozes.json` — elenco de vozes (personagem → voz/tom/velocidade).
- `pipeline/` — `cli.ts` (comandos), `validar.ts`, `voz.ts`, `sync.ts`, `remotion.ts` (render e stills).

## Regras de ouro
Tudo é função pura de `t`/frame (o Remotion renderiza frames em paralelo): sem `Math.random()`, `useState` acumulado ou `setInterval`; use `mulberry32(seed)`. Detalhes e criação de novos assets no SKILL.md.
