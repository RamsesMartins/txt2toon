# txt2toon

**Transforme um texto em uma animação 2D vertical narrada, pronta para Reels, Shorts e TikTok.**

O txt2toon é um estúdio de animação orientado por texto. Você escreve uma história em um arquivo `.txt`; o [Claude Code](https://claude.com/claude-code) atua como **roteirista e diretor de arte**, escreve o roteiro de cenas, e um pipeline determinístico gera a narração, sincroniza as legendas e renderiza o MP4. **Não usa API key de IA, nem modelos de imagem ou de vídeo**: todos os personagens e cenários são desenhados em código (SVG procedural).

| | |
|---|---|
| **Formato** | Sempre 9:16 vertical, 1080×1920, 30 fps |
| **Estilo** | Flat 2.0: degradês suaves, duas faces de luz/sombra, sombras de contato, cenário rico e de baixo contraste para destacar os personagens |
| **Ritmo** | Voz a 1,5×, cortes secos, legendas sincronizadas palavra a palavra, sem intro nem encerramento |
| **Voz** | Microsoft Edge TTS (gratuito, pt-BR), com uma voz por personagem |
| **Saída** | `out/<historia>.mp4` |

## Sumário

- [Como funciona](#como-funciona)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Início rápido](#início-rápido)
- [Escrevendo uma história](#escrevendo-uma-história)
- [Interface web (local)](#interface-web-local)
- [Comandos](#comandos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Personagens recorrentes (elenco)](#personagens-recorrentes-elenco)
- [Criando novos assets](#criando-novos-assets)
- [Stack](#stack)
- [O que fica fora do git](#o-que-fica-fora-do-git)
- [Licença](#licença)

## Como funciona

```
 história.txt ──► ① Roteiro de cenas ──► ② Validação ──► ③ Revisão visual
                  (Claude Code, JSON)     (estilo, zonas   (stills e quadros,
                                           seguras,          ajustes)
                                           movimento)
                                                │
                  out/história.mp4 ◄── ⑥ Render ◄── ⑤ Sincronia ◄── ④ Voz (Edge TTS)
                                       (Remotion)    (duração das      (um áudio por cena,
                                                      cenas + legendas)  com tempo de cada palavra)
```

1. **Roteiro (Claude Code).** A skill `/animar` lê o `.txt`, planeja as cenas e escreve `src/data/<historia>.json`: céu, horizonte, câmera, camadas de assets com movimento, efeitos de partículas e a narração de cada cena.
2. **Validação.** `validar` reprova o que quebra o estilo ou o enquadramento: assets e poses inexistentes, elementos fora das zonas seguras de redes sociais, movimentos exagerados, personagens que contradizem o elenco.
3. **Revisão visual.** O estúdio gera um PNG por cena (*stills*) e folhas de contato com 3 quadros por cena. O diretor olha cada imagem, critica a composição e ajusta o JSON, em poucas rodadas.
4. **Voz.** Cada cena vira um MP3 com Edge TTS, e o tempo de cada palavra é gravado para a legenda. A voz só é regerada nas cenas cuja narração mudou (comparação por hash).
5. **Sincronia.** A duração de cada cena é ajustada ao áudio real.
6. **Render.** O Remotion renderiza os frames em paralelo e monta o MP4. Tudo é função pura do frame (sem `Math.random()` nem estado acumulado), então o resultado é reproduzível.

## Requisitos

- **Node.js 20+** e npm
- **Conexão com a internet** na etapa de voz (o Edge TTS é um serviço online gratuito)
- **[Claude Code](https://claude.com/claude-code)** para a etapa de direção (`/animar`). Se você já tem o roteiro de cenas em JSON, o pipeline roda sem ele.

## Instalação

```bash
git clone https://github.com/RamsesMartins/txt2toon.git
cd txt2toon
npm install
```

## Início rápido

O repositório já inclui uma história de exemplo, **O Cavalo de Troia**.

```bash
# gera voz, sincroniza e renderiza o vídeo de exemplo
npm run animar -- historias/cavalo-de-troia.txt
# → out/cavalo-de-troia.mp4

# abre o Remotion Studio para ver e ajustar a história
npm run etapa -- studio historias/cavalo-de-troia.txt
```

Para criar a sua própria, escreva `historias/minha-historia.txt` e, no Claude Code, dentro desta pasta:

```
/animar historias/minha-historia.txt
```

O Claude Code escreve o roteiro de cenas, valida, revisa os frames e entrega `out/minha-historia.mp4`.

## Escrevendo uma história

A história é um `.txt` simples:

```text
O CAVALO DE TROIA

Durante dez anos, os gregos cercaram Troia. As muralhas eram altas demais.

Então Odisseu teve uma ideia: construir um cavalo gigante de madeira. | Seria uma oferenda aos deuses.
```

| Sintaxe | Efeito |
|---|---|
| 1ª linha | Título da história |
| Parágrafo (separado por linha em branco) | Uma cena, com seu áudio |
| `\|` no meio do parágrafo | Troca de imagem **sem cortar a fala** (várias cenas, um único áudio) |
| `NOME: fala` | Fala de um personagem, com a voz cadastrada em `vozes.json` (sem prefixo, quem fala é o NARRADOR) |
| `@elenco: serie` (logo abaixo do título) | Reaproveita os personagens de uma série em várias partes |

Veja [`historias/cavalo-de-troia.txt`](historias/cavalo-de-troia.txt) e o roteiro correspondente em [`src/data/cavalo-de-troia.json`](src/data/cavalo-de-troia.json).

## Interface web (local)

Uma interface para gerenciar o estúdio sem sair do navegador:

```bash
npm run ui        # http://localhost:4321  (PORT=5000 npm run ui para trocar a porta)
```

| Recurso | Descrição |
|---|---|
| **Biblioteca** | Galeria de pôsteres 9:16 com busca, filtros (com vídeo, sem vídeo, sem roteiro) e ordenação; seus filtros ficam salvos |
| **Etapas** | Painel com o status de cada etapa (roteiro, stills, voz e sincronia, vídeo) e um botão para cada uma, mais o **Gerar vídeo** que roda tudo |
| **Log ao vivo** | Acompanha a execução do pipeline e mantém o log depois que a etapa termina |
| **Player** | Assiste ao MP4 (com avanço e retorno), baixa o arquivo e lista as versões `-v2`, `-v3`… |
| **Storyboard** | Grade com as cenas; clique para ver o still, os 3 quadros, a narração e navegar com as setas ← → (Esc fecha). Dá para refazer o still de uma cena |
| **Texto** | Edita o `.txt` com contador de palavras, salva com ⌘/Ctrl+S, avisa sobre alterações não salvas e indica quando o roteiro de cenas ficou desatualizado |
| **Apagar gerados** | Remove o(s) vídeo(s) e/ou as cenas geradas (stills, quadros e áudio), mostrando antes quantos arquivos e MB serão liberados. O roteiro (`.txt` e `.json`) é sempre mantido |
| **Nova história** | Cria o `.txt` e mostra o comando `/animar` para copiar |

A **direção** continua com o Claude Code: a interface não chama nenhuma IA, ela mostra o comando `/animar historias/<nome>.txt` para você colar no Claude Code. O servidor escuta só em `127.0.0.1`, recusa outros hosts e só aceita escrita vinda da própria página.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run animar -- <txt>` | Pipeline completo: voz → sincronia → render |
| `npm run etapa -- validar <txt>` | Valida o roteiro de cenas |
| `npm run etapa -- stills <txt> [id-da-cena]` | Um PNG por cena em `out/<nome>/stills/` |
| `npm run etapa -- quadros <txt> [id-da-cena]` | Folha de 3 quadros (início, meio, fim) por cena |
| `npm run etapa -- voz <txt> [--force]` | Gera a narração (`VOZ=pt-BR-FranciscaNeural` troca a voz do narrador) |
| `npm run etapa -- sync <txt>` | Ajusta a duração das cenas ao áudio |
| `npm run etapa -- render <txt>` | Renderiza só o MP4 |
| `npm run etapa -- studio <txt>` | Abre o Remotion Studio com a história |
| `npm run etapa -- vozes` | Lista as vozes pt-BR do Edge TTS e o elenco de vozes |
| `npm run ui` | Abre a interface web local em http://localhost:4321 |
| `npm run typecheck` | Checagem de tipos (TypeScript) |

## Estrutura do projeto

```
txt2toon/
├── historias/          # seus .txt (conteúdo, fora do git, exceto o exemplo)
├── src/
│   ├── data/           # roteiros de cenas em JSON (um por história)
│   ├── svg/            # assets: personagens, cenários, céu, efeitos (registry.tsx = catálogo)
│   ├── pixi/           # partículas WebGL (PixiJS)
│   ├── three/          # cenas 2.5D opcionais (Three.js)
│   ├── Film.tsx        # montagem das cenas + áudio
│   ├── SceneView.tsx   # composição de uma cena (camadas, câmera, estilos)
│   └── formato.ts      # formato fixo 9:16 / 30 fps / velocidade da voz
├── pipeline/           # CLI, validação, voz, sincronia, render
├── ui/                 # interface web local (server.ts + public/index.html)
├── elenco/             # personagens recorrentes (aparência e voz)
├── vozes.json          # vozes por personagem
├── public/audio/       # narrações geradas
├── out/                # stills, quadros e vídeos finais
└── .claude/skills/     # skills do Claude Code: /animar, /critico, /roteiro-curiosidades
```

### Skills do Claude Code

| Skill | Função |
|---|---|
| `/animar <txt>` | O diretor: escreve o roteiro de cenas, valida, revisa os frames e renderiza |
| `/critico` | Revisa o vídeo e devolve uma lista de ajustes priorizados (P0, P1, P2) |
| `/roteiro-curiosidades` | Gera textos curtos no formato de parágrafos, prontos para animar |

O manual completo do diretor (regras de composição, catálogo de assets, schema do JSON) está em [`.claude/skills/animar/SKILL.md`](.claude/skills/animar/SKILL.md).

## Personagens recorrentes (elenco)

Para manter os mesmos personagens entre cenas, partes e histórias, eles ficam cadastrados em `elenco/*.json` e a cena só os referencia (`{ "ator": "ODISSEU", "x": 800 }`). Os escopos são mesclados nesta ordem, e o posterior sobrescreve o anterior:

1. `elenco/global.json`: sempre carregado
2. `elenco/<serie>.json`: declarado com `@elenco: serie` no `.txt`
3. `elenco/<historia>.json`: automático, pelo nome da história

Cada ator define o `asset`, as `props` de aparência fixa, `variantes` (fases ou figurinos), a `voz` e uma `descricao`. A validação reprova cenas que contradizem o cadastro.

As vozes ficam em `vozes.json` (voz do Edge TTS, `tom` e `velocidade` por personagem).

## Criando novos assets

O catálogo (`src/svg/registry.tsx`) tem céu, mar, terreno, construções, personagens, criaturas e efeitos. Para um asset novo, crie um componente SVG em `src/svg/`, registre-o em `registry.tsx` e confira um still antes de usá-lo. Regras principais:

- Estilo Flat 2.0: formas geométricas simples, 3 a 5 cores, degradê suave do mesmo matiz, sem texturas nem blur pesado.
- **Função pura de `t`**: sem `Math.random()`, `useState`, `Date.now()` ou `setInterval`. Para aleatoriedade, use `mulberry32(seed)` (`src/svg/util.ts`).
- Cenário usa `prof` (profundidade) para ficar de baixo contraste; os atores têm a maior saturação da cena.

Detalhes em [`ESTUDIO.md`](ESTUDIO.md) e no `SKILL.md` do `/animar`.

## Stack

[Remotion](https://www.remotion.dev/) (timeline e render) · React 19 · SVG procedural · [PixiJS](https://pixijs.com/) (partículas) · [Three.js](https://threejs.org/) / react-three-fiber (2.5D opcional) · [msedge-tts](https://github.com/Migushthe2nd/MsEdgeTTS) (voz) · TypeScript · tsx

## O que fica fora do git

O que **você cria** com o estúdio não é versionado (`.gitignore`): histórias (`historias/`), roteiros (`src/data/`), áudios (`public/`), vídeos (`out/`) e elencos próprios (`elenco/`). Ficam versionados o código, a skill do diretor, o `elenco/global.json` e a história de exemplo.

## Licença

[MIT](LICENSE) © 2026 RamsesMartins
