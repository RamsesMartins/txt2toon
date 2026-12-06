---
name: animar
description: Dirige uma animação 2D a partir de um arquivo .txt. Claude Code atua como roteirista e diretor de arte (sem API externa), escreve src/data/<historia>.json com cenas/assets/efeitos, revisa os frames e renderiza o MP4. Use quando o usuário passar um .txt de história para animar, ou pedir "/animar arquivo.txt".
argument-hint: historias/minha-historia.txt
---

# /animar — você é o diretor

O usuário passa um `.txt` (história, resumo, capítulo, ou narração pronta). **Você** escreve o roteiro de cenas; os scripts cuidam do resto. Nunca peça API key nem chame API externa: a "IA do estúdio" é você.

## Regras fixas do estúdio (não negociáveis, valem para toda história)
0. **Ritmo de vídeo curto:** narração SEMPRE a 1,5× (`VELOCIDADE_VOZ` em `src/formato.ts`), **cortes secos entre cenas (sem fade/dissolve)**, respiro mínimo (0,1 s antes e 0,25 s depois da fala), sem cartões de abertura/encerramento nem letreiros de cena. Legendas sincronizadas palavra a palavra com o áudio.
1. **Formato SEMPRE 9:16 vertical: 1080×1920 px, 30 fps** (Reels/Shorts/TikTok). É fixo em `src/formato.ts`; não existe campo de resolução no roteiro. Pense em enquadramento de celular: planos fechados, personagens grandes, composição em colunas verticais (céu em cima, ação no meio, chão/mar embaixo).
2. **Estilo padrão: CARTOON** (Flat 2.0 + contorno escuro grosso nos atores, contorno fino nos elementos de destaque do cenário e cores um pouco mais vivas nos atores; `src/SceneView.tsx`). Sem `estilo` no roteiro = cartoon. Alternativas opt-in via campo `"estilo"` no JSON de cenas: `"flat"` (Flat 2.0 puro, sem contorno), `"lowpoly"` (facetas) e `"2.5d"` (cena 3D em `cena3d`, ver `src/three/`). A base de desenho é sempre **Flat 2.0**: formas vetoriais limpas e geométricas (cantos arredondados, sem contornos grossos), cores sólidas com **degradês suaves do mesmo matiz**, **duas faces (luz/sombra)** nos volumes, **sombras suaves de contato** sob os atores, halos suaves e **profundidade em camadas** (parallax/perspectiva atmosférica). Proibido: texturas/imagens raster, ruído, blur/sombra pesados (glow neon), mistura de blend e degradês de cores contrastantes. O motor já aplica: céu em degradê até o `horizonte`, sombra de contato automática em atores (`ATORES` em `registry.tsx`), vinheta suave nas bordas. `npm run etapa -- validar` reprova o que quebra o estilo (`lintEstilo`).
   - **Foco nos atores (regra de ouro):** o cenário é rico, mas **de baixo contraste e menos saturado**; os atores têm o **maior contraste e a maior saturação** da cena. Em todo asset de cenário use `prof` (0 = perto, 1 = longe) para misturar a cor com a cor do horizonte (`ceu[2]`); fundo ≈ `prof` 0.4–0.7, meio-plano 0.2–0.4, atores nunca tingidos. Não ponha elementos de cenário brilhantes/saturados/detalhados atrás ou ao lado do ator no mesmo ponto: o detalhe vai para as laterais e para o alto; o centro atrás do ator fica calmo.
   - **Cenário em 4 planos (do fundo para a frente):** (1) céu: sol/lua, nuvens, `passaros`; (2) fundo distante: `montanha`, `colinas`, `ilha` pequena, `vila` distante; (3) meio-plano: `bosque`, `vila`, construções, `bruma` (névoa) — a bruma vem **depois** do meio-plano e **antes** do chão/atores; (4) primeiro plano: `chao` + `grama`, adereços; depois os atores. Em cena de mar: `reflexo` do sol/lua logo após o `mar` fundo.
   - Cada cena deve ter **ao menos 3 elementos de cenário além do básico** (ex.: `colinas`+`vila`+`bruma`+`grama`, ou `ilha` distante+`passaros`+`reflexo`+`bruma`), mas só 1–2 atores em destaque.
