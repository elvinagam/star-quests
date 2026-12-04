"use client";
import { Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { flickerAt, WORLDS, type Film } from "./film";
import { buildIslandGeometry, islandHeight, pineGeometry, scatter, type IslandSpec } from "./terrain";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */
function useRockMaterial(tint = "#ffffff") {
  const [diff, nor, rough] = useTexture([
    "/textures/rock_ground_02_diff_1k.jpg",
    "/textures/rock_ground_02_nor_gl_1k.jpg",
    "/textures/rock_ground_02_rough_1k.jpg",
  ]);
  return useMemo(() => {
    for (const t of [diff, nor, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; }
    diff.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ color: tint, vertexColors: true, map: diff, normalMap: nor, roughnessMap: rough, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 1, metalness: 0 });
  }, [diff, nor, rough, tint]);
}

const PINE = typeof window === "undefined" ? null : pineGeometry();
const pineMat = new THREE.MeshStandardMaterial({ color: "#1d2b20", roughness: 0.95 });

function Island({ spec, high, trees, avoid, treeScale = 1 }: {
  spec: IslandSpec; high: boolean; trees: number; avoid?: { x: number; z: number; r: number }[]; treeScale?: number;
}) {
  const geo = useMemo(() => buildIslandGeometry(spec, high ? 200 : 120), [spec, high]);
  const mat = useRockMaterial();
  const spots = useMemo(() => scatter(spec, high ? trees : Math.round(trees * 0.5), avoid), [spec, high, trees, avoid]);
  const inst = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = inst.current; if (!m) return;
    const o = new THREE.Object3D();
    spots.forEach((p, i) => {
      o.position.set(p.x, p.y - 0.2, p.z); o.rotation.set(0, p.r, 0); o.scale.setScalar(p.s * treeScale);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.count = spots.length; m.instanceMatrix.needsUpdate = true;
  }, [spots, treeScale]);
  return <>
    <mesh geometry={geo} material={mat} receiveShadow />
    {PINE && <instancedMesh ref={inst} args={[PINE, pineMat, Math.max(1, spots.length)]} frustumCulled={false} />}
  </>;
}

function glow(color: string) {
  return new THREE.MeshStandardMaterial({ color: "#111111", emissive: color, emissiveIntensity: 0, roughness: 0.4 });
}

/* ------------------------------------------------------------------ */
/* SPACE — the observatory on the cliffs                               */
/* ------------------------------------------------------------------ */
const SPACE_SPEC: IslandSpec = { radius: 34, height: 24, seed: 1.3, kind: "peak", pad: { x: 0, z: 0, r: 7.5, h: 22.5 } };

