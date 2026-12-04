"use client";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { PLATFORMS, PLATFORM_Y, flickerAt, platformLight, type Film } from "./film";

const R = 2.4;

/**
 * The Path of Light — twelve platforms, one per week, joined by bridges.
 * Each platform's lamps and inlay, and each bridge's edge strips, read their
 * brightness from film.path every frame.
 */
export function LightPath({ film }: { film: Film }) {
  const diff = useTexture("/textures/rock_ground_02_diff_1k.jpg");
  const shared = useMemo(() => {
    const stone = diff.clone(); stone.wrapS = stone.wrapT = THREE.RepeatWrapping; stone.repeat.set(1.5, 1.5); stone.colorSpace = THREE.SRGBColorSpace; stone.needsUpdate = true;
    return {
      stone: new THREE.MeshStandardMaterial({ color: "#b3ab9c", map: stone, roughness: 0.8 }),
      brass: new THREE.MeshStandardMaterial({ color: "#c09a5b", metalness: 1, roughness: 0.28 }),
      iron: new THREE.MeshStandardMaterial({ color: "#23272e", metalness: 0.7, roughness: 0.45 }),
      deck: new THREE.MeshStandardMaterial({ color: "#5b5348", roughness: 0.75, metalness: 0.2 }),
    };
  }, [diff]);
  const lampMats = useMemo(() => PLATFORMS.map(() => new THREE.MeshStandardMaterial({ color: "#151515", emissive: "#ffc679", emissiveIntensity: 0 })), []);
  const stripMats = useMemo(() => PLATFORMS.slice(1).map(() => new THREE.MeshStandardMaterial({ color: "#151515", emissive: "#ffcf8a", emissiveIntensity: 0 })), []);
  const bridges = useMemo(() => PLATFORMS.slice(1).map((p, i) => {
    const a = PLATFORMS[i], d = new THREE.Vector3().subVectors(p, a);
    const len = Math.max(0.5, d.length() - R * 2 + 0.2);
    const mid = new THREE.Vector3().addVectors(a, p).multiplyScalar(0.5);
    return { mid, len, yaw: Math.atan2(d.x, d.z) };
  }), []);
  const lantern = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    PLATFORMS.forEach((_, i) => {
      let lit = platformLight(film, i);
      if (i === 0) lit = Math.max(lit, 0.25 * flickerAt(t * 0.4, 3) + film.robo.power * 0.6);
      if (film.invite > 0 && i >= 1 && i <= 3) lit = Math.max(lit, film.invite * (0.35 + 0.35 * Math.sin(t * 2.4 - i * 0.9)));
      lampMats[i].emissiveIntensity = 0.02 + lit * 3.2;
    });
    stripMats.forEach((m, i) => {
      let lit = Math.min(platformLight(film, i), platformLight(film, i + 1));
      if (film.invite > 0 && i <= 2) lit = Math.max(lit, film.invite * (0.3 + 0.3 * Math.sin(t * 2.4 - i * 0.9)));
      m.emissiveIntensity = 0.01 + lit * 3.2;
    });
    if (lantern.current) lantern.current.intensity = 6 + film.robo.power * 30 + platformLight(film, 0) * 20;
  });

  return <group>
    {PLATFORMS.map((p, i) => (
      <group key={i} position={p}>
        <mesh material={shared.stone}><cylinderGeometry args={[R, R * 0.96, 0.42, 48]} /></mesh>
        <mesh material={shared.brass} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.21, 0]}><torusGeometry args={[R, 0.09, 10, 72]} /></mesh>
        <mesh material={lampMats[i]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.215, 0]}><ringGeometry args={[R * 0.66, R * 0.71, 64]} /></mesh>
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <mesh key={k} material={lampMats[i]} position={[Math.cos(a) * R, 0.34, Math.sin(a) * R]}><sphereGeometry args={[0.1, 10, 10]} /></mesh>;
        })}
        {[0, 1, 2].map(k => {
          const a = (k / 3) * Math.PI * 2 + 0.4;
          return <mesh key={k} material={shared.iron} position={[Math.cos(a) * 1.4, -(PLATFORM_Y + 8) / 2, Math.sin(a) * 1.4]}><cylinderGeometry args={[0.2, 0.26, PLATFORM_Y + 8, 10]} /></mesh>;
        })}
      </group>
    ))}
    {bridges.map((b, i) => (
      <group key={i} position={[b.mid.x, PLATFORM_Y + 0.08, b.mid.z]} rotation={[0, b.yaw, 0]}>
        <mesh material={shared.deck}><boxGeometry args={[1.3, 0.14, b.len]} /></mesh>
        <mesh material={stripMats[i]} position={[0.62, 0.1, 0]}><boxGeometry args={[0.05, 0.05, b.len]} /></mesh>
        <mesh material={stripMats[i]} position={[-0.62, 0.1, 0]}><boxGeometry args={[0.05, 0.05, b.len]} /></mesh>
      </group>
    ))}
    {/* The last light: Robo's lantern on the first platform */}
    <group position={[PLATFORMS[0].x - 1.5, PLATFORM_Y, PLATFORMS[0].z - 1.2]}>
      <mesh material={shared.iron} position={[0, 1.4, 0]}><cylinderGeometry args={[0.05, 0.08, 2.8, 8]} /></mesh>
      <mesh material={lampMats[0]} position={[0, 2.95, 0]}><sphereGeometry args={[0.13, 14, 14]} /></mesh>
      <pointLight ref={lantern} position={[0, 2.9, 0]} color="#ffb76b" distance={16} decay={2} intensity={6} />
    </group>
  </group>;
}