3. **Zonas seguras de rede social**: não ponha nada importante em y < 130, nem em y > 1320 (legenda ocupa ~1340–1540; a UI do app cobre a base). **Sem moldura** (a faixa meandro foi removida: o vídeo é tela cheia); mantenha só as zonas seguras.

0b. **GANCHO VISUAL nos primeiros 3–5 s (prioridade máxima).** Quem rola o feed decide em 3–5 s se fica ou pula, e o vídeo não tem abertura nem fade: **o frame 0 já é o anúncio do vídeo**. Aplique à **cena 1** (e à 1ª imagem de qualquer cena com `|` na abertura):
   - **Frame 0 = a imagem mais forte do vídeo.** Ela ilustra a 1ª frase da narração (o choque), não é uma paisagem de abertura. Nunca comece com céu vazio, cenário calmo, ator pequeno ou longe, nem com tela parada esperando a fala.
   - **Assunto gigante e central:** o ator/objeto do gancho em plano fechado (`scale` alto, ex. 2.0–2.6 para atores; cavalo/navio no máximo que a tela comportar sem cortar), na faixa y ≈ 450–1250, com **maior contraste e saturação da cena inteira**. Fundo mais calmo e de baixo contraste (regra de ouro), com **um único ponto focal**.
   - **Movimento desde o frame 0:** nada parado. Use `motion` sem `delay` (ou ≤ 0.2 s) no assunto (`from`→`to`, `bob`, `sway`, `arc`), câmera com zoom/pan perceptível já no 1º segundo (ex.: `zoomFrom 1.25 → zoomTo 1.0` revelando, ou `1.0 → 1.2` aproximando; o validador reprova zoom > 1.45) e 1–2 `fx` de energia (`embers`, `dust`, `rain`, `spray`, `clarao`…). Evite entradas lentas (ator surgindo com `opacity` de 0 por mais de ~0.3 s).
   - **Uma mudança visível a cada ~1,5–2 s** dentro dos 5 s (câmera que revela, ator que se move, objeto que entra, `clarao`). Se o parágrafo do gancho tiver ≥ 12 palavras e **não** houver `|`, não altere o texto: compense com `motion`/`camera`/`fx` e **sugira ao usuário** marcar um `|` na frase para trocar de imagem sem cortar a voz.
   - **Cor e corte:** a cena 1 tem paleta de alto contraste (céu mais dramático) e a cena 2 muda claramente de plano/cor, para o primeiro corte seco ser notado e reforçar o ritmo.
   - **Legibilidade em silêncio:** a legenda já aparece desde o 1º quadro; mantenha o assunto fora da zona da legenda (y 1340–1540) para o texto e a imagem não competirem.
   - **Teste dos 3 segundos (obrigatório na revisão):** olhe o quadro de 12% da cena 1 na folha de `quadros` (≈ 0,5–0,7 s) e responda *"sem som, dá para entender o assunto e sentir curiosidade neste quadro?"*. Se não, refaça a composição antes de passar às outras cenas.

Raiz do projeto: a pasta do repositório (`txt2toon`). Rode tudo a partir dela.

## Fluxo (siga na ordem)

1. **Ler o .txt.** Slug = nome do arquivo sem extensão, minúsculo, sem acento, com hífens (`A Eneida.txt` → `a-eneida`). Roteiro de cenas = `src/data/<slug>.json`.
2. **Planejar** (mostre ao usuário em ~8 linhas: lista de cenas com uma frase de imagem cada). **Abra o plano com o gancho visual: o que aparece no frame 0 e o que se move/muda até os 3–5 s** (regra 0b). Não espere aprovação, a menos que o texto seja ambíguo.
3. **Escrever `src/data/<slug>.json`** com a ferramenta Write (schema abaixo). Não edite o JSON de outras histórias.
4. **Validar:** `npm run etapa -- validar <txt>`. Corrija até passar.
5. **Ver os frames:** `npm run etapa -- stills <txt>` (ou `stills <txt> <id-da-cena>` para uma só). Leia **cada** PNG de `out/<slug>/stills/` com Read e critique (checklist abaixo), **começando pela cena 1 e pelo teste dos 3 segundos (regra 0b)**. Depois rode `npm run etapa -- quadros <txt>` (ou com `<id-da-cena>`): folha de contato com 3 quadros por cena (12%, 50%, 88%) em `out/<slug>/quadros/`; leia as folhas das cenas com `motion`/`keys`/`anim` (entradas, saídas, objetos flutuando ou cortados). `validar` também imprime **avisos** de posição/movimento (pés acima do chão, ator sobre a borda, salto brusco, ator sobreposto) e **reprova** excessos (`bob` > 40, `sway` > 12°, `arc` > 450, `anim.f` > 2.2, câmera zoom > 1.45, pan > 160, paralaxe > 180): trate cada aviso ou justifique. Ajuste o JSON e regere só as cenas alteradas. No máximo ~3 rodadas.
6. **Se faltar um asset** (ex.: cervo, Atena, dragão, carro): crie-o (seção "Novos assets"), registre e valide visualmente antes de usar.
7. **Produzir:** `npm run animar -- <txt>` (voz → sincronia → render). Informe o caminho `out/<slug>.mp4`, a duração e o que ficou fraco.
8. Preview interativo opcional: `npm run etapa -- studio <txt>`.

