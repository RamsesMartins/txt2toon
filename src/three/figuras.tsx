import React, { useMemo } from "react";
import * as THREE from "three";
import { Toon, Grupo, lerp3 } from "./base";
import { mulberry32 } from "../svg/util";

type V3 = [number, number, number];
const PELE = "#e0a46c";

/** Personagens recorrentes (aparência fixa entre as partes da série). */
export const PERSONAGENS: Record<string, { tunica: string; capa: string; faixa: string; acess: "louro" | "capacete" | "coroa"; cabelo: string; barba: boolean }> = {
  ALEXANDRE: { tunica: "#7b3fa8", capa: "#c9a43a", faixa: "#f1d77a", acess: "louro", cabelo: "#d9a441", barba: false },
  PTOLOMEU: { tunica: "#b23a24", capa: "#5e1a14", faixa: "#c9a43a", acess: "capacete", cabelo: "#3a2418", barba: true },
  IMPERADOR: { tunica: "#f3ecda", capa: "#6d2a8a", faixa: "#6d2a8a", acess: "louro", cabelo: "#4a3626", barba: false },
};

/** Figura 2.5D: corpo atarracado de bonecão (cabeça grande), feito de primitivas. Origem nos pés, ~1,8 de altura. */
export const Figura: React.FC<{ t: number; ator: string; pose?: "pe" | "apontando" | "andando" | "braços"; op?: number }> = ({ t, ator, pose = "pe", op = 1 }) => {
  const P = PERSONAGENS[ator] ?? PERSONAGENS.ALEXANDRE;
  const resp = Math.sin(t * 2.2) * 0.012;
  const andar = pose === "andando" ? Math.sin(t * 5) * 0.5 : 0;
  const bE = pose === "apontando" ? -0.25 : pose === "braços" ? -1.2 : -0.18 + Math.sin(t * 1.7) * 0.04;
  const bD = pose === "apontando" ? 2.35 + Math.sin(t * 3) * 0.05 : pose === "braços" ? 1.2 : 0.18 - Math.sin(t * 1.7) * 0.04;
  return (
    <Grupo op={op}>
      <group scale={[1, 1 + resp, 1]}>
        {/* pernas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.13, 0.62, 0]} rotation={[andar * s, 0, 0]}>
            <mesh position={[0, -0.28, 0]} castShadow><capsuleGeometry args={[0.095, 0.4, 4, 10]} /><Toon cor={PELE} /></mesh>
            <mesh position={[0, -0.55, 0.05]} castShadow><boxGeometry args={[0.2, 0.09, 0.3]} /><Toon cor="#5a3a22" /></mesh>
          </group>
        ))}
        {/* túnica (tronco em forma de sino) */}
        <mesh position={[0, 0.98, 0]} castShadow><cylinderGeometry args={[0.24, 0.36, 0.78, 14]} /><Toon cor={P.tunica} /></mesh>
        <mesh position={[0, 0.94, 0]}><torusGeometry args={[0.3, 0.035, 8, 20]} /><Toon cor={P.faixa} /></mesh>
        <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.035, 8, 20]} /><Toon cor={P.faixa} /></mesh>
        {/* manto */}
        <mesh position={[0, 1.0, -0.27]} rotation={[0.08 + Math.sin(t * 1.4) * 0.05, 0, 0]} castShadow><boxGeometry args={[0.62, 0.95, 0.05]} /><Toon cor={P.capa} /></mesh>
        {/* braços */}
        {[{ s: -1, a: bE }, { s: 1, a: bD }].map(({ s, a }) => (
          <group key={s} position={[s * 0.3, 1.3, 0]} rotation={[0, 0, a]}>
            <mesh position={[0, -0.27, 0]} castShadow><capsuleGeometry args={[0.075, 0.38, 4, 10]} /><Toon cor={PELE} /></mesh>
            <mesh position={[0, -0.57, 0]}><sphereGeometry args={[0.085, 12, 10]} /><Toon cor={PELE} /></mesh>
          </group>
        ))}
        {/* cabeça grande */}
        <group position={[0, 1.62, 0]}>
          <mesh castShadow><sphereGeometry args={[0.24, 20, 16]} /><Toon cor={PELE} /></mesh>
          <mesh position={[0, 0.04, -0.03]} scale={[1.02, 0.78, 1.02]}><sphereGeometry args={[0.245, 18, 12]} /><Toon cor={P.cabelo} /></mesh>
          {P.barba && <mesh position={[0, -0.1, 0.07]} scale={[0.95, 0.75, 0.8]}><sphereGeometry args={[0.2, 16, 12]} /><Toon cor={P.cabelo} /></mesh>}
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.085, 0.02, 0.215]}><sphereGeometry args={[0.03, 10, 8]} /><meshBasicMaterial color="#1a1010" /></mesh>)}
          <mesh position={[0, -0.03, 0.235]}><sphereGeometry args={[0.04, 10, 8]} /><Toon cor="#d4925a" /></mesh>
          {P.acess === "louro" && <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2.1, 0, 0]}><torusGeometry args={[0.2, 0.025, 8, 24]} /><Toon cor="#e6c24a" /></mesh>}
          {P.acess === "capacete" && (
            <group position={[0, 0.07, 0]}>
              <mesh><sphereGeometry args={[0.27, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon cor="#b9824a" /></mesh>
              <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.06, 0.2, 0.34]} /><Toon cor="#c43a28" /></mesh>
            </group>
          )}
        </group>
      </group>
    </Grupo>
  );
};

