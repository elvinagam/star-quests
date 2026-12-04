---
name: sq-story-voice
description: How Star Quests sounds and speaks — tone, Robo's and the narrator's voices, line length and timing, ElevenLabs delivery tags, the script file format and the voice API route. Use when writing or editing any spoken or captioned line, cutscene, recap, teaser, or Robo dialogue in this repo.
---

# Star Quests story voice

Audience: children aged 10–14 (grades 5–7 and 8–10), in a class of about ten, with mentors and
sometimes parents watching. The season premise (Universe Builders): four worlds once joined by a path
of light went dark when the builders left; Robo kept the last light burning and has been waiting for
new builders — the children.

## Tone

- Wonder first, then gentle loss, then earned hope. Every scene ends a little brighter than it began.
- No villain and no fear-based stakes. Loss is quiet; failure is part of the work and never shamed.
- Emotion is carried by specifics (a thousand nights, a reef that once lit the whole sea), not adjectives.
- Speak to the child as capable: "We need builders and thinkers and dreamers. We need you."
- Light humour is welcome, mostly from Robo's confident mistakes.
- Avoid saying "AI" in story lines; show the work instead (teaching, sorting, testing, fixing).

## Speakers

| Speaker | Voice | Delivery |
|---|---|---|
| Narrator | Warm, deep, unhurried (ElevenLabs "George" `JBFqnCBsd6RMkjVDRZzb`) | Film narrator; opening and finale only |
| Robo | Bright, earnest, young (ElevenLabs "Liam" `TX3LPaxmHKxFdv7VOQHJ`) | Lonely → hopeful → confident across the season |

Voices are a casting choice still to confirm with a few kids; change them only in
`src/app/api/voice/[id]/route.ts` (`VOICES`).

## Line rules

- One idea per line, at most ~16 words; speech runs about 2.5 words per second, so a 6-second shot
  holds ~15 words. Leave 0.5 s of air before the next line.
- `text` is the caption (clean). `spoken` may add ElevenLabs v4 delivery tags in square brackets; tags
  never appear in captions and are stripped automatically for fallback voices.
- Tags in use: `[softly]`, `[whispers]`, `[quietly]`, `[tender]`, `[sighs]`, `[gasps]`, `[excited]`,
  `[firm]`, `[rising, hopeful]`, `[voice breaking]`, `[slower, heavy]`. Use at most two per line.
- Ellipses (…) create pauses; use them for emotion, not decoration.

## Script file format

All lines live in `src/components/prologue/script.ts` (one source of truth for captions and voice):

```ts
{ id: "r2", at: 34.9, until: 40.8, who: "robo",
  text: "I'm Robo. I kept this last light burning for a thousand nights, waiting for you.",
  spoken: "I'm Robo. [tender] I kept this last light burning for a thousand nights… waiting for you." }
```

- `at` / `until` are seconds on the GSAP timeline in `Prologue.tsx`; keep them inside the shot they belong to.
- New scenes get their own script module in the same shape.

## Voice generation and caching (important)

- Audio comes from `GET /api/voice/<id>` via Vercel AI Gateway (OIDC, no key in the repo), with model
  fallbacks, and is cached at the CDN for a year.
- **Changing a line's words means changing its id** (e.g. `r2` → `r2b`), or listeners will keep hearing
  the old cached audio.
- The free gateway credit requires a card on the Vercel account; without it the route returns 503 and
  the film falls back to captions plus Robo's chirps.
- The score ducks under speech automatically (`Score.say`).

## Checklist

- [ ] Each line fits its shot (word count × 0.4 s ≤ until − at − 0.5)?
- [ ] Read aloud: does it sound like a person, not a brochure?
- [ ] Would a 10-year-old understand every word; would a 14-year-old not feel talked down to?
- [ ] Changed wording → new id?
- [ ] Captions match `text` exactly?