**Modo revisão (ciclo com o `/critico`):** se receber uma lista de ajustes do crítico (`out/<slug>/critica/v<N>.md`), **não refaça do zero**: aplique os itens P0 → P1 → P2 em `src/data/<slug>.json`, regere stills/quadros só das cenas alteradas, renderize, salve `out/<slug>-v<N+1>.mp4` e responda "ajuste → o que foi feito" (e o que não deu e por quê). O ciclo só termina quando o crítico dá nota geral ≥ 8,5.

Se o usuário só pedir ajuste ("mais escuro", "troca a cena 3"), edite o JSON, regere stills da cena e rode `npm run animar` de novo (a voz regera sozinha as cenas cuja narração mudou, por hash; `--force` regera tudo. A voz também grava o tempo de cada palavra em `palavras`, que sincroniza as legendas com o áudio).

## Escrevendo as cenas

- **Texto em parágrafos** (ex.: gerado por `/roteiro-curiosidades`): a 1ª linha é o `titulo` (em maiúsculas) e **cada parágrafo = uma cena (ou várias, se tiver `|`), com o texto literal** na `narracao` (não reescreva nem junte parágrafos). Com a voz a 1,5× as cenas ficam curtas (≈ 4–8 s) e os cortes são secos (sem fade): compense com câmera/fx dinâmicos e imagens fortes; o 1º quadro é o gancho (regra 0b): comece com a imagem mais impactante, em plano fechado e já em movimento.
- **Várias cenas na mesma voz (`|`)**: dentro de um parágrafo, o usuário pode marcar `|` onde quer **trocar de imagem sem cortar a fala** (ex.: `...de um menino | em troca de comida enlatada.`). Cada trecho vira uma cena, todas com o **mesmo `"voz"`** (use o id da 1ª cena do parágrafo, ex.: `"voz": "02-filhote"`) e cada uma com **só o seu trecho** em `narracao` (sem o `|`, texto literal). O pipeline gera UM mp3 (`public/audio/<slug>/<voz>.mp3`) para o parágrafo, corta as cenas entre as palavras e a legenda segue a mesma voz. Cenas com o mesmo `voz` devem ser consecutivas; sem `|`, o parágrafo continua sendo uma cena. Cada trecho deve ter ao menos ~3 palavras (≥ 1,2 s). Cada cena do grupo ainda pede imagem/câmera próprios (varie o enquadramento: ex. o objeto citado em destaque). Não escreva `duracao` com precisão: `sync` calcula (`audioFrom`/`audioDelay` também são gerados, não os edite).
- **Personagens com voz própria (`NOME:`)**: um parágrafo que começa com `NOME:` (maiúsculas, ex.: `MENINO: Eu troco ele por comida!`) é fala desse personagem; sem prefixo = NARRADOR. Na cena, escreva `"personagem": "MENINO"` e em `narracao` **só a fala, sem o prefixo**. O elenco fica em `vozes.json` (voz do Edge TTS + `tom` + `velocidade`); `npm run etapa -- vozes` lista as vozes e o elenco. Um personagem novo no .txt precisa ser **cadastrado em `vozes.json`** antes (escolha voz/tom coerentes: criança = voz feminina + `+6st`, idoso = masculina + `-7st`, etc.); `validar` reprova nome desconhecido. Quem fala deve **aparecer na cena** (ator em destaque, câmera nele). Um parágrafo = um falante; para trocar de falante, comece outro parágrafo. `|` continua valendo dentro de uma fala.
- **ELENCO VISUAL (consistência entre cenas, partes e histórias) — leia ANTES de escrever as cenas.** Personagens recorrentes NÃO são redefinidos a cada cena: ficam cadastrados em `elenco/*.json` e a cena só os referencia. Escopos (o posterior sobrescreve): `elenco/global.json` (sempre) → série/tema (`elenco/<nome>.json`, declarado em `"elencos": ["nome"]` no roteiro de cenas e/ou em `@elenco: nome` numa linha logo abaixo do título do .txt) → história (`elenco/<slug>.json`, automático). Passos: (1) `ls elenco/` e leia os elencos do `@elenco:` do .txt (e os de histórias irmãs/partes anteriores da série); (2) para cada personagem recorrente, **reutilize o ator existente**; se for novo, **cadastre-o** (arquivo da série/tema, ou da história se for pontual) com `asset`, `props` de aparência fixa (cores, acessórios), `variantes` (fases/figurinos, ex. `filhote`/`soldado`), `voz` (se fala) e `descricao`; asset novo fora do catálogo → crie o asset primeiro; (3) na cena use `{ "ator": "WOJTEK", "variante": "filhote", "x": …, "scale": …, "props": { "pose": "pe" } }` (sem `type`); `props` da cena = só ESTADO (pose, lata…); a validação reprova props que contradizem o cadastro, ator/variante inexistente. Objetos únicos/cenário continuam com `type`. Em série (`parte-N`), todas as partes usam o mesmo `@elenco:`; **nunca** recrie o personagem da parte anterior. O pipeline grava o snapshot mesclado em `roteiro.elenco` (não edite).
- **6 a 12 cenas**, ~25–45 palavras de narração cada (≈10–18 s). Texto longo → condense nos momentos-chave; texto já em formato de narração → preserve as palavras, só divida em cenas.
- Narração em pt-BR, natural para ser falada (sem parênteses, siglas, números por extenso). Cada cena = uma imagem forte e um clima (`mood`) diferente da anterior (varie céu/paleta).
- `duracao` provisória = `palavras/2.4 + 2`; o passo de sincronia ajusta pelo áudio.
- `id` = `NN-palavra` (ex.: `03-ciclope`). O `titulo` da cena é só metadado (não aparece na tela; o vídeo não tem cartões de abertura/encerramento nem letreiros). 
- Personagens recorrentes mantêm as mesmas cores entre cenas.

