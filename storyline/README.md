# Star Quests — Universe Builders

**Season 1:** 12 weeks · Ages 10–14 · EN/AZ · Draft v0.1 (2026-12-03)

## Vision

One shared adventure, many individual journeys. Four separated floating worlds slowly come alive and connect through pathways as children observe, experiment, create and collaborate.

The first 3 months are about **exploring interests**, not sorting students into fixed disciplines. Months 4–6 develop learner-selected projects; months 7–9 support exhibitions and suitable competitions. Do **not** reveal or promise the entire later journey in Season 1.

## Canon decisions

- Four **separate** floating worlds, not one island.
- Progress makes each world increasingly alive, then unlocks luminous paths linking the worlds.
- Child-facing story: **Universe Builders** — restore the Discovery Network through shared discoveries and creations.
- Robo is a warm, fallible guide; the real mentor remains central.
- Within every world, offer scientific, artistic, design, collaboration and communication choices.
- Season ends with a connected universe and a new **Builder's Hub** — a satisfying conclusion with a subtle invitation to create more.

## Design files

- [Story bible](01-story-bible.md)
- [12-week season map](02-season-map.md)
- [Pathways and progression](03-pathways-and-progress.md)
- [3D UX and implementation specification](04-3d-ux-spec.md)
- [Passion discovery and next chapters](05-learner-discovery.md)
- [Experience review, narrative UX audit, and open quality gates](06-experience-review-and-iteration.md)
- Quest specifications: [Space](quests/space-explorers.md) · [Ocean](quests/ocean-explorers.md) · [Future City](quests/future-city.md) · [Young Innovators](quests/young-innovators.md)

## Current implementation status (2026-12-03)

- The root universe includes a **six-shot, optional cinematic prologue**, English/Azerbaijani dialogue and a branching narrative handoff.
- `/space` is a playable Space Explorers vertical slice with orbit camera, three stations, observation practice, gravity comparison, rover design and an in-session reflection journal.
- Space uses a real CC0 lunar-base scene where available, with local CC0 Quaternius fallback and Poly Haven terrain materials. Asset details are documented in `../docs/ASSET_CREDITS.md`.
- The in-session journal does **not** represent mentor-confirmed curriculum completion. Official pathway progression and class achievements remain future product work.
- Ocean, Future City and Young Innovators now use CC0 GLB-backed island environments rather than toy spheres, but still need much richer production-quality art, interactions and activities. See the [UX review](06-experience-review-and-iteration.md) for known gaps.

## Definition of a real quest

Every quest spec needs: story problem; actions the child can perform; AI/science idea; hands-on and creative options; meaningful feedback; evidence of learning; world transformation; mentor facilitation; access needs.
