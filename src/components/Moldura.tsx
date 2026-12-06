import React from "react";

/** Faixas de meandro grego (flat, 2 cores) no topo e na base do quadro 9:16. */
export const Moldura: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="meandro" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M3 37 H37 V3 H10 V30 H30 V10 H17 V23" fill="none" stroke="#e0b85a" strokeWidth="3.5" strokeLinecap="square" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="1080" height="48" fill="#1a0f0c" />
    <rect x="0" y="4" width="1080" height="40" fill="url(#meandro)" />
    <rect x="0" y="48" width="1080" height="4" fill="#c9573a" />
    <rect x="0" y="1872" width="1080" height="48" fill="#1a0f0c" />
    <rect x="0" y="1876" width="1080" height="40" fill="url(#meandro)" />
    <rect x="0" y="1868" width="1080" height="4" fill="#c9573a" />
  </svg>
);