/** Caixão de ouro, deitado, com máscara na cabeceira; opcionalmente sobre carroça (rodas giram) ou plinto de pedra. */
export const Sarcofago: React.FC<{ t: number; carroca?: boolean; plinto?: boolean; op?: number; rodar?: number }> = ({ t, carroca, plinto = true, op = 1, rodar = 0 }) => {
  const y0 = carroca ? 0.62 : plinto ? 0.55 : 0.2;
  return (
    <Grupo op={op}>
      {!carroca && plinto && (
        <group>
          <mesh position={[0, 0.2, 0]} receiveShadow castShadow><boxGeometry args={[3, 0.4, 1.4]} /><Toon cor="#cbbfa8" /></mesh>
          <mesh position={[0, 0.45, 0]} receiveShadow castShadow><boxGeometry args={[2.7, 0.18, 1.15]} /><Toon cor="#ddd2bb" /></mesh>
        </group>
      )}
      {carroca && (
        <group>
          <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[2.9, 0.14, 1.2]} /><Toon cor="#7a4a2a" /></mesh>
          {[[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([sx, sz], i) => (
            <group key={i} position={[sx * 1.0, 0.33, sz * 0.66]} rotation={[0, 0, -rodar * 1]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.33, 0.33, 0.1, 16]} /><Toon cor="#5e3a21" /></mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.14, 10]} /><Toon cor="#3d2616" /></mesh>
              {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, 0, (k * Math.PI) / 3]}><boxGeometry args={[0.6, 0.05, 0.12]} /><Toon cor="#3d2616" /></mesh>)}
            </group>
          ))}
        </group>
      )}
      <group position={[0, y0 + 0.4, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.85]} castShadow><capsuleGeometry args={[0.4, 1.75, 6, 18]} /><Toon cor="#e2b13a" emissivo="#2a1c00" /></mesh>
        {[-0.8, -0.3, 0.2, 0.7].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.86]}><torusGeometry args={[0.405, 0.04, 8, 24]} /><Toon cor="#2a4fa8" /></mesh>
        ))}
        <mesh position={[1.08, 0.1, 0]} castShadow><sphereGeometry args={[0.38, 20, 16]} /><Toon cor="#e9c04a" emissivo="#2a1c00" /></mesh>
        <mesh position={[1.08, 0.36, 0]} scale={[0.85, 0.3, 0.7]}><sphereGeometry args={[0.36, 20, 12]} /><Toon cor="#f6d878" emissivo="#2a1c00" /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[1.12, 0.5, s * 0.12]} scale={[1, 0.4, 1.4]}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#1a1005" /></mesh>)}
        <mesh position={[1.22, 0.5, 0]}><boxGeometry args={[0.14, 0.03, 0.06]} /><meshBasicMaterial color="#7a3a10" /></mesh>
        <mesh position={[0.82, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.38, 0.07, 10, 24]} /><Toon cor="#2a4fa8" /></mesh>
      </group>
    </Grupo>
  );
};