export function SpaceWorld({ film, high }: { film: Film; high: boolean }) {
  const c = WORLDS.space.center;
  const padY = islandHeight(SPACE_SPEC, 0, 0);
  const m = useMemo(() => ({
    concrete: new THREE.MeshStandardMaterial({ color: "#b4b1aa", roughness: 0.85 }),
    dome: new THREE.MeshStandardMaterial({ color: "#dfe3e7", metalness: 0.45, roughness: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: "#14171d", metalness: 0.6, roughness: 0.4 }),
    window: glow("#ffb661"), lens: glow("#9fe7ff"), lamp: glow("#ffc27a"), beacon: glow("#ff4a3d"),
    beam: new THREE.MeshBasicMaterial({ color: "#a8dcff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }),
  }), []);
  const lampSpots = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([[5, 5], [12, 11], [19, 15], [25, 18], [30, 20]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
    return Array.from({ length: 16 }, (_, i) => { const p = curve.getPointAt(i / 15); return new THREE.Vector3(p.x, islandHeight(SPACE_SPEC, p.x, p.z), p.z); });
  }, []);
  const dome = useRef<THREE.Group>(null);
  const warm = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, L = film.lights.space;
    const f = film.flicker > 0 ? THREE.MathUtils.lerp(1, flickerAt(t, 1), film.flicker) : 1;
    m.window.emissiveIntensity = 0.02 + L * 3.2 * f;
    m.lamp.emissiveIntensity = 0.02 + L * 4 * f;
    m.lens.emissiveIntensity = L * 4;
    m.beam.opacity = THREE.MathUtils.smoothstep(L, 0.85, 1) * 0.11 * (0.85 + 0.15 * Math.sin(t * 1.3));
    m.beacon.emissiveIntensity = (Math.sin(t * 2.6) > 0.7 ? 6 : 0.1) * Math.max(L, 0.15);
    if (warm.current) warm.current.intensity = L * 60 * f;
    if (dome.current) dome.current.rotation.y = -0.4 + Math.sin(t * 0.05) * 0.1;
  });
  return <group position={c}>
    <Island spec={SPACE_SPEC} high={high} trees={420} avoid={[{ x: 0, z: 0, r: 9 }]} />
    <group position={[0, padY, 0]}>
      <mesh material={m.concrete} position={[0, 2.3, 0]}><cylinderGeometry args={[5.6, 6.1, 4.6, 64]} /></mesh>
      <mesh material={m.concrete} position={[0, 0.2, 0]}><cylinderGeometry args={[8, 8.4, 0.6, 64]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} rotation={[0, (i / 12) * Math.PI * 2, 0]}>
          <mesh material={m.window} position={[0, 3, 5.62]}><boxGeometry args={[0.7, 0.9, 0.1]} /></mesh>
        </group>
      ))}
      <group ref={dome} position={[0, 4.6, 0]}>
        <mesh material={m.dome}><sphereGeometry args={[5.7, 64, 32, 0.28, Math.PI - 0.28, 0, Math.PI / 2]} /></mesh>
        <mesh material={m.dome}><sphereGeometry args={[5.7, 64, 32, Math.PI, Math.PI - 0.28, 0, Math.PI / 2]} /></mesh>
        <group rotation={[0, 0, 0.75]} position={[0, 0.8, 0]}>
          <mesh material={m.dark} position={[0, 3.4, 0]}><cylinderGeometry args={[0.8, 1.05, 7, 32]} /></mesh>
          <mesh material={m.lens} position={[0, 6.92, 0]}><cylinderGeometry args={[0.78, 0.78, 0.06, 32]} /></mesh>
          <mesh material={m.beam} position={[0, 46, 0]}><cylinderGeometry args={[7, 0.75, 78, 32, 1, true]} /></mesh>
        </group>
      </group>
      <group position={[6.6, 0, -4]}>
        <mesh material={m.dark} position={[0, 5, 0]}><cylinderGeometry args={[0.18, 0.28, 10, 8]} /></mesh>
        <mesh material={m.dome} position={[0, 10.4, 0]} rotation={[0.9, 0.6, 0]}><sphereGeometry args={[2, 32, 16, 0, Math.PI * 2, 0, 0.9]} /></mesh>
        <mesh material={m.beacon} position={[0, 11.6, 0]}><sphereGeometry args={[0.22, 12, 12]} /></mesh>
      </group>
      <pointLight ref={warm} position={[6, 3, 6]} color="#ffb070" distance={40} decay={2} intensity={0} />
    </group>
    {lampSpots.map((p, i) => (
      <group key={i} position={p}>
        <mesh material={m.dark} position={[0, 0.7, 0]}><cylinderGeometry args={[0.05, 0.07, 1.4, 6]} /></mesh>
        <mesh material={m.lamp} position={[0, 1.45, 0]}><sphereGeometry args={[0.16, 10, 10]} /></mesh>
      </group>
    ))}
  </group>;
}

/* ------------------------------------------------------------------ */
/* OCEAN — the atoll and its fading reef                               */
/* ------------------------------------------------------------------ */
const OCEAN_SPEC: IslandSpec = { radius: 30, height: 3.2, seed: 4.2, kind: "ring" };
const reefFrag = /* glsl */`
uniform float time; uniform float glow; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = (vUv - 0.5) * 18.0;
  float r = length(vUv - 0.5) * 2.0;
  float reef = n(p * 0.9) * 0.6 + n(p * 2.3 + 4.0) * 0.4;
  float caustic = pow(abs(sin(p.x * 1.3 + time * 0.8 + n(p + time * 0.2) * 3.0) * sin(p.y * 1.1 - time * 0.6)), 6.0);
  vec3 deep = vec3(0.005, 0.03, 0.045);
  vec3 lagoon = vec3(0.02, 0.42, 0.46);
  vec3 coral = vec3(0.2, 1.0, 0.85);
  float g = glow * (0.25 + 0.75 * smoothstep(0.45, 0.8, reef));
  vec3 col = mix(deep, lagoon, glow * 0.55) + coral * g * 0.9 + vec3(0.6, 1.0, 0.95) * caustic * glow * 0.35;
  col *= smoothstep(1.0, 0.75, r);
  gl_FragColor = vec4(col, 1.0);
}`;

