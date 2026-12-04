"use client";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fbm, smoothstep } from "./noise";
import { surface, useScene } from "./motion";

/* ------------------------------------------------------------------ */
/* Terrain math — shared by the mesh and by prop placement.            */
/* ------------------------------------------------------------------ */
export const ISLAND_R = 3.1;
const DEPTH = 3.4;

function edgeRadius(theta: number, seed: number) {
  return ISLAND_R * (1 + 0.16 * fbm(Math.cos(theta) * 1.4 + seed, seed * 0.3, Math.sin(theta) * 1.4 + seed, 3));
}

/** Height of the island's top surface at (x, z). Flat build plateau in the middle, hills and lip near the rim. */
export function topHeight(x: number, z: number, seed = 0) {
  const rho = Math.hypot(x, z);
  const e = rho / edgeRadius(Math.atan2(z, x), seed);
  const plateau = 0.04 * fbm(x * 0.9 + seed, 3.1, z * 0.9, 3);
  const hills = 0.42 * Math.max(0, fbm(x * 0.55 + seed, 1.7, z * 0.55 - seed, 4)) * smoothstep(0.42, 0.85, e);
  const lip = -0.55 * Math.pow(smoothstep(0.8, 1.0, e), 2);
  return plateau + hills + lip;
}
export const onTop = (x: number, z: number, lift = 0): [number, number, number] => [x, topHeight(x, z) + lift, z];

export function buildIsland(detail: number, seed: number, palette: { top: string; cliff: string; deep: string; band: string }) {
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute("uv");
  geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-5);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const theta = Math.atan2(p.z, p.x);
    const er = edgeRadius(theta, seed);
    if (p.y >= 0) {
      const rho = er * Math.sqrt(Math.max(0, 1 - p.y * p.y));
      const x = Math.cos(theta) * rho, z = Math.sin(theta) * rho;
      pos.setXYZ(i, x, topHeight(x, z, seed), z);
    } else {
      const d = -p.y;
      const rimY = topHeight(Math.cos(theta) * er, Math.sin(theta) * er, seed);
      const n = fbm(p.x * 2.6 + seed, p.y * 2.6, p.z * 2.6, 4);
      const taper = Math.pow(1 - d, 1.05) * (1 + 0.28 * n * smoothstep(0, 0.2, d));
      const y = rimY - DEPTH * Math.pow(d, 1.25) * (1 + 0.35 * fbm(p.x * 1.7, p.y * 1.7 + seed, p.z * 1.7, 3));
      const strata = 1 + 0.045 * Math.sin(y * 9 + theta * 2) * smoothstep(0.02, 0.25, d);
      const r = er * taper * strata;
      pos.setXYZ(i, Math.cos(theta) * r, y, Math.sin(theta) * r);
    }
  }
  geo.computeVertexNormals();

  // Vertex colour: meadow/regolith on top, banded strata on cliffs, dark roots below.
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const uvs = new Float32Array(pos.count * 2);
  const cTop = new THREE.Color(palette.top), cCliff = new THREE.Color(palette.cliff);
  const cDeep = new THREE.Color(palette.deep), cBand = new THREE.Color(palette.band);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ny = nrm.getY(i);
    const band = 0.5 + 0.5 * Math.sin(y * 7.5 + fbm(x, y, z, 2) * 3);
    c.copy(cCliff).lerp(cBand, band * 0.55);
    c.lerp(cDeep, smoothstep(-0.4, -2.6, y));
    const grass = smoothstep(0.5, 0.78, ny) * smoothstep(-0.45, -0.1, y);
    c.lerp(cTop, grass);
    const speck = 1 + 0.08 * fbm(x * 6, y * 6, z * 6, 2);
    colors.set([c.r * speck, c.g * speck, c.b * speck], i * 3);
    const theta = Math.atan2(z, x);
    uvs.set(ny > 0.6 ? [x * 0.45, z * 0.45] : [theta * 1.6, y * 0.45], i * 2);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/* ------------------------------------------------------------------ */
export function Island() {
  const ctx = useScene();
  const { art, high } = ctx;
  const geo = useMemo(() => buildIsland(high ? 56 : 30, 0, art.ground), [high, art.ground]);
  const [diff, nor, rough] = useTexture([
    "/textures/rock_ground_02_diff_1k.jpg",
    "/textures/rock_ground_02_nor_gl_1k.jpg",
    "/textures/rock_ground_02_rough_1k.jpg",
  ]);
  const material = useMemo(() => {
    if (art.toon) return surface(ctx, "#ffffff", { vertexColors: true });
    for (const t of [diff, nor, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
    diff.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      vertexColors: true, map: diff, normalMap: nor, roughnessMap: rough,
      normalScale: new THREE.Vector2(0.9, 0.9), roughness: 1, metalness: 0,
    });
  }, [art, ctx, diff, nor, rough]);
  return <mesh geometry={geo} material={material} castShadow receiveShadow />;
}

/* Small shared rock geometry for path stones and orbiting debris. */
function rockGeometry(seed: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 2);
  g.deleteAttribute("uv"); g.deleteAttribute("normal");
  g = mergeVertices(g);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + 0.32 * fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 3);
    pos.setXYZ(i, v.x * k, v.y * k * (v.y > 0 ? 0.35 : 0.9), v.z * k);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * Sky Path — the dormant bridge toward the Ocean world. Stones drift loose and dim;
 * when the class reaches the milestone they rise into a line and glow, one by one.
 */
