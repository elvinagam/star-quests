"use client";
import { createContext, useContext } from "react";
import * as THREE from "three";
import type { ArtDirection } from "./styles";

/**
 * Animated values are plain mutable numbers tweened by GSAP and read inside useFrame.
 * This keeps choreography off React's render path: 60fps motion, zero re-renders.
 */
export interface Motion {
  awake: number;      // 0 dormant → 1 observatory fully awake
  path: number;       // 0 → 1 Sky Path stones rise in sequence
  wave: number;       // Robo greeting gesture
  arrival: number;    // camera progress along the arrival curve (0..1)
  directing: boolean; // true while a timeline owns the camera
}
export const createMotion = (): Motion => ({ awake: 0, path: 0, wave: 0, arrival: 1, directing: false });

export interface SceneCtx {
  motion: Motion;
  art: ArtDirection;
  high: boolean;
  reducedMotion: boolean;
  gradientMap: THREE.Texture | null;
}
export const SceneContext = createContext<SceneCtx | null>(null);
export function useScene() {
  const ctx = useContext(SceneContext);
  if (!ctx) throw new Error("useScene outside SceneContext");
  return ctx;
}

/** Three-step toon ramp. Nearest filtering gives the crisp cel bands. */
export function makeToonRamp() {
  const data = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/** One material factory so every object restyles consistently between art directions. */
export function surface(
  ctx: Pick<SceneCtx, "art" | "gradientMap">,
  color: string,
  opts: { metal?: number; rough?: number; emissive?: string; emissiveIntensity?: number; vertexColors?: boolean } = {}
): THREE.Material {
  if (ctx.art.toon) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: ctx.gradientMap ?? undefined,
      emissive: opts.emissive ?? "#000000",
      emissiveIntensity: opts.emissiveIntensity ?? 1,
      vertexColors: opts.vertexColors ?? false,
    });
  }
  return new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metal ?? 0.1,
    roughness: opts.rough ?? 0.75,
    emissive: opts.emissive ?? "#000000",
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    vertexColors: opts.vertexColors ?? false,
  });
}
