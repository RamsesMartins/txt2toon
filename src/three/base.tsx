import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32 } from "../svg/util";

/** Rampa de 4 tons: dá o sombreado em "degraus" (toon) que mantém o visual de diorama estilizado. */
let _rampa: THREE.DataTexture | null = null;
export const rampa = () => {
  if (!_rampa) {
    _rampa = new THREE.DataTexture(new Uint8Array([70, 130, 200, 255]), 4, 1, THREE.RedFormat);
    _rampa.minFilter = THREE.NearestFilter;
    _rampa.magFilter = THREE.NearestFilter;
    _rampa.needsUpdate = true;
  }
  return _rampa;
};

/** Material toon padrão do estúdio 2.5D. */
export const Toon: React.FC<{ cor: string; flat?: boolean; emissivo?: string; opacidade?: number }> = ({ cor, flat, emissivo, opacidade }) => (
  <meshToonMaterial color={cor} gradientMap={rampa()} emissive={emissivo ?? "#000000"} transparent={opacidade !== undefined && opacidade < 1} opacity={opacidade ?? 1} />
);

/** Grupo que pode ficar translúcido como um todo (desaparecer na névoa). */
export const Grupo: React.FC<{ op?: number; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number | [number, number, number]; children?: React.ReactNode }> = ({ op = 1, children, ...rest }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!m) return;
      for (const x of Array.isArray(m) ? m : [m]) { x.transparent = op < 1; x.opacity = op; x.depthWrite = op >= 0.99; x.needsUpdate = true; }
    });
  });
  return <group ref={ref} visible={op > 0.01} {...rest}>{children}</group>;
};

export const useRnd = (seed: number) => useMemo(() => mulberry32(seed), [seed]);

export const lerp3 = (a: number[], b: number[], p: number): [number, number, number] => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
