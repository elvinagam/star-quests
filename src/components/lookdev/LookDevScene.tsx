"use client";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import gsap from "gsap";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { MutableRefObject, ReactElement } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Debris, DistantWorlds, Island, SkyPath } from "./Island";
import { Observatory, OBSERVATORY_POS } from "./Observatory";
import { Props } from "./Props";
import { Robo, ROBO_POS } from "./Robo";
import { Sky } from "./Sky";
import { SceneContext, makeToonRamp, type Motion } from "./motion";
import type { ArtDirection } from "./styles";

export interface Director {
  arrival: (onBeat: (i: number) => void) => gsap.core.Timeline | null;
  flyTo: (shot: "hero" | "observatory" | "robo" | "path", duration?: number) => void;
}

const HERO = { pos: new THREE.Vector3(8.4, 3.3, 9.3), target: new THREE.Vector3(0.6, 0.2, -0.4) };
const SHOTS: Record<"hero" | "observatory" | "robo" | "path", { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  hero: HERO,
  observatory: { pos: new THREE.Vector3(2.6, 2.1, 3.9), target: new THREE.Vector3(OBSERVATORY_POS[0], OBSERVATORY_POS[1] + 1.1, OBSERVATORY_POS[2]) },
  robo: { pos: new THREE.Vector3(2.6, 1.35, 2.9), target: new THREE.Vector3(ROBO_POS[0], ROBO_POS[1] + 0.15, ROBO_POS[2]) },
  path: { pos: new THREE.Vector3(1.2, 2.6, 6.4), target: new THREE.Vector3(7.5, 0.3, -3) },
};

/** Arrival: drift in from deep space, pass the dormant Sky Path, settle on the outpost. */
const ARRIVAL = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-17, 10, -24), new THREE.Vector3(2, 7.5, -21), new THREE.Vector3(15, 3.6, -8),
  new THREE.Vector3(13, 2.0, 3.6), HERO.pos.clone(),
], false, "centripetal");

function CameraRig({ motion, director, reducedMotion }: { motion: Motion; director: MutableRefObject<Director | null>; reducedMotion: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const lookFrom = useMemo(() => new THREE.Vector3(0, -0.5, 0), []);

  useEffect(() => {
    camera.position.copy(HERO.pos);
    controls.current?.target.copy(HERO.target);
    controls.current?.update();
    director.current = {
      arrival(onBeat) {
        const c = controls.current;
        if (!c) return null;
        if (reducedMotion) { motion.arrival = 1; onBeat(3); return null; }
        motion.directing = true; c.enabled = false; motion.arrival = 0;
        const tl = gsap.timeline({ onComplete: () => { motion.directing = false; c.enabled = true; c.target.copy(HERO.target); c.update(); } });
        tl.to(motion, { arrival: 1, duration: 11, ease: "power2.inOut" }, 0);
        tl.call(() => onBeat(0), [], 0.2).call(() => onBeat(1), [], 3.6).call(() => onBeat(2), [], 7.2).call(() => onBeat(3), [], 10.4);
        return tl;
      },
      flyTo(shot, duration = 2.2) {
        const c = controls.current;
        if (!c) return;
        const s = SHOTS[shot];
        const d = reducedMotion ? 0 : duration;
        gsap.to(camera.position, { x: s.pos.x, y: s.pos.y, z: s.pos.z, duration: d, ease: "power3.inOut", onUpdate: () => c.update() });
        gsap.to(c.target, { x: s.target.x, y: s.target.y, z: s.target.z, duration: d, ease: "power3.inOut", onUpdate: () => c.update() });
      },
    };
  }, [camera, director, motion, reducedMotion]);

  useFrame(() => {
    if (!motion.directing) return;
    const t = motion.arrival;
    camera.position.copy(ARRIVAL.getPoint(t));
    // gaze eases from the whole island toward the hero framing
    look.copy(lookFrom).lerp(HERO.target, THREE.MathUtils.smoothstep(t, 0.55, 1));
    camera.lookAt(look);
  });

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.06} enablePan={false}
    minDistance={2.2} maxDistance={18} minPolarAngle={0.25} maxPolarAngle={Math.PI * 0.62}
    rotateSpeed={0.55} zoomSpeed={0.7} />;
}

