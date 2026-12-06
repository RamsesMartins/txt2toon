# txt2toon

Transforma um `.txt` em animação 2D vertical (9:16, 1080×1920, 30 fps) com narração.
**Claude Code atua como roteirista e diretor** (sem API key): escreve o roteiro de cenas, o pipeline gera voz, sincroniza e renderiza o MP4.

Stack: Remotion · SVG procedural (Flat 2.0) · PixiJS · Edge TTS.

```bash
npm install
# no Claude Code, dentro desta pasta:
/animar historias/minha-historia.txt
# ou, com o roteiro de cenas já escrito:
npm run animar -- historias/minha-historia.txt
```

Histórias (`historias/`), roteiros (`src/data/`), áudios (`public/`), vídeos (`out/`) e elencos próprios (`elenco/`) são conteúdo seu e ficam fora do git.
Veja [ESTUDIO.md](ESTUDIO.md) e `.claude/skills/animar/SKILL.md` para o fluxo completo.
