---
name: sq-art-direction
description: Star Quests art direction — the "light is the whole design language" rules for every scene, screen, caption and animation in this repo. Use before building or changing anything visual in Star Quests (prologue, worlds, missions, map, UI, Robo), and when reviewing whether a frame is good enough to ship.
---

# Star Quests art direction

The story is about light going out and coming back. Light is therefore the design system: it is the
story, the interface, the progress bar and the emotion. Every frame should be able to work without
words; if a screenshot of any moment explains itself, the design is right.

## The one idea, applied everywhere

- **Robo is the last light.** A small companion whose own glow kept the beacon alive. His light is his
  emotion: dim when tired or sad, steady when listening, bright and quick when excited.
- **The child is a light.** The cursor or touch point is a small warm glow. Their first action in any
  scene is to bring light to something dark, ideally within the first 20 seconds.
- **The interface is made of light.** Words form out of drifting light and dissolve; progress is lamps
  coming on along the Path of Light; choices are two glows to walk toward. Avoid flat panels, cards
  and buttons over the scene. If a control is unavoidable, it is small, translucent and quiet.
- **Sound follows light** (see `sq-story-voice` and `audio-design`): silence in the dark, one instrument
  when a light returns, the full theme when a world is restored.

## Restraint rules

1. One subject per frame. If two things compete for attention, remove one or sequence them.
2. While the film plays, nothing on screen except the world and one caption line.
3. Never more than one emphasis colour in a frame (warm lamp light by default).
4. No decorative motion. Everything that moves means something (wind, breath, life, story).
5. Consistency beats detail: one asset that doesn't match the style is worse than a simpler one that does.

## Palette

| Role | Colour | Used for |
|---|---|---|
| Night | `#02050b` – `#08111f` | Sky, fog, letterbox, preroll |
| Lamp light (the accent) | `#ffc679` / `#ffb76b` | Platforms, windows, restored light, primary actions |
| Robo / signal | `#6fdcff` | Robo's eyes and core, AI/signal moments only |
| Moon | `#b4c8ff` | Key light, water glitter |
| Text | `#f6f1e7` on night | Captions and titles (never pure white) |
| Per world, restored | Space `#a8dcff`, Ocean `#19e3d0`, City `#ffc77d`, Workshop `#7fe4ff` | The world's own glow when it returns |

Dark state = desaturated, cool, almost no emissive light. Restored state = warm, full colour, life visible.
Grade between them over time; never snap.

## Type

- Captions: DM Sans 400, 17–25 px, centred, max ~16 words per line, soft blur-in, never boxed.
- Titles: Outfit 700–800, tight tracking (−0.04em), composed like film title cards; one title on screen at once.
- Eyebrows: 11 px, uppercase, 0.3em tracking, warm `#ffcf8a`.
- Target: replace the two fonts with one display face with optical sizes when we choose it.

## Motion

- The camera has weight: ease with `sine.inOut` / `power2.inOut`, slow pushes, tiny hand-held drift.
- Cut only for drama (a reveal, a new world). Otherwise transitions are part of the story: a platform
  lighting carries the camera onward.
- Robo animates with anticipation and follow-through; idle habits (looking at the sky, adjusting antenna).
- Reduced motion: same story, cuts instead of flights, no drift or shake.
- Motion lives in `film` values tweened by GSAP and read in `useFrame`; never React state per frame.

## Composition

- Rule of thirds; the subject sits on a third, looking into the frame.
- Captions live inside the lower letterbox margin, never over the subject's face.
- Keep the moon or a light source in frame for night shots; reflections in water sell realism.
- Hero shots read at phone size: test at 390 px wide.

## Realism budget (school laptops)

Night does half the work: darkness hides what we don't draw. Spend detail on light (bloom on emissive,
water reflections, fog, volumetric shafts) rather than geometry. Targets: 60 fps on a 2020 laptop on
Low, under ~25 MB per scene, under ~150 draw calls. See `threejs-performance`.

## Reference implementation

`src/components/prologue/` — `film.ts` (state + layout), `Atmosphere.tsx` (night sky, ocean),
`Worlds.tsx`, `Path.tsx`, `Robo.tsx`, `PrologueScene.tsx` (post-processing), `Prologue.tsx` (timeline + UI),
`src/app/prologue/prologue.css`.

## Review checklist (run with `sq-visual-qa` before shipping)

- [ ] Does each key frame read without its caption?
- [ ] Exactly one subject and one accent colour per frame?
- [ ] No flat UI over the scene during story moments?
- [ ] Dark vs restored states clearly different, transitions graded not snapped?
- [ ] Every asset in the same style (no stray kit models, no mismatched fidelity)?
- [ ] Captions readable at phone width, inside the letterbox?
- [ ] Reduced-motion path works?
