export type FxKind = "stars" | "embers" | "rain" | "spray" | "notes" | "dust" | "fireflies";

/** Personagem cadastrado no elenco visual (elenco/*.json): mesma aparência em todas as cenas, partes e histórias. */
export type Ator = {
  asset: string;                                   // asset do catálogo (urso, heroi, soldado…)
  props?: Record<string, unknown>;                 // APARÊNCIA FIXA (cores, acessórios): as cenas não podem contradizer
  variantes?: Record<string, Record<string, unknown>>; // fases/figurinos (ex.: "filhote"); a cena escolhe com `variante`
  escala?: number;                                 // escala base (multiplica a `scale` da cena)
  voz?: string;                                    // personagem de vozes.json que fala por ele (opcional)
  descricao?: string;
};
export type Elenco = Record<string, Ator>;

/** Uma camada SVG: `type` aponta para o registro em src/svg/registry.tsx; ou `ator` aponta para um personagem do elenco. */
export type Layer = {
  type?: string;
  ator?: string;         // personagem do elenco visual (substitui `type`)
  variante?: string;     // variante do personagem (ex.: "filhote")
  x?: number;            // 0..1920
  y?: number;            // 0..1080
  scale?: number;
  rotate?: number;
  opacity?: number;
  flip?: boolean;        // espelha horizontalmente
  sombra?: number;       // largura (px, scale 1) da sombra de contato de atores; 0 desliga
  props?: Record<string, unknown>;
  /** movimento procedural ao longo da cena */
  motion?: {
    from?: { x?: number; y?: number; scale?: number; rotate?: number; opacity?: number };
    to?: { x?: number; y?: number; scale?: number; rotate?: number; opacity?: number };
    bob?: number;        // amplitude (px) de balanço vertical
    sway?: number;       // amplitude (graus) de balanço
    arc?: number;        // altura (px) de um arco parabólico entre from e to
    delay?: number;      // segundos antes de começar
    ease?: "linear" | "inOut" | "out" | "in" | "back" | "bounce";
    /** keyframes ao longo da cena (`at` = 0..1 da duração); interpola linear/ease entre pares consecutivos. Substitui from/to. */
    keys?: { at: number; x?: number; y?: number; scale?: number; rotate?: number; opacity?: number; ease?: "linear" | "inOut" | "out" | "in" | "back" | "bounce" }[];
  };
  /**
   * Animação procedural contínua (somada ao `motion`): respirar | andar | correr | gesticular | flutuar | pulsar | balancar | tremer | girar | deriva | saltitar.
   * Atores sem `anim` respiram automaticamente. Objeto: { "tipo": "andar", "vel": 1.3, "f": 1.5 } (velocidade e intensidade).
   */
  anim?: string | { tipo: string; vel?: number; f?: number; delay?: number; ate?: number; depois?: string };
  /** nome da camada (para ser seguida por outra via `segue`) */
  id?: string;
  /** gruda esta camada em outra (`id`) com deslocamento (px, na escala do pai) entre `de` e `ate` (0..1 da cena): objeto na mão, carregado, entregue */
  segue?: { id: string; dx?: number; dy?: number; de?: number; ate?: number; rotate?: number };
  /** rastro de poeira atrás de uma camada em movimento (passos, rodas) */
  rastro?: { cor?: string; n?: number; tam?: number };
};

export type Fx = { kind: FxKind; count?: number; color?: string; seed?: number; intensity?: number };

/** Palavra da narração com seu tempo no áudio (segundos desde o início do mp3). Gerada por pipeline/voz. */
export type Palavra = { w: string; t: number; d: number };

export type Scene = {
  id: string;
  titulo: string;
  /** texto da narração (pt-BR) */
  narracao: string;
  /** duração em segundos; o pipeline 03-sync sobrescreve com a duração real do áudio */
  duracao: number;
  /** caminho relativo a public/audio (ex.: "odisseia/01-troia.mp3"), gerado por pipeline/voz */
  audio?: string;
  /** tempo de cada palavra (para legendas sincronizadas) e hash da narração/voz que gerou o áudio */
  palavras?: Palavra[];
  audioHash?: string;
  /**
   * Voz compartilhada: cenas consecutivas com o mesmo `voz` usam UM único mp3 (`<voz>.mp3`, sem cortes na fala).
   * Cada cena traz só o seu trecho em `narracao`; a voz lê o trecho de todas juntas. (No .txt: `|` separa os trechos.)
   */
  voz?: string;
  /** quem fala (chave de vozes.json); sem isso, o NARRADOR. No .txt: parágrafo começando com `NOME:` */
  personagem?: string;
  /** (gerado por sync) frame do mp3 em que o áudio desta cena começa, e atraso (frames) antes dele começar na cena */
  audioFrom?: number;
  audioDelay?: number;
  /** direção de arte */
  mood: string;
  ceu: [string, string, string]; // topo, meio, horizonte (3 faixas chapadas)
  /** y da linha do horizonte (default 980); alinhe com o y do "mar"/"chao" */
  horizonte?: number;
  mar?: [string, string];
  camera?: { zoomFrom?: number; zoomTo?: number; panX?: number; panY?: number; /** px de deslocamento lateral extra entre planos (parallax) */ paralaxe?: number;
    /** keyframes de câmera (`at` 0..1): zoom e pan absolutos; substitui zoomFrom/zoomTo/panX/panY */
    keys?: { at: number; zoom?: number; panX?: number; panY?: number; ease?: "linear" | "inOut" | "out" | "in" | "back" | "bounce" }[];
    /** tremores de câmera (impacto): `at` 0..1, `dur` em s, `amp` em px */
    tremor?: { at: number; dur?: number; amp?: number }[] };
  layers: Layer[];
  fx?: Fx[];
  /** só no estilo 2.5d: descrição 3D da cena (câmera, luz, chão e objetos) */
  cena3d?: any;
};

export type Roteiro = {
  titulo: string;
  subtitulo?: string;
  rodape?: string;
  /** estilo visual: "cartoon" (PADRÃO: contornos grossos + cores vivas), "flat" (Flat 2.0 sem contorno), "lowpoly" (facetas) ou "2.5d" (cena 3D) */
  estilo?: "flat" | "cartoon" | "lowpoly" | "2.5d";
  cenas: Scene[];
  /** elencos usados (arquivos elenco/<nome>.json), além de `global` e do elenco com o slug da história */
  elencos?: string[];
  /** (gerado pelo pipeline) elenco visual mesclado — usado pelo render para resolver `ator` */
  elenco?: Elenco;
};
