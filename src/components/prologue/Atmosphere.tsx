"use client";
import { Environment, Stars, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { MOON_POS } from "./film";


/** CC0 night sky from Poly Haven ("Rogland Clear Night", Greg Zaal) — real Milky Way for reflections and backdrop. */
const NIGHT_HDRI = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/rogland_clear_night_1k.hdr";

export function NightSky({ high }: { high: boolean }) {
  const moonMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.3, 2.1), toneMapped: false, fog: false }), []);
  const haloMat = useMemo(() => new THREE.SpriteMaterial({
    map: makeGlowTexture(), color: "#9fb6ff", transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
  }), []);
  const moonDir = useMemo(() => MOON_POS.clone().normalize(), []);
  return <>
    <Environment files={NIGHT_HDRI} background backgroundIntensity={0.55} environmentIntensity={0.55} backgroundRotation={[0, 2.2, 0]} environmentRotation={[0, 2.2, 0]} />
    <Stars radius={900} depth={200} count={high ? 6000 : 2500} factor={18} saturation={0.1} fade speed={0.15} />
    <mesh position={MOON_POS} material={moonMat}><sphereGeometry args={[26, 48, 24]} /></mesh>
    <sprite position={MOON_POS} scale={[260, 260, 1]} material={haloMat} />
    <fogExp2 attach="fog" args={["#08111f", 0.0026]} />
    <hemisphereLight args={["#2a3d63", "#05070b", 0.45]} />
    <directionalLight position={moonDir.clone().multiplyScalar(200)} color="#b4c8ff" intensity={1.25} />
  </>;
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,0.9)");
  grd.addColorStop(0.25, "rgba(200,215,255,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Reflective ocean (three.js Water) — the moon lays a glittering path toward the camera. */
export function Ocean({ high }: { high: boolean }) {
  const normals = useTexture("/prologue/waternormals.jpg");
  const water = useMemo(() => {
    normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
    const w = new Water(new THREE.PlaneGeometry(6000, 6000), {
      textureWidth: high ? 1024 : 512, textureHeight: high ? 1024 : 512,
      waterNormals: normals, sunDirection: MOON_POS.clone().normalize(),
      sunColor: 0xdfe6ff, waterColor: 0x020c16, distortionScale: 2.4, fog: true, alpha: 1,
    });
    w.rotation.x = -Math.PI / 2;
    (w.material as THREE.ShaderMaterial).uniforms.size.value = 1.6;
    return w;
  }, [normals, high]);
  const ref = useRef(water);
  useFrame((_, dt) => { (ref.current.material as THREE.ShaderMaterial).uniforms.time.value += dt * 0.28; });
  return <primitive object={water} />;
}
