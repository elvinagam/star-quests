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

## Demo UI acceptance checks

- Four worlds remain separate at Stage 0.
- Slider 0–12 shows corresponding world growth and bridge unlocks.
- First complete path appears at 3; remaining at 6, 9 and 12.
- Exactly one path activates at each milestone; no path falsely glows as finished.
- Stage 12 reveals the Hub and a full connected loop.
- Reduced motion: no essential information relies on animation; allow skipping cinematic flights.
