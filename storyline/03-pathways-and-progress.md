# Pathways, Growth and Progression Rules

## Topology

Four independent floating worlds arranged around a dormant central hub. One loop of **four distinct connecting pathways**:

1. Space → Ocean: **Sky Path**, completed at Week 3.
2. Ocean → Future City: **Flow Path**, completed at Week 6.
3. Future City → Young Innovators: **Pulse Path**, completed at Week 9.
4. Young Innovators → Space: **Creation Path**, completed at Week 12.

This means the network visibly **closes** in the finale. Earlier pathways remain visible and get brighter as the class progresses.

## World growth states

- **Dormant:** Some ambient activity; feels mysterious and full of potential rather than lifeless.
- **Awakening:** Following the first quest, color and one signature object activate.
- **Thriving:** Following the second quest, environment gains movement, inhabitants and active systems.
- **Connected:** Following the third quest, a signature animation activates and its bridge extends.

Each world stores `completedWeeks` and derives stage (0–3). Demo controls may *simulate* each stage, but should be labeled Preview so a child cannot mistake a demo for recorded achievement.

## What counts as completion?

A mentor-confirmed learning moment, artifact, demonstration or reflection. Not “click all buttons.” Allow creativity, observation, scientific inquiry, communication, cooperation and accessibility adaptations.

## In-world UI

- Dim bridge fragments at stage 0, a moving light front as the path builds, and soft pulsing currents after completion.
- World regions visibly add features after each weekly mission.
- Camera flies along the newly activated route, then returns control.
- A short **Discovery Journal** card records what the crew explored and what changed; no grades.
- The central Builder's Hub appears only when all four paths connect at Week 12.

## Future data schema (proposal)

```ts
type WorldId = "space" | "ocean" | "city" | "invent";
type WeekProgress = { week: number; world: WorldId; status: "not_started"|"in_progress"|"complete"; mentorVerifiedAt?: string; evidenceIds?: string[] };
type SeasonProgress = { classroomId: string; completedWeeks: number[]; lastUpdatedAt: string };
type QuestEvidence = { week: number; kind: "experiment"|"model"|"art"|"story"|"presentation"|"reflection"|"collaboration"; note?: string; assetId?: string };
```

Do not store child's personal data in local storage for long-term use. Plan permissions, safeguarding, and parental/guardian controls before enabling uploads or profiles.

## Product acceptance checks (revised)

The earlier prototype-week slider was **intentionally removed** at the user's request; do not restore it to the child-facing UI.

- Four worlds remain independent and their paths visibly dormant until mentor-confirmed group milestones.
- At Weeks 3, 6, 9 and 12, **exactly one** named connection activates as the class verifies its shared discoveries.
- At Week 12 the network visually closes and the Builder's Hub appears in the center.
- In-session practice on `/space` is separate from durable class progression. A learner receives feedback, reflects in a Discovery Journal, and sees a **local practice effect**. That does not award class credentials or unlock the real Sky Path.
- Reduced-motion and WebGL fallback: all essential story and mission actions remain available without cinematic motion.
- First-time cutscene: an optional skippable, subtitled cinematic sequence, not a progress-control surface.
