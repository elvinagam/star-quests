"use client";
import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { onTop } from "./Island";
import { useScene } from "./motion";

/** CC0 Quaternius props, normalised to a target height and restyled to the active art direction. */
function Prop({ url, at, height, rotY = 0, tint }: { url: string; at: [number, number]; height: number; rotY?: number; tint?: string }) {
  const { scene } = useGLTF(url);
  const { art, gradientMap } = useScene();
  const obj = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const s = height / Math.max(size.y, 0.001);
    clone.scale.setScalar(s);
    clone.position.set(-(box.min.x + size.x / 2) * s, -box.min.y * s, -(box.min.z + size.z / 2) * s);
    clone.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      o.castShadow = true; o.receiveShadow = true;
      const src = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.MeshStandardMaterial;
      const color = tint && src.color.getHSL({ h: 0, s: 0, l: 0 }).l > 0.45 ? new THREE.Color(tint) : src.color;
      o.material = art.toon
        ? new THREE.MeshToonMaterial({ color, gradientMap: gradientMap ?? undefined })
        : new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: src.metalness ?? 0.2 });
    });
    return clone;
  }, [scene, height, art, gradientMap, tint]);
  return <group position={onTop(at[0], at[1], -0.02)} rotation={[0, rotY, 0]}><primitive object={obj} /></group>;
}

const Q = "/models/quaternius/";
export function Props() {
  return <group>
    <Prop url={Q + "SolarPanel_Ground.glb"} at={[1.15, -1.25]} height={0.32} rotY={0.5} tint="#2d4f86" />
    <Prop url={Q + "SolarPanel_Ground.glb"} at={[1.6, -0.85]} height={0.32} rotY={0.5} tint="#2d4f86" />
    <Prop url={Q + "SolarPanel_Ground.glb"} at={[0.7, -1.6]} height={0.32} rotY={0.5} tint="#2d4f86" />
    <Prop url={Q + "Rover_1.glb"} at={[1.75, 0.55]} height={0.42} rotY={-2.2} />
    <Prop url={Q + "Roof_Antenna.glb"} at={[-1.7, 0.7]} height={0.75} rotY={0.3} />
    <Prop url={Q + "Rock_Large_1.glb"} at={[-2.05, -1.3]} height={0.5} rotY={1.2} />
    <Prop url={Q + "Rock_3.glb"} at={[0.2, 1.95]} height={0.38} rotY={0.4} />
    <Prop url={Q + "Rock_3.glb"} at={[-1.0, 1.55]} height={0.26} rotY={2.4} />
  </group>;
}
for (const f of ["SolarPanel_Ground", "Rover_1", "Roof_Antenna", "Rock_Large_1", "Rock_3"]) useGLTF.preload(Q + f + ".glb");
