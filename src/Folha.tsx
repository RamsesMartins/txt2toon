import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/** Folha de contato (revisão do diretor): 3 quadros lado a lado (início, meio, fim da cena). Não faz parte do vídeo. */
export const Folha: React.FC<{ imgs: string[] }> = ({ imgs }) => (
  <AbsoluteFill style={{ background: "#111", flexDirection: "row", gap: 6 }}>
    {imgs.map((s) => <Img key={s} src={staticFile(s)} style={{ width: 540, height: 960, objectFit: "cover" }} />)}
  </AbsoluteFill>
);