const FRONTAO = (() => { const s = new THREE.Shape(); s.moveTo(-3.4, 0); s.lineTo(3.4, 0); s.lineTo(0, 1.5); s.closePath(); return s; })();
const FRONTAO_INT = (() => { const s = new THREE.Shape(); s.moveTo(-2.6, 0.12); s.lineTo(2.6, 0.12); s.lineTo(0, 1.15); s.closePath(); return s; })();
/** Mausoléu/templo grego estilizado, frente voltada para +z. ~6 m de largura. */
export const Templo: React.FC<{ luz?: boolean; op?: number }> = ({ luz = true, op = 1 }) => (
  <Grupo op={op}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.18 + i * 0.36, 0]} castShadow receiveShadow><boxGeometry args={[7.4 - i * 0.6, 0.36, 4.4 - i * 0.4]} /><Toon cor={i % 2 ? "#e4d9c2" : "#d4c8ae"} /></mesh>)}
    <mesh position={[0, 2.4, -0.4]} castShadow><boxGeometry args={[5.6, 2.6, 2.6]} /><Toon cor="#3a2a22" emissivo={luz ? "#3a2005" : "#000000"} /></mesh>
    {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x) => (
      <group key={x} position={[x, 0, 1.5]}>
        <mesh position={[0, 2.3, 0]} castShadow><cylinderGeometry args={[0.28, 0.32, 2.5, 14]} /><Toon cor="#ece3cf" /></mesh>
        <mesh position={[0, 3.62, 0]}><boxGeometry args={[0.8, 0.18, 0.8]} /><Toon cor="#d9cdb2" /></mesh>
        <mesh position={[0, 1.08, 0]}><boxGeometry args={[0.8, 0.14, 0.8]} /><Toon cor="#d9cdb2" /></mesh>
      </group>
    ))}
    <mesh position={[0, 3.85, 0.4]} castShadow><boxGeometry args={[6.6, 0.35, 3.4]} /><Toon cor="#d9cdb2" /></mesh>
    <mesh position={[0, 4.02, -1.3]} castShadow><extrudeGeometry args={[FRONTAO, { depth: 3.4, bevelEnabled: false }]} /><Toon cor="#c9573a" /></mesh>
    <mesh position={[0, 4.02, 2.1]}><extrudeGeometry args={[FRONTAO_INT, { depth: 0.12, bevelEnabled: false }]} /><Toon cor="#e07a52" /></mesh>
  </Grupo>
);

export const Palmeira: React.FC<{ t: number; h?: number; fase?: number }> = ({ t, h = 4, fase = 0 }) => {
  const seg = 6;
  return (
    <group>
      {Array.from({ length: seg }, (_, i) => {
        const k = i / seg;
        return (
          <mesh key={i} position={[k * k * 0.9, (i + 0.5) * (h / seg), 0]} rotation={[0, 0, -k * 0.3]} castShadow>
            <cylinderGeometry args={[0.2 - k * 0.08, 0.23 - k * 0.08, h / seg + 0.05, 8]} /><Toon cor={i % 2 ? "#7a5232" : "#8a6038"} />
          </mesh>
        );
      })}
      <group position={[0.95, h, 0]}>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
            <group rotation={[0, 0, -0.35 + Math.sin(t * 1.3 + i + fase) * 0.05]}>
              <mesh position={[0.8, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.25]} castShadow><coneGeometry args={[0.28, 1.8, 4]} /><Toon cor={i % 2 ? "#3f8a3e" : "#52a64a"} flat /></mesh>
            </group>
          </group>
        ))}
        <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.22, 10, 8]} /><Toon cor="#6a4426" /></mesh>
      </group>
    </group>
  );
};

