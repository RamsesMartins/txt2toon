import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
import { ALTURA, FPS, LARGURA } from "./formato";
import { Folha } from "./Folha";
import type { Roteiro } from "./types";
// "ativa.json" é uma cópia da história em uso no Studio (gerada por `npm run etapa -- studio <txt>`).
// No render, o roteiro vem por inputProps e este arquivo é ignorado.
import ativa from "./data/ativa.json";

const padrao = ativa as unknown as Roteiro;

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="Historia"
    component={Film}
    defaultProps={{ roteiro: padrao }}
    durationInFrames={Math.max(1, totalFrames(padrao))}
    fps={FPS}
    width={LARGURA}
    height={ALTURA}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props.roteiro) })}
  />
  <Composition id="Folha" component={Folha} defaultProps={{ imgs: [] as string[] }} durationInFrames={1} fps={FPS} width={1632} height={960} />
  </>
);