export function OceanWorld({ film, high }: { film: Film; high: boolean }) {
  const c = WORLDS.ocean.center;
  const reef = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, glow: { value: 1 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: reefFrag, toneMapped: false,
  }), []);
  const buoy = useMemo(() => glow("#6ff3ff"), []);
  const hut = useMemo(() => glow("#ffbd73"), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a3b2e", roughness: 0.9 }), []);
  const buoys = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 30 * 0.6, 0.4, Math.sin(a) * 30 * 0.6);
  }), []);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, L = film.lights.ocean;
    const f = film.flicker > 0 ? THREE.MathUtils.lerp(1, flickerAt(t, 2), film.flicker) : 1;
    reef.uniforms.time.value += dt;
    reef.uniforms.glow.value = 0.04 + L * f;
    buoy.emissiveIntensity = 0.05 + L * 3.5 * f;
    hut.emissiveIntensity = 0.03 + L * 3;
  });
  return <group position={c}>
    <Island spec={OCEAN_SPEC} high={high} trees={150} treeScale={0.75} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]} material={reef}><circleGeometry args={[30 * 0.68, 96]} /></mesh>
    {buoys.map((p, i) => <mesh key={i} position={p} material={buoy}><sphereGeometry args={[0.28, 12, 12]} /></mesh>)}
    <group position={[-20, 1.4, 14]} rotation={[0, 0.8, 0]}>
      <mesh material={wood} position={[0, 0.9, 0]}><boxGeometry args={[4, 1.8, 3]} /></mesh>
      <mesh material={wood} position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[2.3, 2.3, 3.2]} /></mesh>
      <mesh material={hut} position={[0, 1, 1.52]}><boxGeometry args={[0.9, 0.6, 0.05]} /></mesh>
      <mesh material={wood} position={[0, -0.4, 6]}><boxGeometry args={[1.2, 0.15, 9]} /></mesh>
    </group>
  </group>;
}

/* ------------------------------------------------------------------ */
/* FUTURE CITY — towers whose systems stopped talking                  */
/* ------------------------------------------------------------------ */
const CITY_SPEC: IslandSpec = { radius: 34, height: 5, seed: 7.7, kind: "plateau" };

function windowTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let y = 4; y < 128; y += 8) for (let x = 3; x < 64; x += 8) {
    const r = rnd();
    if (r < 0.62) continue;
    g.fillStyle = r > 0.9 ? "#bfe3ff" : r > 0.75 ? "#ffe3b3" : "#ffc77d";
    g.fillRect(x + 1, y + 1, 4, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter;
  return t;
}

export function CityWorld({ film, high }: { film: Film; high: boolean }) {
  const c = WORLDS.city.center;
  const towers = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; cls: number }[] = [];
    let i = 0;
    for (let gx = -4; gx <= 4; gx++) for (let gz = -4; gz <= 4; gz++) {
      i++;
      const jx = Math.sin(i * 12.3) * 1.6, jz = Math.cos(i * 7.1) * 1.6;
      const x = gx * 6.4 + jx, z = gz * 6.4 + jz;
      const r = Math.hypot(x, z) / 34;
      if (r > 0.78 || Math.abs(Math.sin(i * 3.3)) < 0.18) continue;
      const tall = Math.max(0, 1 - r) * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7)));
      out.push({ x, z, w: 3 + Math.abs(Math.sin(i)) * 2.4, d: 3 + Math.abs(Math.cos(i * 2)) * 2.4, cls: Math.min(5, Math.floor(tall * 6.5)) });
    }
    return out;
  }, []);
  const HEIGHTS = [7, 11, 16, 22, 30, 40];
  const classes = useMemo(() => HEIGHTS.map((h, k) => {
    const tex = windowTexture(11 + k * 97);
    tex.repeat.set(0.8, h / 40);
    return {
      h, geo: new THREE.BoxGeometry(1, h, 1).translate(0, h / 2, 0),
      mat: new THREE.MeshStandardMaterial({ color: "#2a313c", metalness: 0.7, roughness: 0.3, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0 }),
      items: towers.filter(t => t.cls === k),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [towers]);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const baseY = islandHeight(CITY_SPEC, 0, 0);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    classes.forEach((cl, k) => {
      const m = refs.current[k]; if (!m) return;
      cl.items.forEach((t, i) => { o.position.set(t.x, baseY - 0.3, t.z); o.scale.set(t.w, 1, t.d); o.rotation.set(0, 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
      m.count = cl.items.length; m.instanceMatrix.needsUpdate = true;
    });
  }, [classes, baseY]);
  const aircraft = useMemo(() => glow("#ff3b30"), []);
  const street = useMemo(() => glow("#ffb24d"), []);
  const tallest = useMemo(() => towers.filter(t => t.cls >= 4), [towers]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, L = film.lights.city;
    classes.forEach((cl, k) => {
      const f = film.flicker > 0 ? THREE.MathUtils.lerp(1, flickerAt(t, 5 + k), film.flicker) : 1;
      cl.mat.emissiveIntensity = 0.015 + L * 2.2 * f;
    });
    aircraft.emissiveIntensity = Math.sin(t * 2.1) > 0.6 ? 5 : 0.2;
    street.emissiveIntensity = 0.02 + L * 2.5;
  });
  return <group position={c}>
    <Island spec={CITY_SPEC} high={high} trees={60} avoid={[{ x: 0, z: 0, r: 28 }]} />
    {classes.map((cl, k) => (
      <instancedMesh key={k} ref={el => { refs.current[k] = el; }} args={[cl.geo, cl.mat, Math.max(1, cl.items.length)]} frustumCulled={false} />
    ))}
    {tallest.map((t, i) => <mesh key={i} position={[t.x, baseY + HEIGHTS[t.cls] + 0.2, t.z]} material={aircraft}><sphereGeometry args={[0.3, 8, 8]} /></mesh>)}
    {[-12.8, 0, 12.8].map((v, i) => <group key={i}>
      <mesh material={street} position={[v + 3.2, baseY + 0.05, 0]}><boxGeometry args={[0.35, 0.08, 50]} /></mesh>
      <mesh material={street} position={[0, baseY + 0.05, v + 3.2]}><boxGeometry args={[50, 0.08, 0.35]} /></mesh>
    </group>)}
  </group>;
}

/* ------------------------------------------------------------------ */
/* INNOVATION — the silent workshop and its unfinished invention       */
/* ------------------------------------------------------------------ */
const INVENT_SPEC: IslandSpec = { radius: 28, height: 8, seed: 9.1, kind: "plateau" };

export function InventionWorld({ film, high }: { film: Film; high: boolean }) {
  const c = WORLDS.invent.center;
  const y0 = islandHeight(INVENT_SPEC, 0, 0);
  const m = useMemo(() => ({
    steel: new THREE.MeshStandardMaterial({ color: "#7d858f", metalness: 0.8, roughness: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: "#2a2e35", metalness: 0.6, roughness: 0.5 }),
    door: glow("#ffb56b"), core: glow("#7fe4ff"), work: glow("#ffd59a"), tip: glow("#ff4a3d"),
  }), []);
  const sparks = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, L = film.lights.invent;
    const f = film.flicker > 0 ? THREE.MathUtils.lerp(1, flickerAt(t, 9), film.flicker) : 1;
    m.door.emissiveIntensity = 0.03 + L * 2.6 * f;
    m.work.emissiveIntensity = 0.03 + L * 4 * f;
    m.core.emissiveIntensity = L * 5 * (0.8 + 0.2 * Math.sin(t * 3));
    m.tip.emissiveIntensity = Math.sin(t * 1.9) > 0.65 ? 5 : 0.15;
    if (sparks.current) sparks.current.visible = L > 0.3;
  });
  return <group position={c}>
    <Island spec={INVENT_SPEC} high={high} trees={110} avoid={[{ x: 0, z: 0, r: 20 }]} />
    <group position={[0, y0, 0]}>
      {/* hangar */}
      <group position={[-8, 0, 6]} rotation={[0, 0.5, 0]}>
        <mesh material={m.steel} rotation={[Math.PI / 2, 0, Math.PI / 2]}><cylinderGeometry args={[7, 7, 18, 40, 1, false, 0, Math.PI]} /></mesh>
        <mesh material={m.door} position={[9.05, 2.6, 0]}><boxGeometry args={[0.1, 5.2, 6]} /></mesh>
      </group>
      {/* the unfinished invention: a great ring, three-quarters built */}
      <group position={[7, 12, -5]} rotation={[0, -0.6, 0]}>
        <mesh material={m.steel}><torusGeometry args={[10, 0.95, 20, 120, Math.PI * 1.5]} /></mesh>
        <mesh material={m.core}><torusGeometry args={[10, 0.32, 12, 80, Math.PI * 0.6]} /></mesh>
        <mesh material={m.dark} position={[0, -11, 0]}><boxGeometry args={[3, 2, 3]} /></mesh>
        <group ref={sparks}><Sparkles count={40} scale={[4, 4, 4]} position={[0, 10, 0]} size={4} speed={1.2} color="#ffd08a" /></group>
      </group>
      {/* crane */}
      <group position={[16, 0, 8]}>
        <mesh material={m.dark} position={[0, 12, 0]}><boxGeometry args={[0.9, 24, 0.9]} /></mesh>
        <mesh material={m.dark} position={[-6, 23.5, 0]}><boxGeometry args={[18, 0.8, 0.8]} /></mesh>
        <mesh material={m.tip} position={[-15, 23.5, 0]}><sphereGeometry args={[0.3, 8, 8]} /></mesh>
      </group>
      {[[-2, 14], [12, 12], [4, -16], [-14, -6], [18, -8]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh material={m.dark} position={[0, 2.5, 0]}><cylinderGeometry args={[0.08, 0.1, 5, 6]} /></mesh>
          <mesh material={m.work} position={[0, 5.1, 0]}><boxGeometry args={[0.8, 0.3, 0.5]} /></mesh>
        </group>
      ))}
    </group>
  </group>;
}
