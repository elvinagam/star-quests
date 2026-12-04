"use client";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { ROBO_SPOT, type Film } from "./film";

/** One-shot clips return to Idle when they finish (except Sitting, which holds the dormant pose). */
const ONE_SHOT = new Set(["Standing", "Sitting", "Wave", "Yes", "No", "ThumbsUp", "Jump"]);

/**
 * Robo — CC0 "RobotExpressive" by Tomás Laulhé (Quaternius), re-skinned in white ceramic and
 * gunmetal so he sits naturally in a realistic night scene. Driven entirely by film.robo.
 */
export function RoboActor({ film }: { film: Film }) {
  const { scene, animations } = useGLTF("/prologue/RobotExpressive.glb");
  const model = useMemo(() => {
    const m = cloneSkinned(scene) as THREE.Object3D;
    m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m, true);
    const h = box.max.y - box.min.y;
    m.scale.setScalar(h > 0.2 && h < 50 ? 2.05 / h : 0.5);
    console.info("[robo] native height", h.toFixed(3));
    m.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      o.castShadow = true;
      const name = (o.material as THREE.Material).name;
      if (name === "Main") o.material = new THREE.MeshPhysicalMaterial({ color: "#eef1f4", roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18, name });
      else if (name === "Grey") o.material = new THREE.MeshStandardMaterial({ color: "#4a5059", metalness: 0.85, roughness: 0.32, name });
      else if (name === "Black") o.material = new THREE.MeshPhysicalMaterial({ color: "#07090d", roughness: 0.12, clearcoat: 1, emissive: "#58d9ff", emissiveIntensity: 0, name });
    });
    return m;
  }, [scene]);
  const group = useRef<THREE.Group>(null);
  const { actions, mixer } = useAnimations(animations, group);
  const current = useRef<string>("");
  const seen = useRef(-1);
  const visor = useMemo(() => {
    const mats: THREE.MeshPhysicalMaterial[] = [];
    model.traverse(o => { if (o instanceof THREE.Mesh && (o.material as THREE.Material).name === "Black") mats.push(o.material as THREE.MeshPhysicalMaterial); });
    return mats;
  }, [model]);
  const core = useRef<THREE.PointLight>(null);
  const aim = useMemo(() => new THREE.Object3D(), []);
  const key = useRef<THREE.SpotLight>(null);

  const play = (name: string, fade = 0.45) => {
    const next = actions[name];
    if (!next) return;
    const prev = current.current ? actions[current.current] : null;
    next.reset();
    if (ONE_SHOT.has(name)) { next.setLoop(THREE.LoopOnce, 1); next.clampWhenFinished = true; }
    else next.setLoop(THREE.LoopRepeat, Infinity);
    next.fadeIn(fade).play();
    if (prev && prev !== next) prev.fadeOut(fade);
    current.current = name;
  };

  useEffect(() => {
    // Start dormant: seated, pose held at the clip's end.
    const sit = actions["Sitting"];
    if (sit) { sit.setLoop(THREE.LoopOnce, 1); sit.clampWhenFinished = true; sit.play(); sit.time = sit.getClip().duration; mixer.update(0); current.current = "Sitting"; }
    const onDone = (e: { action: THREE.AnimationAction }) => {
      const name = e.action.getClip().name;
      if (name !== "Sitting" && name === current.current) play("Idle", 0.5);
    };
    mixer.addEventListener("finished", onDone);
    return () => mixer.removeEventListener("finished", onDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, mixer]);

  useFrame(({ clock }) => {
    const r = film.robo;
    if (r.actionId !== seen.current) { seen.current = r.actionId; if (r.actionId > 0) play(r.action); }
    if (group.current) group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, r.yaw, 0.08);
    const t = clock.elapsedTime;
    const boot = r.power < 1 && r.power > 0 ? (Math.sin(t * 40) > 0 ? 1 : 0.4) : 1;
    visor.forEach(m => { m.emissiveIntensity = r.power * 0.55 * boot; });
    if (core.current) core.current.intensity = r.power * 3.5 * boot;
    if (key.current) key.current.intensity = 6 + r.power * 50;
  });

  return <group position={ROBO_SPOT}>
    <group ref={group} rotation={[0, film.robo.yaw, 0]}><primitive object={model} /></group>
    <pointLight ref={core} position={[0, 1.55, 0.7]} color="#6fdcff" distance={4} decay={2} intensity={0} />
    <primitive object={aim} position={[0, 1, 0]} />
    <spotLight ref={key} position={[3.5, 6, 4]} angle={0.42} penumbra={0.8} color="#ffd2a1" distance={18} decay={2} intensity={6} target={aim} />
  </group>;
}
useGLTF.preload("/prologue/RobotExpressive.glb");

/** A small flock of storks crossing the moon — life in the opening shot. */
export function Flock() {
  const { scene, animations } = useGLTF("/prologue/Stork.glb");
  const birds = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const m = cloneSkinned(scene) as THREE.Object3D;
    m.scale.setScalar(0.06);
    const mixer = new THREE.AnimationMixer(m);
    const a = mixer.clipAction(animations[0]); a.play(); a.time = i * 0.17;
    return { m, mixer, off: new THREE.Vector3(-i * 7 + (i % 2) * 3, Math.sin(i * 2) * 2, i * 5) };
  }), [scene, animations]);
  const root = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    birds.forEach(b => b.mixer.update(dt));
    if (root.current) root.current.position.set(-160 + ((t * 9) % 420), 58, -210);
  });
  return <group ref={root} rotation={[0, Math.PI / 2, 0]}>
    {birds.map((b, i) => <primitive key={i} object={b.m} position={b.off} />)}
  </group>;
}
useGLTF.preload("/prologue/Stork.glb");
