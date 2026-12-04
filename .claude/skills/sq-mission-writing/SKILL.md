---
name: sq-mission-writing
description: The Star Quests mission format and design rules — one real-work mechanic per world, three paths (Build, Investigate, Create), persistence of creations, reflection, mentor confirmation and passion signals. Use when designing, writing or implementing any mission, lesson or activity for the Space, Ocean, Future City or Innovation worlds.
---

# Writing Star Quests missions

Season One has four worlds over twelve weeks: Space (weeks 1–3), Ocean (4–6), Future City (7–9),
Innovation (10–12). Each world teaches through one mechanic that mirrors real work, and every mission
can be won three ways so mentors can see what each child is drawn to.

## Design rules

1. **Real work, not quizzes.** The child gathers evidence, makes something, tests it, fixes it, explains it.
2. **Three paths, genuinely different work:** Build (engineer), Investigate (scientist), Create (artist
   and storyteller). Not three skins of the same task.
3. **Their hands move the story.** Every mission ends with a visible change in the world the child
   caused, and that change persists (the rover they built drives the cliffs next week).
4. **Mistakes are the lesson.** Design a moment where the obvious answer fails (e.g. Robo calls a comet
   a planet because no training example had a tail) and the child fixes the cause.
5. **Practice is free, mastery is confirmed.** Retries are unlimited; a mentor confirms understanding in
   person before a light is officially restored.
6. **Two age bands.** Same story, deeper data and harder checks for grades 8–10.
7. **Reflection beat** at the end: "What surprised you? What would you change?" in one or two taps or a
   short voice note.

## World mechanics (Season One)

| World | Mechanic | Core idea |
|---|---|---|
| Space | Teach Robo to classify telescope objects; the comet mistake; gravity drops; rover design | Data quality, prediction vs evidence, iteration |
| Ocean | Read twelve buoys, find the sensor that lies, trace why the reef fades | Anomalies, measurement, cause and effect |
| Future City | Restore messages between traffic, power and water agents in a small simulation | Systems thinking, communication |
| Innovation | Combine one tool from each world into the final machine | Synthesis, invention |

## Mission file format

Missions are data, authored as JSON in `src/content/missions/<world>/<id>.json` (the loader is built
with the Space slice; write new missions in this shape):

```json
{
  "id": "space-02-teach-robo",
  "world": "space",
  "week": 2,
  "title": "Teach Robo",
  "hook": { "speaker": "robo", "text": "The Observatory can't tell a planet from a comet. Can you teach me?" },
  "ageBands": { "5-7": { "examples": 12 }, "8-10": { "examples": 24, "showConfidence": true } },
  "paths": {
    "build": { "goal": "Assemble a better star sorter", "steps": ["…"], "success": "accuracy >= 0.9" },
    "investigate": { "goal": "Find why Robo was wrong", "steps": ["…"], "success": "identifies missing tail examples" },
    "create": { "goal": "Design the observatory's star map", "steps": ["…"], "success": "map labels 6 objects with evidence" }
  },
  "twist": "Robo confidently labels the comet a planet",
  "worldChange": { "on": "success", "effect": "observatory-lens-wakes", "persists": true },
  "reflection": ["What surprised you?", "What would you change next time?"],
  "mentorCheck": "Child explains why more varied examples fixed Robo's mistake",
  "signals": ["pathChosen", "timeOnPath", "retries", "returnedVoluntarily", "reflectionLength"]
}
```

## Passion signals

Recorded privately for mentors only (never shown to children as scores or labels): which path a child
chooses, how long they stay, whether they return to it unprompted, what they write in reflections.

## Checklist

- [ ] One real-work mechanic, not a quiz?
- [ ] Three paths that are genuinely different work?
- [ ] A visible, persistent world change caused by the child?
- [ ] A designed mistake the child diagnoses?
- [ ] Both age bands defined?
- [ ] Hook line follows `sq-story-voice`; visuals follow `sq-art-direction`?
- [ ] Mentor check written in observable terms?
