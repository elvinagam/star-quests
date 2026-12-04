import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fbm, smoothstep } from "../lookdev/noise";

export type IslandKind = "peak" | "plateau" | "ring";
export interface IslandSpec {
  radius: number;
  height: number;
  seed: number;
  kind: IslandKind;
  pad?: { x: number; z: number; r: number; h: number }; // flattened building pad (local coords)
}

/** Height (local coords) of an island at (x, z). Anything beyond the shore sinks below the sea. */
export function islandHeight(spec: IslandSpec, x: number, z: number) {
  const { radius: R, height: H, seed } = spec;
  const warp = 1 + 0.2 * fbm(x * 0.035 + seed, seed * 0.5, z * 0.035 - seed, 3);
  const d = (Math.hypot(x, z) / R) * warp;
  const detail = fbm(x * 0.09 + seed, 2.3, z * 0.09 + seed, 5);
  let h: number;
  if (spec.kind === "peak") {
    const cliff = smoothstep(1.02, 0.8, d);
    const dome = Math.pow(Math.max(0, 1 - d), 1.25);
    h = H * (0.42 * cliff + 0.58 * dome) + H * 0.16 * detail * smoothstep(1.0, 0.6, d);
  } else if (spec.kind === "plateau") {
    h = H * smoothstep(1.06, 0.8, d) - 1.2 * smoothstep(0.96, 1.1, d) + 0.6 * detail * smoothstep(1, 0.8, d);
  } else {
    const ring = Math.abs(d - 0.8);
    h = H * smoothstep(0.26, 0.03, ring) + 1.2 * detail * smoothstep(0.26, 0.05, ring) - 1.8 * smoothstep(0.7, 0.2, d) - 1.5 * smoothstep(0.95, 1.15, d);
  }
  if (spec.pad) {
    const k = smoothstep(spec.pad.r * 1.6, spec.pad.r, Math.hypot(x - spec.pad.x, z - spec.pad.z));
    h = THREE.MathUtils.lerp(h, spec.pad.h, k);
  }
  return d > 1.08 ? Math.min(h, -2) - 6 * smoothstep(1.08, 1.3, d) : h;
}

export function buildIslandGeometry(spec: IslandSpec, segments: number) {
  const size = spec.radius * 2.5;
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, islandHeight(spec, pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const uvs = new Float32Array(pos.count * 2);
  const sand = new THREE.Color("#8d826c"), rock = new THREE.Color("#77736c"), moss = new THREE.Color("#3c4a33"), dark = new THREE.Color("#2c2a28");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ny = nrm.getY(i);
    c.copy(rock).lerp(dark, 0.5 + 0.5 * fbm(x * 0.2, y * 0.3, z * 0.2, 2));
    c.lerp(moss, smoothstep(0.72, 0.9, ny) * smoothstep(1.2, 3, y));
    c.lerp(sand, smoothstep(1.6, 0.4, y) * smoothstep(0.6, 0.85, ny));
    colors.set([c.r, c.g, c.b], i * 3);
    // top-down UVs on gentle ground, wrapped-around UVs on cliffs (no smearing down steep faces)
    uvs.set(ny > 0.6 ? [x * 0.07, z * 0.07] : [Math.atan2(z, x) * spec.radius * 0.07, y * 0.07], i * 2);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/** Scatter points on gentle, dry ground — for trees. */
export function scatter(spec: IslandSpec, count: number, avoid: { x: number; z: number; r: number }[] = [], minY = 1.6) {
  const out: { x: number; y: number; z: number; s: number; r: number }[] = [];
  let tries = 0, i = 0;
  while (out.length < count && tries++ < count * 30) {
    i++;
    const a = (Math.sin(i * 12.9898 + spec.seed) * 43758.5453) % 1;
    const b = (Math.sin(i * 78.233 + spec.seed * 3) * 12345.678) % 1;
    const ang = Math.abs(a) * Math.PI * 2, rr = Math.sqrt(Math.abs(b)) * spec.radius;
    const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
    const y = islandHeight(spec, x, z);
    if (y < minY) continue;
    const slope = Math.abs(islandHeight(spec, x + 0.8, z) - y) + Math.abs(islandHeight(spec, x, z + 0.8) - y);
    if (slope > 0.9) continue;
    if (avoid.some(p => Math.hypot(x - p.x, z - p.z) < p.r)) continue;
    out.push({ x, y, z, s: 0.45 + Math.abs(Math.sin(i * 3.1)) * 0.55, r: ang * 7 });
  }
  return out;
}

/** A simple conifer: three stacked cones on a trunk. Reads as a real silhouette at night. */
export function pineGeometry() {
  const parts = [
    new THREE.CylinderGeometry(0.12, 0.18, 1.6, 6).translate(0, 0.8, 0),
    new THREE.ConeGeometry(1.25, 2.8, 8).translate(0, 2.4, 0),
    new THREE.ConeGeometry(0.95, 2.3, 8).translate(0, 3.6, 0),
    new THREE.ConeGeometry(0.6, 1.8, 8).translate(0, 4.7, 0),
  ];
  return mergeGeometries(parts.map(g => g.toNonIndexed()));
}
