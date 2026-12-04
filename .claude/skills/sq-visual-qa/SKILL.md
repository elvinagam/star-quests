---
name: sq-visual-qa
description: The Star Quests visual check routine — render the build in a real browser, freeze key moments, screenshot them and review against a checklist before anything ships. Use after any visual, animation, scene, caption or performance change in this repo, before pushing to the live site, and whenever someone asks whether it looks right.
---

# Star Quests visual QA

Compiling is not checking. A 3D scene can build cleanly and still render a giant robot, a black
screen or a planet across the hero shot (all three happened during the prologue's first build).
Nothing ships until its key frames have been looked at.

## Where to render

1. **Cloud desktop (has internet and a real window; no GPU).** Vercel sandbox desktop via the Vercel
   tools: `open_sandbox_desktop` (team `team_4up767Aa5nQq0K2VFiqeVjyl`), then in it:
   `git clone -b <branch> https://github.com/elvinagam/star-quests sq && cd sq && npm install && npx next dev -p 3000`.
   Install Playwright Chromium once with `npx playwright install --with-deps chromium`.
2. **Preview deployment.** Every push to a branch builds a preview; previews are SSO-protected, so
   get a share token with `get_access_to_vercel_url` and pass `--share <token>`.
3. **Local workspace.** Usually blocked from external sites; prefer 1 or 2.

Software rendering runs at 1–2 fps: freeze frames instead of recording. The prologue supports
`?t=<seconds>&hold=1` (seek and hold), `?quality=low`, and `?t=82` for the menu.

## Run

```bash
node .claude/skills/sq-visual-qa/scripts/capture-shots.mjs --base http://localhost:3000 --out qa-shots
# on the cloud desktop add --headed (headless software rendering is far slower and can time out)
# subset:  --only robo-wakes,space,menu      preview:  --base https://<deployment>.vercel.app --share <token>
```

It writes one PNG per key moment plus `report.json` (captions shown, console errors, failed requests).
Look at every PNG (Read the image) — the report alone is not a check.

## Checklist per frame

- [ ] Subject framed on a third and fully in frame (Robo's head and feet, the observatory dome)?
- [ ] One subject, one accent colour; nothing competing (see `sq-art-direction`)?
- [ ] No blown-out glare blobs from bloom; no black frames; no z-fighting or streaky textures?
- [ ] Scale feels right (Robo ~2 m, platforms ~5 m wide, islands ~60–70 m)?
- [ ] Dark vs lit state correct for that moment of the story?
- [ ] Caption present when expected, readable, inside the letterbox, not over a face?
- [ ] Mobile width (390 px) checked for the preroll and menu?
- [ ] `report.json`: zero page errors; only expected 404s (favicon); voice route 200 once credit is enabled?

## Performance check

Real frame rate needs a GPU: ask a person to open the preview on a school-class laptop. In the sandbox,
compare draw calls and triangles between builds instead (`gl.info.render`), and keep under the budget
in `sq-art-direction` (about 150 draws, about 25 MB per scene).

## Report back

State what was checked, what was fixed, and what could not be verified (sound, real fps, phone touch).
Never claim a visual result without having looked at the screenshot.
