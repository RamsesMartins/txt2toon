import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Scene } from "../types";
import { LARGURA, ALTURA } from "../formato";
import { ease } from "../svg/util";
import { lerp3 } from "./base";
import { Figura, Sarcofago, Templo, Palmeira, Montanha, Colina, Vila, Sol, Nuvem, Estrelas, Particulas, Chao, Agua, Ilha } from "./figuras";

type V3 = [number, number, number];
const SKY_V = `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const SKY_F = `varying vec3 vP; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = h<0.35 ? mix(c2,c1,h/0.35) : mix(c1,c0,(h-0.35)/0.65); gl_FragColor = vec4(c,1.0); }`;

const Ceu: React.FC<{ ceu: [string, string, string] }> = ({ ceu }) => {
  const u = React.useMemo(() => ({ c0: { value: new THREE.Color(ceu[0]) }, c1: { value: new THREE.Color(ceu[1]) }, c2: { value: new THREE.Color(ceu[2]) } }), [ceu[0], ceu[1], ceu[2]]);
  return <mesh><sphereGeometry args={[480, 24, 16]} /><shaderMaterial side={THREE.BackSide} uniforms={u} vertexShader={SKY_V} fragmentShader={SKY_F} depthWrite={false} fog={false} /></mesh>;
};

const Rig: React.FC<{ pos: V3; alvo: V3; fov: number }> = ({ pos, alvo, fov }) => {
  const { camera, invalidate } = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.fov = fov; c.position.set(...pos); c.lookAt(...alvo); c.updateProjectionMatrix(); c.updateMatrixWorld();
    invalidate();
  });
  return null;
};

const Obj: React.FC<{ o: any; t: number; p: number }> = ({ o, t, p }) => {
  const e = ease[(o.mov?.ease as "out") ?? "inOut"](p);
  const pos: V3 = o.mov ? lerp3(o.mov.de, o.mov.para, e) : o.pos ?? [0, 0, 0];
  const op = o.op ? o.op.de + (o.op.para - o.op.de) * p : 1;
  const rot = o.rot ?? 0;
  const s = o.s ?? 1;
  let corpo: React.ReactNode = null;
  switch (o.t) {
    case "figura": corpo = <Figura t={t} ator={o.ator} pose={o.pose} op={op} />; break;
    case "sarcofago": corpo = <Sarcofago t={t} carroca={o.carroca} plinto={o.plinto} op={op} rodar={o.mov ? (pos[0] - o.mov.de[0]) * 3 : 0} />; break;
    case "templo": corpo = <Templo luz={o.luz} op={op} />; break;
    case "palmeira": corpo = <Palmeira t={t} h={o.h} fase={o.fase} />; break;
    case "montanha": corpo = <Montanha {...o} />; break;
    case "colina": corpo = <Colina {...o} />; break;
    case "vila": corpo = <Vila {...o} />; break;
    case "sol": corpo = <Sol r={o.r} cor={o.cor} />; break;
    case "nuvem": corpo = <Nuvem t={t} s={1} cor={o.cor} />; break;
    case "estrelas": corpo = <Estrelas n={o.n} seed={o.seed} />; break;
    case "particulas": corpo = <Particulas t={t} {...o} />; break;
    case "ilha": corpo = <Ilha w={o.w} />; break;
  }
  return <group position={pos} rotation={[0, rot, 0]} scale={s}>{corpo}</group>;
};

/** Cena 2.5D: diorama 3D com câmera em perspectiva estreita, sombras suaves, névoa atmosférica e sombreado toon. */
export const Cena3D: React.FC<{ scene: Scene; t: number; p: number }> = ({ scene, t, p }) => {
  const c = (scene as any).cena3d;
  const e = ease.inOut(p);
  const cam = c.camera;
  const pos = cam.para ? lerp3(cam.pos, cam.para.pos, e) : cam.pos;
  const alvo = cam.para ? lerp3(cam.alvo, cam.para.alvo, e) : cam.alvo;
  const fov = cam.para?.fov !== undefined ? cam.fov + (cam.para.fov - cam.fov) * e : cam.fov;
  const luz = c.luz ?? {};
  const dir: V3 = luz.dir ?? [-6, 10, 8];
  const nv = c.nevoa ?? [30, 140];
  const nearV = nv[2] !== undefined ? nv[0] + (nv[2] - nv[0]) * e : nv[0];
  const farV = nv[3] !== undefined ? nv[1] + (nv[3] - nv[1]) * e : nv[1];
  return (
    <ThreeCanvas width={LARGURA} height={ALTURA} shadows camera={{ position: [0, 1.5, 8], fov: 38, near: 0.1, far: 1200 }} style={{ position: "absolute", inset: 0 }}>
      <Rig pos={pos as V3} alvo={alvo as V3} fov={fov} />
      <Ceu ceu={scene.ceu} />
      <fog attach="fog" args={[scene.ceu[2], nearV, farV]} />
      <hemisphereLight args={[luz.amb ?? "#b8c0e0", luz.chao ?? "#6a5a50", luz.ambInt ?? 1.1]} />
      <directionalLight color={luz.cor ?? "#fff0d0"} intensity={luz.intens ?? 2.4} position={dir} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={70} shadow-bias={-0.002} shadow-normalBias={0.15} shadow-radius={5} />
      <directionalLight color={luz.rim ?? "#ffffff"} intensity={luz.rimInt ?? 0.5} position={[6, 4, -10]} />
      {c.agua ? <Agua t={t} cor={c.agua[0]} crista={c.agua[1]} /> : null}
      {c.chao ? <Chao t={t} cor={c.chao[0]} cor2={c.chao[1]} dunas={c.dunas !== false && !c.agua} raio={c.agua ? 13 : 400} /> : null}
      {c.objetos.map((o: any, i: number) => <Obj key={i} o={o} t={t} p={p} />)}
    </ThreeCanvas>
  );
};
