"use client";
import { Html, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { surface, useScene } from "./motion";
import { onTop } from "./Island";

/**
 * Robo — the companion. Procedural so he can be animated freely and restyled per art direction.
 * Personality comes from motion, not polygons: hover bob, follow-your-cursor gaze, blinks,
 * a curious head tilt, and a wave. Speech is captioned (no audio required).
 */
export const ROBO_POS = onTop(1.35, 1.45, 0.95);
const ROBO_SCALE = 1.45;

export function Robo({ line, onPoke }: { line: string | null; onPoke: () => void }) {
  const ctx = useScene();
  const { art, motion, reducedMotion } = ctx;
  const mats = useMemo(() => ({
    shell: surface(ctx, art.robo.shell, { metal: 0.15, rough: 0.35 }),
    face: new THREE.MeshStandardMaterial({ color: art.robo.face, roughness: 0.15, metalness: 0.3 }),
    eye: new THREE.MeshBasicMaterial({ color: art.robo.eyes, toneMapped: false }),
    accent: surface(ctx, art.robo.accent, { rough: 0.5 }),
    jet: new THREE.MeshBasicMaterial({ color: art.robo.eyes, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    tip: new THREE.MeshBasicMaterial({ color: art.robo.accent, toneMapped: false }),
  }), [ctx, art]);

  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Mesh | null)[]>([]);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const jet = useRef<THREE.Mesh>(null);
  const blink = useRef({ next: 2.5, until: 0 });
  const look = useMemo(() => new THREE.Vector2(), []);

  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime;
    const still = reducedMotion ? 0 : 1;
    if (root.current) {
      root.current.position.y = ROBO_POS[1] + Math.sin(t * 1.6) * 0.06 * still;
      root.current.rotation.z = Math.sin(t * 0.9) * 0.04 * still;
    }
    // gaze follows the learner's pointer, eased; occasional curious tilt
    look.lerp(pointer, 1 - Math.pow(0.02, dt));
    if (head.current) {
      head.current.rotation.y = -0.55 + look.x * 0.6;
      head.current.rotation.x = -look.y * 0.25;
      head.current.rotation.z = Math.sin(t * 0.35) > 0.85 ? 0.22 * still : THREE.MathUtils.lerp(head.current.rotation.z, 0, 0.08);
    }
    // blink
    const b = blink.current;
    if (t > b.next) { b.until = t + 0.12; b.next = t + 2.2 + Math.random() * 3; }
    const happy = motion.wave > 0.35;
    const eyeY = t < b.until ? 0.1 : happy ? 0.45 : 1;
    eyes.current.forEach(e => { if (e) { e.scale.y = THREE.MathUtils.lerp(e.scale.y, eyeY, 0.35); } });
    // arms: idle sway, right arm waves
    const w = motion.wave;
    if (armL.current) armL.current.rotation.z = 0.25 + Math.sin(t * 1.6 + 1) * 0.06 * still;
    if (armR.current) armR.current.rotation.z = -0.25 - w * 2.3 + Math.sin(t * 14) * 0.35 * w;
    if (jet.current) jet.current.scale.y = 0.85 + Math.sin(t * 24) * 0.12 * still;
  });

  return <group ref={root} position={ROBO_POS} rotation={[0, 0.55, 0]} scale={ROBO_SCALE}
    onClick={e => { e.stopPropagation(); onPoke(); }}
    onPointerOver={() => { document.body.style.cursor = "pointer"; }}
    onPointerOut={() => { document.body.style.cursor = ""; }}>
    {/* body */}
    <mesh material={mats.shell} castShadow><capsuleGeometry args={[0.17, 0.12, 8, 20]} /></mesh>
    <mesh material={mats.accent} position={[0, 0.02, 0.15]}><circleGeometry args={[0.05, 20]} /></mesh>
    {/* arms */}
    <group ref={armL} position={[-0.19, 0.06, 0]}>
      <mesh material={mats.shell} position={[0, -0.1, 0]} castShadow><capsuleGeometry args={[0.04, 0.12, 4, 10]} /></mesh>
    </group>
    <group ref={armR} position={[0.19, 0.06, 0]}>
      <mesh material={mats.shell} position={[0, -0.1, 0]} castShadow><capsuleGeometry args={[0.04, 0.12, 4, 10]} /></mesh>
    </group>
    {/* thruster */}
    <mesh ref={jet} material={mats.jet} position={[0, -0.36, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.07, 0.22, 16, 1, true]} /></mesh>
    <pointLight position={[0, -0.4, 0]} color={art.robo.eyes} intensity={1.2} distance={1.2} />
    {/* head */}
    <group ref={head} position={[0, 0.36, 0]}>
      <RoundedBox args={[0.46, 0.34, 0.36]} radius={0.12} smoothness={4} material={mats.shell} castShadow />
      <RoundedBox args={[0.36, 0.22, 0.02]} radius={0.01} smoothness={2} position={[0, 0, 0.175]} material={mats.face} />
      {[-0.075, 0.075].map((x, i) => (
        <mesh key={i} ref={el => { eyes.current[i] = el; }} position={[x, 0.01, 0.19]} material={mats.eye}>
          <capsuleGeometry args={[0.028, 0.045, 4, 10]} />
        </mesh>
      ))}
      {/* antenna */}
      <mesh material={mats.shell} position={[0.1, 0.24, 0]}><cylinderGeometry args={[0.008, 0.012, 0.16, 6]} /></mesh>
      <mesh material={mats.tip} position={[0.1, 0.33, 0]}><sphereGeometry args={[0.032, 12, 12]} /></mesh>
    </group>
    {line && (
      <Html position={[0, 0.85, 0]} center distanceFactor={6} zIndexRange={[20, 0]}>
        <div className="ld-bubble" role="status">{line}</div>
      </Html>
    )}
  </group>;
}
