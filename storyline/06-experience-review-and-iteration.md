# Experience Review — Universe Builders (2026-12-03)

## Purpose

Creative-director and game-UX audit against the canonical story bible, season map and pathways spec. This is an implementation audit of the GitHub code and deployed build artifacts, **not a claim that a human has playtested every device or independently approved the final visual quality**.

## Central diagnosis

The original application behaved like a gallery of toy planets with mission drawers. Adding 3D props improved object quantity without fixing the missing experience: the visitor had no immediate reason to care, Robo was absent from the opening, there was no reveal of the dormant connections, and a child could not see how inquiry becomes meaningful impact.

**Design principle: cinematic wonder → first meaningful action → visible consequence → reflective ownership.** Never show a decorative loading animation in place of a real narrative beat.

## Audit versus the approved plot

| Canonical promise | Observed implementation before this iteration | Design correction in this iteration | Remaining work |
| --- | --- | --- | --- |
| Four once-connected worlds whose paths have gone quiet | Static gallery and compressed tagline | Six-part opening reveals quiet pathways and the four worlds in sequence | 3D bridges need physically modeled growth, not dotted fragments |
| 45–60s, skippable opening | 5.5-second generic headline | Six camera shots with skippable/subtitled chapters, tap-to-advance, auto-paced story, optional original atmospheric drone | Production voice acting, deliberate animation/sound synchronization |
| Robo accompanies, not replaces mentor | Missing from opening | Robo introduces the mystery and invites the learner; mentor role remains separate | In-world companion/avatar with authored dialog, mentor mode |
| Children have agency, several strengths count | Mission list reveals activities, little ownership | Choice to follow the signal or explore all worlds; interactive star-map; reflective learning prompts with different valid responses | More creative/artistic challenge paths in the actual lessons |
| Worlds awaken from learning | Preview slider labeled as not saved | Removed slider. In-session practice → journal reflection → local scene effects | True class progression needs mentor confirmation; must not show class path as complete from clicks |
| Three-week Space sequence | Three disconnected exercises | Observatory → gravity → rover as a coherent episode with camera viewpoints and story consequence | Deeper scientific/AI simulation and physical making evidence |
| Meaningful class connection at week 3 | Path preview in UI | Narrative teaser points toward Ocean without implying verified unlock | Build mentor-verified Sky Path animation |
| No permanent skill labels | No persistent tracking | No diagnostic labels; journal invites authentic reflection | Mentored growth conversations, opt-in data governance |
| Accessible, no forced motion | Minimal reduced-motion handling | Film can be skipped, paused, navigated with keyboard; captions and language switch | Full WebGL failure/motion-device QA |

## Visual/interaction critique

- **Art direction**: Stay in a restrained cinematic palette (midnight blue, oxidized slate, warm brass, sea glass). Replace emoji world artwork with chapter symbols. Bright pastel toy planets are placeholders and not the final art standard.
- **Cinematography**: Each camera move needs a subject. Use calm, legible dolly motion; never continuous spinning during reading. Respect motion preferences.
- **Hierarchy**: Subtitles and a single authored invitation dominate the opening. Avoid dashboards, milestones, badges and grids appearing while Robo speaks.
- **Spatial context**: The orbit camera and location-specific controls are useful. Children should see *where* a quest happens before opening its panel.
- **Feedback**: An answered multiple-choice question is *practice*, not proof of student mastery. Show the evidence first, then ask what the learner noticed; a mentor may later verify real-world evidence.
- **Narrative closure**: Finish each exercise with a quiet visual response. Do not promise that clicking an exercise reconnects a world or earns credentials.
- **Mobile**: Keep text safe within viewport and preserve all actions without gesture-only interactions.

## Cinematic opening storyboard in production

| Beat | Camera | Story |
| --- | --- | --- |
| 1: Before the silence | Wide orbit of four worlds | “Once, they grew together.” |
| 2: The silence | Approach quiet observatory | “Then the paths grew quiet.” |
| 3: Different worlds | Glide toward ocean | “Each world had something to share.” |
| 4: A signal | Pass the still city | Robo appears: “There you are...” |
| 5: Your perspective | Survey inventor workshop | “Every explorer notices something different.” A touchable star map responds |
| 6: Hand over control | Pull back to Discovery Network | “What do you see first?” Choose Space signal or inspect all worlds |

The film auto-advances through beats, stops at the final decision, supports direct chapter navigation and keyboard controls, and never requires audio. It should take approximately 40 seconds before the final learner-controlled beat, not trap someone in an unskippable full-minute movie.

## Actual first three mission responses

- Teach Robo: after six classification observations and feedback, the learner reflects on patterns/mistakes. Observatory lens subtly activates.
- Gravity: the learner predicts, experiments and compares the result *before* being invited to reflect. Orbital instrumentation awakens.
- Rover: the learner modifies a design, tests, reads the result, improves it if necessary and reflects. Rover responds. A **narrative hint** points toward the next world, not an official bridge unlock.
- No mission implies an AI model was actually trained by the simple classification exercise, or that an answer proves mastery. Mentor-confirmed growth remains future work.

## What is intentionally not finished

1. Ocean, City and Young Innovators now have GLB-backed physical landmasses and architectural/marine/creative assets, replacing toy spheres. Their art is **not yet high-end** and needs asset-level composition, lighting and real browser visual QA.
2. Model-based Robo hologram, voice performances, custom orchestral soundtrack, and precisely timed film sound design.
3. In-world physical bridge construction, class-level synchronized progression and season finale.
4. Real data upload, consent, mentor permissions, or profile persistence.
5. Independent browser/device visual QA, accessibility audit and WebGL performance profiling.

## Quality gates for next stage

- **Narrative:** First-time learner can explain what happened, what they can do, and why the worlds are separate.
- **Motion:** Reduced-motion users obtain the same information, with no necessary 3D motion.
- **Learning:** Learner sees experiment or classification feedback before moving into reflection; local "practice" cannot be mistaken for verified curricular completion.
- **Visual:** Realistic-enough lighting and recognizable world-specific architecture at standard mobile/desktop DPR; assets must be licensed and reliably load.
- **Performance:** No unbounded growth in draw calls; offer a real low-quality option; keep mission controls usable if WebGL fails.
- **Coherence:** Chapter selection, film, world map and /space all use the same story and tone.