export const Montanha: React.FC<{ w?: number; h?: number; cor?: string; topo?: string; lados?: number }> = ({ w = 14, h = 9, cor = "#a88a6a", topo, lados = 5 }) => (
  <group>
    <mesh position={[0, h / 2, 0]} receiveShadow castShadow><coneGeometry args={[w / 2, h, lados, 1]} /><Toon cor={cor} flat /></mesh>
    {topo && <mesh position={[0, h * 0.86, 0]}><coneGeometry args={[(w / 2) * 0.28, h * 0.28, lados, 1]} /><Toon cor={topo} flat /></mesh>}
  </group>
);

export const Colina: React.FC<{ w?: number; h?: number; d?: number; cor?: string }> = ({ w = 12, h = 2, d = 8, cor = "#d2b07a" }) => (
  <mesh scale={[w, h, d]} receiveShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon cor={cor} flat /></mesh>
);

export const Vila: React.FC<{ n?: number; cor?: string; telhado?: string; seed?: number }> = ({ n = 6, cor = "#e0c4a0", telhado = "#b4684a", seed = 1 }) => {
  const casas = useMemo(() => { const r = mulberry32(seed); return Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 2.2 + (r() - 0.5) * 0.8, z: (r() - 0.5) * 2.4, w: 1.3 + r() * 0.9, h: 1 + r() * 0.8 })); }, [n, seed]);
  return (
    <group>
      {casas.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]}>
          <mesh position={[0, c.h / 2, 0]} castShadow><boxGeometry args={[c.w, c.h, c.w]} /><Toon cor={cor} /></mesh>
          <mesh position={[0, c.h + 0.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[c.w * 0.85, 0.7, 4]} /><Toon cor={telhado} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const Sol: React.FC<{ r?: number; cor?: string }> = ({ r = 6, cor = "#fff0c0" }) => (
  <group>
    <mesh><sphereGeometry args={[r, 24, 16]} /><meshBasicMaterial color={cor} fog={false} /></mesh>
    <mesh><sphereGeometry args={[r * 1.6, 24, 16]} /><meshBasicMaterial color={cor} transparent opacity={0.18} depthWrite={false} fog={false} /></mesh>
    <mesh><sphereGeometry args={[r * 2.5, 24, 16]} /><meshBasicMaterial color={cor} transparent opacity={0.08} depthWrite={false} fog={false} /></mesh>
  </group>
);

export const Nuvem: React.FC<{ t: number; s?: number; cor?: string }> = ({ t, s = 1, cor = "#ffffff" }) => (
  <group scale={s} position={[Math.sin(t * 0.1) * 0.6, 0, 0]}>
    {[[0, 0, 0, 2.2], [2, -0.3, 0.2, 1.7], [-2, -0.35, 0.1, 1.6], [0.9, 0.9, 0, 1.6], [-0.9, 0.5, 0.2, 1.4]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.8, 1]}><sphereGeometry args={[r, 14, 10]} /><meshToonMaterial color={cor} fog={false} /></mesh>
    ))}
  </group>
);

export const Estrelas: React.FC<{ n?: number; seed?: number }> = ({ n = 220, seed = 3 }) => {
  const pos = useMemo(() => {
    const r = mulberry32(seed), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const th = r() * Math.PI * 2, ph = Math.acos(0.15 + r() * 0.85); a.set([300 * Math.sin(ph) * Math.cos(th), 300 * Math.cos(ph), 300 * Math.sin(ph) * Math.sin(th)], i * 3); }
    return a;
  }, [n, seed]);
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial color="#ffffff" size={3} sizeAttenuation={false} fog={false} /></points>;
};