### Schema (`src/types.ts`)
```jsonc
{ "titulo": "A Odisseia", "subtitulo": "…", "rodape": "Homero · séc. VIII a.C.",
    "cenas": [{
    "id": "01-troia", "titulo": "Canto I · A queda de Troia",
    "narracao": "…", "duracao": 14, "mood": "…",
    "ceu": ["#topo", "#meio", "#horizonte"],      // 3 faixas CHAPADAS #rrggbb (mudam em 40% e 74% do horizonte)
    "horizonte": 980,                              // y da linha do horizonte; = y do "mar" (ou do "chao" em cenas de terra)
    "mar": ["#claro", "#escuro"],                  // obrigatório se usar o asset "mar"
    "camera": { "zoomFrom": 1.0, "zoomTo": 1.1, "panX": -80, "panY": 0 },
    "layers": [ { "type": "lua", "x": 1500, "y": 210, "scale": 1, "flip": false, "opacity": 1,
                  "props": { "r": 60 },
                  "motion": { "from": {"x":1700}, "to": {"x":1250}, "bob": 6, "sway": 3, "arc": 260, "delay": 2, "ease": "out" } } ],
    "fx": [ { "kind": "embers", "count": 90, "color": "#ff9a3c", "intensity": 1, "seed": 3 } ]
  }]
}
```
`motion`: `from/to` interpolam x,y,scale,rotate,opacity ao longo da cena (`ease`: linear|inOut|out, `delay` em s); `bob` balanço vertical (px); `sway` balanço angular (°); `arc` altura de parábola entre from e to. Sem `audio` (preenchido pela etapa de voz).

