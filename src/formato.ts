/** Formato FIXO do estúdio: vertical 9:16 (Reels/Shorts/TikTok). Não é configurável por história. */
export const LARGURA = 1080;
export const ALTURA = 1920;
export const FPS = 30;

/** Ritmo de vídeo curto: cortes secos (sem fade) e respiro mínimo em volta da fala de cada cena. */
export const LEAD_S = 0.1; // segundos de imagem antes da voz começar
export const TAIL_S = 0.25; // segundos de imagem depois da voz terminar
/** Velocidade da narração (1.5 = 150%). Sempre 1.5×; pode ser sobrescrita só para teste com VELOCIDADE=1.2. */
export const VELOCIDADE_VOZ = 1.5;