function StatsProbe({ onStats }: { onStats: (s: { fps: number; calls: number; tris: number }) => void }) {
  const gl = useThree(s => s.gl);
  const acc = useRef({ frames: 0, time: 0, calls: 0, tris: 0 });
  useEffect(() => { gl.info.autoReset = false; return () => { gl.info.autoReset = true; }; }, [gl]);
  useFrame((_, dt) => {
    const a = acc.current;
    a.frames++; a.time += dt; a.calls = gl.info.render.calls; a.tris = gl.info.render.triangles;
    gl.info.reset();
    if (a.time >= 0.5) { onStats({ fps: Math.round(a.frames / a.time), calls: a.calls, tris: a.tris }); a.frames = 0; a.time = 0; }
  }, -1000);
  return null;
}

function Lights({ art, high }: { art: ArtDirection; high: boolean }) {
  return <>
    <hemisphereLight args={[art.fill.sky, art.fill.ground, art.fill.intensity]} />
    <directionalLight position={art.key.position} color={art.key.color} intensity={art.key.intensity} castShadow={high}
      shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-far={30} />
    <directionalLight position={art.rim.position} color={art.rim.color} intensity={art.rim.intensity} />
  </>;
}

function Post({ art, high }: { art: ArtDirection; high: boolean }) {
  const fx: ReactElement[] = [
    <Bloom key="bloom" mipmapBlur intensity={art.bloom.intensity} luminanceThreshold={art.bloom.threshold} luminanceSmoothing={0.2} />,
  ];
  if (high && !art.toon) fx.push(<DepthOfField key="dof" focusDistance={0.012} focalLength={0.06} bokehScale={3.2} />);
  fx.push(<ToneMapping key="tm" mode={ToneMappingMode.ACES_FILMIC} />);
  if (art.grain > 0) fx.push(<Noise key="grain" premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={art.grain} />);
  fx.push(<Vignette key="vig" eskil={false} offset={0.28} darkness={art.vignette} />);
  return <EffectComposer multisampling={high ? 4 : 0}>{fx}</EffectComposer>;
}

export function LookDevScene({ art, high, motion, director, reducedMotion, roboLine, onRoboPoke, onStats }: {
  art: ArtDirection; high: boolean; motion: Motion; director: MutableRefObject<Director | null>;
  reducedMotion: boolean; roboLine: string | null; onRoboPoke: () => void;
  onStats: (s: { fps: number; calls: number; tris: number }) => void;
}) {
  const gradientMap = useMemo(() => makeToonRamp(), []);
  const ctx = useMemo(() => ({ motion, art, high, reducedMotion, gradientMap }), [motion, art, high, reducedMotion, gradientMap]);
  return <Canvas shadows={high} dpr={[1, high ? 1.5 : 1]} camera={{ fov: 36, near: 0.1, far: 220, position: HERO.pos.toArray() }}
    gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
    onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; gl.toneMappingExposure = art.exposure; }}>
    <SceneContext.Provider value={ctx}>
      <fog attach="fog" args={[art.fog.color, art.fog.near, art.fog.far]} />
      <Lights art={art} high={high} />
      <Sky />
      <Suspense fallback={null}>
        <Island />
        <Observatory />
        <Props />
      </Suspense>
      <SkyPath />
      <Debris />
      <DistantWorlds />
      <Robo line={roboLine} onPoke={onRoboPoke} />
      <CameraRig motion={motion} director={director} reducedMotion={reducedMotion} />
      <StatsProbe onStats={onStats} />
      <Post art={art} high={high} />
    </SceneContext.Provider>
  </Canvas>;
}