### Catálogo de assets (origem = base/centro: pés, linha d'água, chão)
| type | props | tamanho aprox. (scale 1) |
|---|---|---|
| `sol` | r, cor | glow ~4×r |
| `lua` | r | |
| `nuvem` | cor, w | w px |
| `mar` | parte `"fundo"`/`"frente"`, ondas (1=calmo, 2.4=tempestade), h (altura do mar = 1920 − y; ex.: 940) | y = horizonte (860–1000 em 9:16) |
| `chao` | cor, cor2, h, detalhe (pedrinhas/manchas), seed | y = linha do chão, degradê para baixo |
| `montanha` | w, h, cor, neve, prof | base em y; esmaece na névoa na base |
| `ilha` | w, h, cor, cor2, arvores, prof | base em y (na água); com `prof` alto vira ilha distante |
| `rochedo` | w, h, cor | |
| `pedra` | r | projétil/rocha |
| `colinas` | w, h, cor, prof, camadas, seed | ondulações em camadas; y = onde terminam (base), centro em x=540 |
| `bosque` | n, w, h, cor, prof, tipo `"pinheiro"`/`"redondo"`, seed | árvores em fileira, base em y |
| `vila` | n, w, cor (parede), telhado, prof, noite, seed | casinhas distantes, base em y |
| `passaros` | n, y0 (altura), cor, velocidade | bando no céu; use x=0,y=0 |
| `bruma` | h, alpha, cor (default = horizonte) | névoa horizontal; x=0, y = centro da névoa |
| `reflexo` | cor, w, h | brilho do sol/lua na água; y = horizonte |
| `grama` | n, w, cor, prof, h | tufos logo após o `chao`; x=0 |
| `redemoinho` | r | achatado (perspectiva) |
| `clarao` | tempos:[s] | flash de relâmpago em tela cheia |
| `muralha` | chamas (bool) | 1000 larg × ~420 alt |
| `caverna` | w, h | |
| `palmeira` | h | |
| `palacio` | w, h, luz, aberto (sem parede: paisagem entre colunas) | pórtico de colunas |
| `heroi` | pose: `pe` `mastro` `mendigo` `arco` `olhando`; tunica (cor) | ~300 alt (em 9:16 usar scale 1.7–2.2) |
| `ciclope` | cego | ~560 alt |
| `sereia` | cor, ph | ~250 alt (sentada) |
| `cila` | — | ~450 alt |
| `navio` | vela, cor, remos, heroi (pose) | ~480 larg, linha d'água em y=0, proa à direita (`flip` inverte); em 9:16 scale 1.2–1.5 (principal), 0.5–0.7 (ao fundo) |
| `cavalo` | — | cavalo de Troia, ~420 alt |
| `penelope` | — | tear + mulher, ~430 alt |

`fx` (PixiJS): `stars` `embers` `rain` `spray` `notes` `dust` `fireflies`.
Pose NÃO muda no meio da cena: para mostrar transformação (mendigo → herói), use duas cenas.

### Regras de composição 9:16 (aprendidas em revisão de frames)
- Canvas **1080×1920**: `x` 0–1080, `y` 0–1920. Horizonte típico em y≈860–1000 (mar) ou 1100–1130 (terra); céu ocupa o terço superior, ação principal entre y≈450 e 1320.
- Ordem das layers = ordem de desenho: céu (sol/lua/nuvens/`passaros`) → montanhas/`colinas` distantes → `ilha` distante e `bruma` → `mar` fundo (+ `reflexo`) → ilhas/rochedos/navios → atores → `mar` frente. Em cena de terra: `colinas`/`vila`/`bosque`/`bruma` → `chao` (y = linha do chão, h=900) → `grama` → construções → atores.
- Tudo que fica **na água** (navio, ilha, rochedo) vai **depois** do `mar` fundo; o `mar` "frente" é só uma faixa no pé do quadro. Passe `h` ao `mar` (1920 − y).
- Sol nascendo/se pondo: layer `sol` **antes** do `mar`/`chao`, com `motion` em y — o mar o esconde.
- Profundidade: mais ao fundo = menor `scale` e `y` menor; primeiro plano = maior `scale` e `y` maior. Sobreposição parcial cria profundidade sem efeitos.
- Personagens e navios grandes (scale 1.4–2.2): a tela estreita pede 1 ou 2 protagonistas, não multidão. Mantenha x entre ~120 e ~960 para nada sair cortado (cuidado com braços/arco estendidos).
- Legenda ocupa y ≈ 1340–1540.
- Evite grandes áreas vazias no meio; o terço inferior (abaixo da legenda) pode ser mar/chão liso.
- Alinhe `horizonte` da cena com o y do `mar`/`chao` para as faixas do céu trocarem de cor na linha certa.
- 1–2 `fx` por cena (partículas são círculos chapados). `camera` com zoom lento (1.0→1.1) em quase toda cena.

