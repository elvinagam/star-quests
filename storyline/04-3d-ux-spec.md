# 3D Experience & Interface Specification

## Creative direction

Whimsical, optimistic, polished **miniature floating worlds** in a shared, deep-space cosmos. The worlds are distinct (Space: lavender observatory; Ocean: teal living reef; City: amber and green structures; Innovators: rose and gold creative workshop), but share lighting, scale and material language.

## Key camera moments

1. Opening starfield, camera passes dormant bridge fragments.
2. Camera orbits the four worlds, visibly isolated.
3. Robo hologram interrupts with a friendly question.
4. User hovers/clicks a world; camera *dollies and arcs* toward it, no hard cut.
5. New path animation: follow a sparkling current as the bridge grows.
6. Finale: pull back to reveal the completed network and emerging Builder's Hub.

## Interaction design

- Drag to rotate the universe; wheel/pinch to zoom within safe limits.
- Worlds clickable by pointer or accessible via labeled world cards.
- Clear hover/focus rings and labels; camera provides visual feedback.
- Mission panel appears without losing spatial context.
- EN/AZ toggle persists for the session.
- Mobile devices may default to a simplified renderer.
- Reduced-motion and WebGL-unavailable fallback must preserve core exploration and navigation.
- Avoid autoplay audio; narration and soundtrack require opt-in.
- Avoid motion sickness: gentle acceleration, capped speed, prevent constant orbit during reading.

## Motion language

| Event | Suggested treatment |
|---|---|
| Idle | Slow drift, subtle lighting and environment-specific ambient movement |
| Hover world | World slightly lifts/brightens; reveal world name |
| Select | 1–2.5s eased orbit + dolly toward world; cancel/skip |
| Mission solved | A meaningful *local transformation*, then a short story beat |
| Path unlock | Light flows along curved path, physical segments bloom behind it |
| Finale | Four routes pulse in sequence; hub emerges; camera pulls out |

These are design timings, **not a release schedule**.

## Engineering plan

- Next.js + React Three Fiber + Drei, simple meshes/procedural shaders for phase 1.
- Custom GLB/GLTF mini-dioramas later; avoid heavy Blender pipeline until the interaction direction is approved.
- Story data should be separate from rendering code.
- React overlays handle text, accessibility, navigation and mission interactions.
- A deterministic progress state drives visual effects; future Supabase persistence.
- No requirement for LLM calls just to unlock pathways.
- Monitor performance and limit geometry, draw calls and DPR on phones.

## Asset checklist per world

1 central island mesh, 3 growth-stage visual variants, 3 signature animated items, 1 avatar or inhabitant, one representative close-up scene, light-path anchor positions, ambient sound (optional and muted by default), localized mission cards.

## Prototype definition of done

Demo slider scrubs weeks 0–12; four distinct floating worlds drift; paths visibly connect in order; each world animates more as weeks progress; Hub becomes visible at Week 12; no fatal browser errors; navigation works with keyboard and mobile fallback.
