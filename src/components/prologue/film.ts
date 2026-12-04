"use client";
import * as THREE from "three";

/**
 * The film's shared, mutable state. GSAP tweens these numbers; scene components read them
 * every frame. Nothing here triggers React renders, so choreography stays at full frame rate.
 */
export interface Film {
  cam: { pos: THREE.Vector3; target: THREE.Vector3; fov: number };
  lights: { space: number; ocean: number; city: number; invent: number }; // 0 dark → 1 alive
  path: number;        // how many platforms are lit (0..12, fractional = fading in)
  invite: number;      // 0..1 pulse on the first stretch of path at the end
  robo: { power: number; yaw: number; action: string; actionId: number };
  flicker: number;     // 0..1 — broken-light flicker strength during the tour
}

export function createFilm(): Film {
  return {
    cam: { pos: new THREE.Vector3(30, 160, 140), target: new THREE.Vector3(-10, 200, -300), fov: 35 },
    lights: { space: 1, ocean: 1, city: 1, invent: 1 },
    path: 12,
    invite: 0,
    robo: { power: 0, yaw: 0.78, action: "Sitting", actionId: 0 },
    flicker: 0,
  };
}

/* ------------------------------------------------------------------ */
/* World layout (metres). Ocean surface is y = 0.                       */
/* ------------------------------------------------------------------ */
export const WORLDS = {
  space: { center: new THREE.Vector3(-45, 0, 0), radius: 34 },
  ocean: { center: new THREE.Vector3(62, 0, -40), radius: 30 },
  city: { center: new THREE.Vector3(-24, 0, -112), radius: 34 },
  invent: { center: new THREE.Vector3(118, 0, -150), radius: 28 },
} as const;

export const MOON_POS = new THREE.Vector3(-420, 190, -760);

const PATH_WAYPOINTS = [
  [-5, 21], [12, 6], [24, -14], [24, -38], [18, -62], [14, -86],
  [22, -108], [40, -124], [58, -136], [72, -146], [86, -152],
].map(([x, z]) => new THREE.Vector3(x, 0, z));

export const PATH_CURVE = new THREE.CatmullRomCurve3(PATH_WAYPOINTS, false, "centripetal");
export const PLATFORM_Y = 2.6;
export const PLATFORMS: THREE.Vector3[] = Array.from({ length: 12 }, (_, i) => {
  const p = PATH_CURVE.getPointAt(i / 11);
  return new THREE.Vector3(p.x, PLATFORM_Y, p.z);
});
export const ROBO_SPOT = PLATFORMS[0].clone().setY(PLATFORM_Y + 0.18);

/** Brightness of platform i given film.path (platform 0 keeps a faint pilot light). */
export function platformLight(film: Film, i: number) {
  return THREE.MathUtils.clamp(film.path - i, 0, 1);
}

/** Deterministic flicker for broken lights. */
export function flickerAt(t: number, seed: number) {
  const s = Math.sin(t * 13.1 + seed * 7.7) * Math.sin(t * 3.7 + seed * 1.3) * Math.sin(t * 29.3 + seed);
  return s > 0.35 ? 1 : 0.12;
}