export function SkyPath() {
  const ctx = useScene();
  const { art, motion, reducedMotion } = ctx;
  const geo = useMemo(() => rockGeometry(3), []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.7, -0.35, -2.1), new THREE.Vector3(5.0, -0.05, -4.3),
    new THREE.Vector3(8.0, 0.5, -7.0), new THREE.Vector3(11.4, 1.1, -10.0),
    new THREE.Vector3(14.4, 1.8, -12.6),
  ]), []);
  const N = 11;
  const stones = useMemo(() => Array.from({ length: N }, (_, i) => {
    const t = (i + 0.5) / N;
    const p = curve.getPoint(t);
    return {
      line: p, size: 0.3 - t * 0.12,
      loose: new THREE.Vector3(p.x + Math.sin(i * 7.1) * 0.6, p.y - 1.4 - Math.cos(i * 3.3) * 0.7, p.z + Math.cos(i * 5.3) * 0.6),
      spin: new THREE.Euler(Math.sin(i) * 0.9, i, Math.cos(i * 2) * 0.8),
    };
  }), [curve]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const glowMats = useMemo(() => stones.map(() => new THREE.MeshBasicMaterial({ color: art.path.awake, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })), [stones, art.path.awake]);
  const stoneMat = useMemo(() => surface(ctx, art.path.dormant, { rough: 0.95, emissive: art.path.awake, emissiveIntensity: 0 }), [ctx, art]);
  const mats = useMemo(() => stones.map(() => stoneMat.clone()), [stones, stoneMat]);
  const tmp = new THREE.Vector3();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    stones.forEach((s, i) => {
      const g = refs.current[i];
      if (!g) return;
      const local = smoothstep(i / N * 0.75, i / N * 0.75 + 0.25, motion.path);
      tmp.copy(s.loose).lerp(s.line, local);
      const bob = reducedMotion ? 0 : Math.sin(t * 0.6 + i * 1.3) * (0.12 * (1 - local) + 0.03);
      g.position.set(tmp.x, tmp.y + bob, tmp.z);
      g.rotation.set(s.spin.x * (1 - local), s.spin.y + (reducedMotion ? 0 : t * 0.05 * (1 - local)), s.spin.z * (1 - local));
      const m = mats[i] as THREE.MeshStandardMaterial;
      m.emissiveIntensity = local * (art.toon ? 0.18 : 0.3);
      glowMats[i].opacity = local * (0.32 + 0.14 * Math.sin(t * 2 + i));
    });
  });
  return <group>
    {stones.map((s, i) => (
      <group key={i} ref={el => { refs.current[i] = el; }}>
        <mesh geometry={geo} material={mats[i]} scale={s.size} castShadow receiveShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, s.size * 0.36, 0]} material={glowMats[i]}>
          <circleGeometry args={[s.size * 0.75, 24]} />
        </mesh>
      </group>
    ))}
  </group>;
}

/** Slow ring of debris around the island — scale and parallax for free. */
export function Debris() {
  const ctx = useScene();
  const { art, reducedMotion, high } = ctx;
  const count = high ? 46 : 22;
  const geo = useMemo(() => rockGeometry(9), []);
  const mat = useMemo(() => surface(ctx, art.ground.cliff, { rough: 1 }), [ctx, art]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({
    a: (i / count) * Math.PI * 2 + Math.sin(i * 12.9) * 0.3,
    r: 5.2 + Math.sin(i * 4.1) * 1.6,
    y: -1.6 + Math.cos(i * 2.7) * 1.4,
    s: 0.04 + Math.abs(Math.sin(i * 9.7)) * 0.1,
  })), [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => { if (ref.current) ref.current.count = count; }, [count]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = reducedMotion ? 0 : clock.elapsedTime * 0.025;
    seeds.forEach((s, i) => {
      const a = s.a + t * (1 + (i % 3) * 0.3);
      dummy.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 8 + i) * 0.08, Math.sin(a) * s.r);
      dummy.rotation.set(i, a * 2, i * 0.5);
      dummy.scale.setScalar(s.s);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} castShadow />;
}

/** The three other worlds, far and quiet — the reason the path exists. */
export function DistantWorlds() {
  const ctx = useScene();
  const { art, reducedMotion } = ctx;
  const worlds = useMemo(() => [
    { pos: [16, 2.2, -14] as const, tint: "#3fb7c9", seed: 11, scale: 0.42 },  // Ocean — where the Sky Path points
    { pos: [-17, 4.5, -20] as const, tint: "#f0b35e", seed: 23, scale: 0.36 }, // Future City
    { pos: [-6, -5.5, -26] as const, tint: "#e88aa8", seed: 37, scale: 0.32 }, // Young Innovators
  ], []);
  const geos = useMemo(() => worlds.map(w => buildIsland(14, w.seed, {
    top: w.tint, cliff: art.ground.deep, deep: art.ground.deep, band: art.ground.cliff,
  })), [worlds, art]);
  const mats = useMemo(() => worlds.map(w => surface(ctx, "#ffffff", { vertexColors: true, emissive: w.tint, emissiveIntensity: art.toon ? 0.08 : 0.05 })), [worlds, ctx, art]);
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    refs.current.forEach((m, i) => { if (m) m.position.y = worlds[i].pos[1] + Math.sin(clock.elapsedTime * 0.25 + i * 2) * 0.25; });
  });
  return <group>
    {worlds.map((w, i) => (
      <group key={i}>
        <mesh ref={el => { refs.current[i] = el; }} geometry={geos[i]} material={mats[i]} position={[...w.pos]} scale={w.scale} />
        <pointLight position={[w.pos[0], w.pos[1] + 1.2, w.pos[2]]} color={w.tint} intensity={art.toon ? 6 : 10} distance={7} />
      </group>
    ))}
  </group>;
}