/** Partículas (poeira/vagalumes) à deriva, determinísticas em função de t. */
export const Particulas: React.FC<{ t: number; n?: number; cor?: string; centro?: V3; area?: number; vel?: number; r?: number; seed?: number }> = ({ t, n = 40, cor = "#f0d8b0", centro = [0, 1.5, 0], area = 8, vel = 0.5, r = 0.03, seed = 1 }) => {
  const base = useMemo(() => { const g = mulberry32(seed); return Array.from({ length: n }, () => [g(), g(), g(), g()]); }, [n, seed]);
  return (
    <group>
      {base.map(([a, b, c, d], i) => {
        const x = ((a + t * vel * 0.05 * (0.5 + d)) % 1) * area - area / 2;
        const y = b * 3 + Math.sin(t * (0.8 + d) + i) * 0.15;
        const z = (c - 0.5) * area * 0.6;
        return <mesh key={i} position={[centro[0] + x, centro[1] + y - 1, centro[2] + z]}><sphereGeometry args={[r * (0.6 + d), 6, 5]} /><meshBasicMaterial color={cor} transparent opacity={0.65} fog={false} /></mesh>;
      })}
    </group>
  );
};

/** Chão: disco grande + pedrinhas e dunas, tudo sombreável. `agua` troca por mar com cristas. */
export const Chao: React.FC<{ t: number; cor?: string; cor2?: string; dunas?: boolean; seed?: number; raio?: number }> = ({ t, cor = "#d9b06a", cor2 = "#c39651", dunas = true, seed = 2, raio = 400 }) => {
  const itens = useMemo(() => { const g = mulberry32(seed); return Array.from({ length: 36 }, () => ({ x: (g() - 0.5) * 40, z: (g() - 0.6) * 40, s: 0.1 + g() * 0.28, d: g() })); }, [seed]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[raio, 64]} /><Toon cor={cor} /></mesh>
      {dunas && [[-14, -18, 9, 1.2, 5], [12, -26, 14, 2, 8], [-4, -40, 22, 3, 10]].map(([x, z, w, h, d], i) => (
        <mesh key={i} position={[x, 0, z]} scale={[w, h, d]} receiveShadow><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon cor={cor2} flat /></mesh>
      ))}
      {itens.map((p, i) => <mesh key={i} position={[p.x, p.s * 0.4, p.z]} rotation={[p.d * 3, p.d * 5, 0]} castShadow receiveShadow><dodecahedronGeometry args={[p.s, 0]} /><Toon cor={cor2} flat /></mesh>)}
    </group>
  );
};

export const Agua: React.FC<{ t: number; cor?: string; crista?: string; y?: number }> = ({ t, cor = "#2f7fb0", crista = "#bfe4f2", y = -0.25 }) => {
  const ondas = useMemo(() => { const g = mulberry32(9); return Array.from({ length: 50 }, () => ({ x: (g() - 0.5) * 70, z: -g() * 70 - 4, w: 1.4 + g() * 2.4, f: g() * 6 })); }, []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[600, 600]} /><Toon cor={cor} /></mesh>
      {ondas.map((o, i) => <mesh key={i} position={[o.x + Math.sin(t * 0.5 + o.f) * 0.4, 0.04, o.z]} scale={[o.w, 0.05, 0.14]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={crista} transparent opacity={0.6} /></mesh>)}
    </group>
  );
};

export const Ilha: React.FC<{ w?: number }> = ({ w = 6 }) => (
  <group>
    <mesh scale={[w, 1.4, w * 0.8]}><sphereGeometry args={[1, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2]} /><Toon cor="#7fa088" flat /></mesh>
    <mesh position={[0, 1.4, 0]}><coneGeometry args={[0.9, 1.8, 6]} /><Toon cor="#3f7a4a" flat /></mesh>
  </group>
);

export { lerp3 };
