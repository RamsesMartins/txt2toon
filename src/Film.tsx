import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, staticFile } from "remotion";
import type { Roteiro } from "./types";
import { FPS, LEAD_S } from "./formato";
import { SceneView } from "./SceneView";

/** Vídeo curto: começa direto na 1ª cena (o gancho), cortes secos entre cenas (sem fade) e termina na última. */
export const totalFrames = (r: Roteiro) => r.cenas.reduce((a, c) => a + Math.round(c.duracao * FPS), 0);

export const Film: React.FC<{ roteiro: Roteiro }> = ({ roteiro: R }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Series>
      {R.cenas.map((c) => {
        const frames = Math.round(c.duracao * FPS);
        return (
          <Series.Sequence key={c.id} durationInFrames={frames}>
            <SceneView scene={c} frames={frames} elenco={R.elenco} estilo={R.estilo} />
            {c.audio && (
              <Sequence from={c.audioDelay ?? Math.round(LEAD_S * FPS)}>
                <Audio src={staticFile(`audio/${c.audio}`)} trimBefore={c.audioFrom ?? 0} />
              </Sequence>
            )}
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
