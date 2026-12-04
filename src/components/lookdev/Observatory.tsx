"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { surface, useScene } from "./motion";
import { onTop } from "./Island";

/**
 * Hand-authored observatory: a readable silhouette (drum, split dome, telescope) that can
 * *act*. Dormant → the slit is shut, windows dark, telescope bowed. Awake → shutters part,
 * the telescope lifts, windows warm up and a beam reaches for the sky.
 */
export const OBSERVATORY_POS = onTop(-0.55, -0.55);

export function Observatory() {
  const ctx = useScene();
  const { art, motion, reducedMotion } = ctx;
  const m = useMemo(() => ({
    wall: surface(ctx, art.building.wall, { rough: 0.8 }),
    trim: surface(ctx, art.building.trim, { rough: 0.6 }),
    dome: surface(ctx, art.building.dome, { metal: art.toon ? 0 : 0.55, rough: art.toon ? 1 : 0.32 }),
    metal: surface(ctx, art.building.metal, { metal: 0.7, rough: 0.35 }),
    dark: surface(ctx, "#1a1d2b", { rough: 0.6 }),
    window: new THREE.MeshStandardMaterial({ color: "#20232f", emissive: art.building.window, emissiveIntensity: 0 }),
    lens: new THREE.MeshStandardMaterial({ color: "#0d1830", emissive: art.path.awake, emissiveIntensity: 0, metalness: 0.2, roughness: 0.1 }),
    beam: new THREE.MeshBasicMaterial({ color: art.path.awake, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    beacon: new THREE.MeshBasicMaterial({ color: "#ff5a4f" }),
  }), [ctx, art]);

  const dome = useRef<THREE.Group>(null);
  const shellA = useRef<THREE.Mesh>(null);
  const shellB = useRef<THREE.Mesh>(null);
  const scope = useRef<THREE.Group>(null);
  const dish = useRef<THREE.Group>(null);
  const warm = useRef<THREE.PointLight>(null);

  useFrame(({ clock }, dt) => {
    const a = motion.awake, t = clock.elapsedTime;
    if (dome.current) dome.current.rotation.y = -0.9 + a * 1.15 + (reducedMotion ? 0 : Math.sin(t * 0.12) * 0.05 * a);
    if (shellA.current) shellA.current.rotation.y = a * 0.42;
    if (shellB.current) shellB.current.rotation.y = -a * 0.42;
    if (scope.current) scope.current.rotation.z = 1.05 - a * 0.5;
    if (dish.current && !reducedMotion) dish.current.rotation.y += dt * (0.08 + a * 0.5);
    m.window.emissiveIntensity = 0.15 + a * (art.toon ? 1.6 : 3.2);
    m.lens.emissiveIntensity = a * 2.5;
    m.beam.opacity = a * (art.toon ? 0.16 : 0.22) * (0.85 + 0.15 * Math.sin(t * 1.7));
    if (warm.current) warm.current.intensity = a * (art.toon ? 4 : 9);
    m.beacon.color.set(Math.sin(t * 3) > 0.6 ? "#ff5a4f" : "#3a1010");
  });

  const windows = useMemo(() => Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 + 0.3), []);

  return <group position={OBSERVATORY_POS}>
    {/* plinth + steps */}
    <mesh material={m.trim} position={[0, 0.04, 0]} castShadow receiveShadow><cylinderGeometry args={[1.08, 1.18, 0.16, 48]} /></mesh>
    {[0, 1, 2].map(i => (
      <mesh key={i} material={m.trim} position={[0.92 + i * 0.16, 0.1 - i * 0.07, 0.62 + i * 0.1]} rotation={[0, -0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.08, 0.5]} />
      </mesh>
    ))}
    {/* drum */}
    <mesh material={m.wall} position={[0, 0.48, 0]} castShadow receiveShadow><cylinderGeometry args={[0.74, 0.8, 0.74, 48]} /></mesh>
    <mesh material={m.trim} position={[0, 0.86, 0]} castShadow><torusGeometry args={[0.76, 0.05, 10, 48]} /></mesh>
    <mesh material={m.trim} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.8, 0.04, 8, 48]} /></mesh>
    {/* door facing the camera side */}
    <group rotation={[0, -0.6, 0]}>
      <mesh material={m.dark} position={[0, 0.42, 0.79]}><boxGeometry args={[0.32, 0.5, 0.06]} /></mesh>
      <mesh material={m.window} position={[0, 0.58, 0.82]}><boxGeometry args={[0.22, 0.12, 0.02]} /></mesh>
    </group>
    {windows.map((a, i) => (
      <group key={i} rotation={[0, a, 0]}>
        <mesh material={m.window} position={[0, 0.62, 0.765]}><boxGeometry args={[0.13, 0.09, 0.03]} /></mesh>
      </group>
    ))}
    <pointLight ref={warm} position={[0.9, 0.6, 0.9]} color={art.building.window} distance={4} intensity={0} />

    {/* rotating split dome */}
    <group ref={dome} position={[0, 0.88, 0]}>
      <mesh ref={shellA} material={m.dome} castShadow>
        <sphereGeometry args={[0.76, 48, 24, 0.24, Math.PI - 0.24, 0, Math.PI / 2]} />
      </mesh>
      <mesh ref={shellB} material={m.dome} castShadow>
        <sphereGeometry args={[0.76, 48, 24, Math.PI, Math.PI - 0.24, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={m.dark} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.74, 40]} /></mesh>
      {/* telescope: pivots inside the slit (slit faces local -x) */}
      <group ref={scope} position={[0, 0.12, 0]}>
        <mesh material={m.metal} position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.13, 0.16, 1.05, 24]} /></mesh>
        <mesh material={m.trim} position={[0, 0.12, 0]}><cylinderGeometry args={[0.18, 0.18, 0.12, 24]} /></mesh>
        <mesh material={m.lens} position={[0, 1.03, 0]}><cylinderGeometry args={[0.12, 0.12, 0.02, 24]} /></mesh>
        <mesh material={m.beam} position={[0, 4.1, 0]}><cylinderGeometry args={[0.95, 0.12, 6.1, 28, 1, true]} /></mesh>
      </group>
    </group>

    {/* side mast: dish + beacon */}
    <group position={[0.95, 0, -0.7]}>
      <mesh material={m.metal} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.035, 0.05, 1.6, 10]} /></mesh>
      <group ref={dish} position={[0, 1.55, 0]}>
        <mesh material={m.dome} rotation={[0.9, 0, 0]} castShadow>
          <sphereGeometry args={[0.32, 24, 12, 0, Math.PI * 2, 0, 0.9]} />
        </mesh>
        <mesh material={m.metal} position={[0, 0.12, 0.18]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.34, 6]} /></mesh>
      </group>
      <mesh material={m.beacon} position={[0, 1.86, 0]}><sphereGeometry args={[0.04, 10, 10]} /></mesh>
    </group>
  </group>;
}