### Checklist ao revisar stills
**Gancho (cena 1, 0–5 s):** frame 0 já é a imagem mais forte e ilustra a 1ª frase · assunto grande e central, com o maior contraste da cena · tudo em movimento desde o início (sem `delay` longo, sem tela parada) · câmera e `fx` ativos · mudança visível a cada ~1,5–2 s · não é paisagem calma nem ator pequeno · passa no teste dos 3 segundos sem som.
Cenário competindo com o ator (muito contraste/saturação atrás dele) · cena com cenário pobre (< 3 elementos além do básico) · Elementos cortados nas bordas · assunto na zona da legenda/UI (y>1320 ou y<130) · Elementos flutuando/desconectados do chão ou da água · sobreposição estranha entre personagens · assunto escondido atrás da legenda ou da moldura · cores sem contraste entre figura e fundo · cena parecida demais com a anterior · asset errado para a narração (ex.: pose que contradiz o texto).

## Novos assets
Quando o texto pedir algo que o catálogo não cobre, **crie**:
1. Novo componente em `src/svg/` (ou no arquivo temático existente): `export const Cervo: React.FC<P> = ({ t, ...props }) => <g>…</g>` com `type P = { t: number; ctx: any; [k: string]: any }`.
2. Origem na base/centro; **Flat 2.0**: 3–5 cores, formas geométricas simples com cantos arredondados, degradê suave do mesmo matiz (use `useUid` de `src/svg/estilo.ts` para ids de gradiente), duas faces (luz/sombra), SEM textura/imagem/blur pesado; atores entram em `ATORES` (sombra de contato); cenário usa `prof` + `tintar()` para ficar de baixo contraste; detalhes pequenos animados por `t` (balanço, respiração, chama). Pense no tamanho para 9:16 (assets de ~300–600 px de altura).
3. **Função pura de `t`**: nada de `Math.random()`, `useState`, `Date.now()` (o Remotion renderiza frames em paralelo e fora de ordem). Para aleatoriedade use `mulberry32(seed)` de `src/svg/util.ts`.
4. Registrar em `src/svg/registry.tsx` (chave em minúsculas, sem acento) e, se for um novo personagem/pose, exportar o mapa de poses para a validação.
5. Atualizar a tabela deste arquivo (catálogo) com o novo asset, rodar `npx tsc --noEmit`, e olhar um still antes de usar nas demais cenas.
Efeitos novos de partícula: novo `case` em `place()` de `src/pixi/PixiFx.tsx` (+ cor/contagem padrão e o tipo `FxKind` em `src/types.ts` + lista `FX` em `pipeline/validar.ts`).

## Comandos
| | |
|---|---|
| `npm run animar -- <txt>` | voz → sincronia → render (exige JSON de cenas válido) |
| `npm run etapa -- validar <txt>` | checa schema/assets/poses |
| `npm run etapa -- stills <txt> [id]` | um PNG por cena em `out/<slug>/stills/` |
| `npm run etapa -- quadros <txt> [id]` | folha de 3 quadros (início/meio/fim) por cena em `out/<slug>/quadros/` |
| `npm run etapa -- voz <txt> [--force]` | narração (TTS Edge; `VOZ=pt-BR-FranciscaNeural` p/ voz feminina) |
| `npm run etapa -- sync <txt>` | ajusta duração das cenas ao áudio |
| `npm run etapa -- render <txt>` | só o MP4 |
| `npm run etapa -- studio <txt>` | Remotion Studio com a história carregada |
