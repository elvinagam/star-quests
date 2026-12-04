"use client";
import { Sparkles, Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useScene } from "./motion";

const skyVert = /* glsl */`
varying vec3 vDir;
void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = /* glsl */`
uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom;
varying vec3 vDir;
void main(){
  float h = vDir.y;
  vec3 c = mix(horizon, top, smoothstep(-0.05, 0.38, h));
  c = mix(c, bottom, smoothstep(0.0, -0.6, h));
  // soft nebula band across the sky
  float band = exp(-pow((vDir.y - 0.12 + 0.25*sin(vDir.x*2.3)) * 4.0, 2.0));
  c += horizon * band * 0.22;
  gl_FragColor = vec4(c, 1.0);
}`;

const atmoVert = /* glsl */`
varying vec3 vN; varying vec3 vV;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const atmoFrag = /* glsl */`
uniform vec3 glow; uniform float power;
varying vec3 vN; varying vec3 vV;
void main(){
  float f = pow(1.0 - abs(dot(vN, vV)), power);
  gl_FragColor = vec4(glow * f * 1.6, f);
}`;

export function Sky() {
  const { art, reducedMotion, high } = useScene();
  const skyMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(art.sky.top) }, horizon: { value: new THREE.Color(art.sky.horizon) }, bottom: { value: new THREE.Color(art.sky.bottom) } },
  }), [art]);
  const atmoMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: atmoVert, fragmentShader: atmoFrag, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { glow: { value: new THREE.Color(art.planet.atmosphere) }, power: { value: 2.2 } },
  }), [art]);
  const planetMat = useMemo(() => {
    const m = art.toon
      ? new THREE.MeshToonMaterial({ color: art.planet.color })
      : new THREE.MeshStandardMaterial({ color: art.planet.color, roughness: 0.9 });
    m.fog = false;
    return m;
  }, [art]);
  const ringMat = useMemo(() => art.planet.ring ? new THREE.MeshBasicMaterial({
    color: art.planet.ring, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, fog: false,
  }) : null, [art]);
  const planet = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (planet.current && !reducedMotion) planet.current.rotation.y += dt * 0.004; });

  return <group>
    <mesh material={skyMat} scale={95} renderOrder={-10}><sphereGeometry args={[1, 48, 24]} /></mesh>
    <Stars radius={70} depth={20} count={high ? art.stars : Math.round(art.stars / 2)} factor={art.toon ? 3.2 : 2.6} saturation={art.toon ? 0.6 : 0.15} fade speed={reducedMotion ? 0 : 0.3} />
    <group ref={planet} position={[-58, 9, -24]} rotation={[0.35, 0, 0.32]}>
      <mesh material={planetMat}><sphereGeometry args={[10, 64, 32]} /></mesh>
      <mesh material={atmoMat} scale={1.09}><sphereGeometry args={[10, 64, 32]} /></mesh>
      {ringMat && <mesh material={ringMat} rotation={[Math.PI / 2.3, 0, 0]}><ringGeometry args={[13, 19, 128]} /></mesh>}
    </group>
    {/* sunlight for the planet only — keeps its terminator readable */}
    <directionalLight position={[-20, 25, 40]} intensity={art.toon ? 1.4 : 2.2} color={art.toon ? "#ffe6c7" : "#bfe3ff"} />
    <Sparkles count={high ? 60 : 25} scale={[14, 7, 14]} position={[0, 0.8, 0]} size={art.toon ? 2.2 : 1.4} speed={reducedMotion ? 0 : 0.18} opacity={art.toon ? 0.7 : 0.45} color={art.toon ? "#ffe3b0" : "#9fd8ff"} />
  </group>;
}
