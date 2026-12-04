# Star Quests ✨

A cinematic interactive 3D entryway to the **Ulduz Discovery Lab** curriculum.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## What is implemented

- Cinematic introductory sequence with a skip control
- Interactive Three.js starfield, four stylized planets, motion and camera easing
- Mouse/touch planet selection and accessible HTML quest selector
- Four connected themed worlds: Space, Ocean, Future City and Young Innovators
- Space Explorers quest overview with three missions
- EN / AZ language toggle
- Reduced-motion support and 2D fallback if WebGL is unavailable

## Roadmap

The first release is an explorable **intro / quest map**, not a complete educational game. Next steps: illustration assets, real character/voice sequences, integrate Train Robo and Gravity Playground, shared quest state in Supabase, teacher tools, and mobile QA.

## Technology

Next.js App Router, React, React Three Fiber, Drei, TypeScript, CSS. No required API keys.

## Deployment

Import this repository into Vercel. Framework preset: Next.js. No environment variables required for the prototype.
