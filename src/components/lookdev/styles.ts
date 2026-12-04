/**
 * Look-dev art directions for the Space world.
 * A — "Storybook": warm, stylized, toon-shaded, readable silhouettes (Pixar / Ghibli-adjacent).
 * B — "Dusk": atmospheric, painterly PBR, deep fog and practical lights (Journey / Alto-adjacent).
 * Everything the scene needs to restyle itself lives here, so the comparison is honest:
 * same geometry, same camera, same story beats — only the art direction changes.
 */
export type StyleId = "storybook" | "dusk";

export interface ArtDirection {
  id: StyleId;
  label: string;
  tagline: string;
  toon: boolean;
  sky: { top: string; horizon: string; bottom: string };
  fog: { color: string; near: number; far: number };
  key: { color: string; intensity: number; position: [number, number, number] };
  fill: { sky: string; ground: string; intensity: number };
  rim: { color: string; intensity: number; position: [number, number, number] };
  ground: { top: string; cliff: string; deep: string; band: string };
  building: { wall: string; trim: string; dome: string; metal: string; window: string };
  robo: { shell: string; face: string; eyes: string; accent: string };
  path: { dormant: string; awake: string };
  planet: { color: string; atmosphere: string; ring: string | null };
  bloom: { intensity: number; threshold: number };
  grain: number;
  vignette: number;
  exposure: number;
  stars: number;
}

export const STYLES: Record<StyleId, ArtDirection> = {
  storybook: {
    id: "storybook",
    label: "A · Storybook",
    tagline: "Warm, toon-shaded, playful — every shape readable at a glance.",
    toon: true,
    sky: { top: "#2a2466", horizon: "#e58f84", bottom: "#5b3a7a" },
    fog: { color: "#6b4a86", near: 18, far: 70 },
    key: { color: "#ffd9a8", intensity: 3.2, position: [-7, 9, 6] },
    fill: { sky: "#a9b8ff", ground: "#6a3d6e", intensity: 1.15 },
    rim: { color: "#ff9fcf", intensity: 2.4, position: [6, 3, -8] },
    ground: { top: "#9fd3b0", cliff: "#d08a66", deep: "#7c4a63", band: "#e9b07e" },
    building: { wall: "#f4ead6", trim: "#e07a5f", dome: "#fbf4e6", metal: "#8aa2c8", window: "#ffd36e" },
    robo: { shell: "#fff7ea", face: "#1f2346", eyes: "#7ef3ff", accent: "#ff8a6b" },
    path: { dormant: "#8c6b8f", awake: "#ffe08a" },
    planet: { color: "#f1b8c9", atmosphere: "#ffd1e6", ring: "#ffe7c2" },
    bloom: { intensity: 0.75, threshold: 0.82 },
    grain: 0,
    vignette: 0.45,
    exposure: 1.0,
    stars: 1800,
  },
  dusk: {
    id: "dusk",
    label: "B · Dusk",
    tagline: "Atmospheric, painterly, quiet — light tells the story.",
    toon: false,
    sky: { top: "#03060f", horizon: "#16324a", bottom: "#040810" },
    fog: { color: "#0b1a2a", near: 12, far: 48 },
    key: { color: "#a9c8ff", intensity: 1.6, position: [-6, 8, 4] },
    fill: { sky: "#3d6a8f", ground: "#120d14", intensity: 0.55 },
    rim: { color: "#7fd6ff", intensity: 3.0, position: [5, 4, -9] },
    ground: { top: "#7c8a8e", cliff: "#56545a", deep: "#2b2a33", band: "#6d6a70" },
    building: { wall: "#b9bcc0", trim: "#6f7884", dome: "#d5d8da", metal: "#5d6b78", window: "#ffb45c" },
    robo: { shell: "#e8edf0", face: "#0b1220", eyes: "#8fe8ff", accent: "#ffb45c" },
    path: { dormant: "#3b4652", awake: "#9fe7ff" },
    planet: { color: "#21556b", atmosphere: "#7fd6ff", ring: null },
    bloom: { intensity: 1.35, threshold: 0.55 },
    grain: 0.16,
    vignette: 0.7,
    exposure: 1.05,
    stars: 4200,
  },
};
