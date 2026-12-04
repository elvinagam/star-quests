# 3D Experience & Interface Specification — Cinematic Universe Builders

> Revised 2026-12-03 after creative-director UX review. This replaces the early toy-diorama styling direction while retaining the four worlds, class-level pathway topology, and curriculum of the original story bible.

## Experience thesis

**A believable universe that responds to curiosity.** Star Quests should feel like a playable opening chapter of a thoughtful family adventure—not a dashboard or a tray of colorful planets. Learners aged 10–14 should feel capable, curious, unhurried, and central to the story.

## World art direction

- **Shared world language:** large separated rocky landmasses and carefully composed buildings with believable materials, geology, shadows and atmospheric scale. Forms vary by culture and purpose, but materials and lighting stay cohesive.
- **Space:** weathered observatory/research outpost, antennae, rover, landing and solar infrastructure; slate, silvery steel, amber task light, pale observatory blue.
- **Ocean:** living abyssal station, reefs and ecosystem motion; dark teal/blue/bioluminescent accents, not saturated turquoise stickers.
- **Future City:** architectural neighborhoods, coordinated transport, humane public space, green infrastructure; concrete, timber/metal, warm lighting.
- **Young Innovators:** rich workshop/studio with tools, prototypes, art and performance contributions; tactile amber/rose warmth amid shared materials.
- **Restraint:** no toylike rainbow planet spheres, emoji-first art, floating UI labels over every object, excessive bloom, or constant particles.

## First-time story: 6 cinematic beats

- **Opening:** story emerges from darkness, slow network orbit; worlds clearly separated.
- **Silence:** camera approaches Space observatory; muted equipment and dormant paths.
- **Difference:** ocean and other worlds are visible, with different needs and strengths.
- **Robo signal:** Robo introduces himself, asks for the learner's help; no claims to replace mentors.
- **Star map:** the learner can touch an old map; a responsive signal appears.
- **Agency:** camera returns to the network; choose the first Space signal or explore all worlds.

In code: `CinematicIntro.tsx` drives `UniverseNetwork.tsx` via an explicit `cinematicStep`. The sequence is **skippable**, keyboard navigable, entirely subtitled, can be paused/advanced and stops at a final choice. Optional atmospheric sound starts only after a user gesture. Target auto-play duration before final choice: approximately 40 seconds; timing is not an accessibility requirement.

## Two interaction layers

### Universe navigation (the network)

- Four separate lands, one dormant central hub. Select by 3D object **or** accessible chapter cards.
- Direct navigation to `/space`; no multi-modal progress slider or developer-only scrub controls in the child-facing experience.
- Pathways become physically active only after meaningful **class/mentor confirmed** curriculum milestones (Weeks 3, 6, 9, 12). Never infer completion from a quiz click.

### Space exploration (playable vertical slice)

- `/space` has a close-up world, a constrained orbit camera, three meaningful hotspots, and real GLB structures/PBR terrain.
- Each task: meaningful question → learner prediction/decision → feedback/evidence → reflection/journal → local world response.
- The in-session `completed` array tracks exploration practice only. It is **not** durable learner achievement or mentor verification.
- Three activities: Robo's labeled observation practice, simplified gravity comparison with assumptions shown, and test/revision of rover design.
- A quiet consequence beat follows the journal, not a confetti celebration or a victory score.

## UI hierarchy

1. Film stage: cinematic subtitles, restrained studio/logo, one prominent action or a skippable decision.
2. Universe: shared narrative heading, four chapter dossiers, space entry; clear labels and selection.
3. In-world: 3D remains dominant; small unobtrusive location nav and direct hotspots.
4. Mission: deliberate editorial typography, legible evidence, simple choices, no unnecessary debug state.
5. Reflection: private **in-session** journal choice, not an aptitude score or permanent child profile.

## Accessibility and performance

- Captions and readable text are always present; optional audio muted by default.
- Esc/skip film, pause, chapter navigation, EN/AZ language switch, keyboard hotspot navigation, pointer/touch support.
- Reduced motion: no essential information depends on a camera move or flicker; all six film beats navigable without animation.
- Avoid fast pans, camera shakes, infinite idle rotation and forced read-time camera movement.
- WebGL-unavailable fallback must leave navigation and mission interactions reachable.
- Model quality controls actually adjust DPR and shadows; mobile fallback.
- Asset source/license recorded in `docs/ASSET_CREDITS.md`. Keep model loading deterministic and optimized. External GLB assets must have a fallback.

## Final episode / future work

- At Week 12 the **Creation Path** closes the topology and the Builder's Hub appears; avoid promising competitions as mandatory or diagnosing children's talents.
- Prioritize rebuilding the three remaining worlds with consistent asset richness, then physical path animations, a richer Robo character, mentor-verified progression, and a cross-world journal.
- A scene is *not accepted* merely because it compiles. Browser visual review, device/performance tests and real learner/mentor usability sessions remain required.

## Review & rationale

See `storyline/06-experience-review-and-iteration.md` for the UX audit and what remains deliberately unfinished.
