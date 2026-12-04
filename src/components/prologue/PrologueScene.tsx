"use client";
import { useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { NightSky, Ocean } from "./Atmosphere";
import type { Film } from "./film";
import { LightPath } from "./Path";
import { Flock, RoboActor } from "./Robo";
import { CityWorld, InventionWorld, OceanWorld, SpaceWorld } from "./Worlds";

/** Applies film.cam every frame, with a faint hand-held drift so shots breathe. */
function Director({ film }: { film: Film }) {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    camera.position.copy(film.cam.pos);
    camera.position.x += Math.sin(t * 0.37) * 0.05;
    camera.position.y += Math.sin(t * 0.53 + 1) * 0.04;
    look.copy(film.cam.target);
    camera.lookAt(look);
    if (Math.abs(camera.fov - film.cam.fov) > 0.01) { camera.fov = film.cam.fov; camera.updateProjectionMatrix(); }
  });
  return null;
}

function LoadReporter({ onProgress }: { onProgress: (p: number, done: boolean) => void }) {
  const { progress, active } = useProgress();
  useEffect(() => { onProgress(progress, !active && progress >= 100); }, [progress, active, onProgress]);
  return null;
}

export function PrologueScene({ film, high, onProgress }: { film: Film; high: boolean; onProgress: (p: number, done: boolean) => void }) {
  return <Canvas dpr={[1, high ? 1.5 : 1]} camera={{ fov: 35, near: 0.1, far: 4000, position: film.cam.pos.toArray() }}
    gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
    onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; }}>
    <LoadReporter onProgress={onProgress} />
    <Suspense fallback={null}>
      <NightSky high={high} />
      <Ocean high={high} />
      <SpaceWorld film={film} high={high} />
      <OceanWorld film={film} high={high} />
      <CityWorld film={film} high={high} />
      <InventionWorld film={film} high={high} />
      <LightPath film={film} />
      <RoboActor film={film} />
      <Flock />
    </Suspense>
    <Director film={film} />
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.78} luminanceSmoothing={0.25} radius={0.8} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.06} />
      <Vignette eskil={false} offset={0.22} darkness={0.78} />
    </EffectComposer>
  </Canvas>;
}
