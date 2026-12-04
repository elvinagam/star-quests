/**
 * The prologue script — one source of truth for captions (client) and voice generation (server).
 * `spoken` may carry ElevenLabs v4 audio tags like [whispers]; they are stripped for other voices
 * and never shown in captions.
 */
export type Speaker = "narrator" | "robo";
export interface ScriptLine { id: string; at: number; until: number; who: Speaker; text: string; spoken?: string }

export const SCRIPT: ScriptLine[] = [
  // ACT I — what was
  { id: "n1", at: 0.8, until: 7.6, who: "narrator", text: "Once, four worlds shone across the dark, joined by a single path of light.",
    spoken: "[softly, full of wonder] Once, four worlds shone across the dark… joined by a single path of light." },
  { id: "n2", at: 8.4, until: 15.6, who: "narrator", text: "Explorers mapped the stars. Builders raised cities. Dreamers taught the oceans how to glow.",
    spoken: "Explorers mapped the stars. Builders raised cities. And dreamers… taught the oceans how to glow." },
  // ACT II — the fall
  { id: "n3", at: 16.4, until: 19.2, who: "narrator", text: "Then, one night, the builders left.",
    spoken: "[slower, heavy] Then, one night… the builders left." },
  { id: "n4", at: 19.4, until: 24.0, who: "narrator", text: "And one by one, every light in the universe went out.",
    spoken: "[whispers] And one by one… every light in the universe went out." },
  // ACT III — the one who waited
  { id: "r1", at: 30.0, until: 34.2, who: "robo", text: "Is someone there? You… you actually came!",
    spoken: "[gasps] Is someone there? [voice breaking, then joyful] You… you actually came!" },
  { id: "r2", at: 34.9, until: 40.8, who: "robo", text: "I'm Robo. I kept this last light burning for a thousand nights, waiting for you.",
    spoken: "I'm Robo. [tender] I kept this last light burning for a thousand nights… waiting for you." },
  { id: "r3", at: 41.4, until: 44.4, who: "robo", text: "I tried to fix everything alone. I couldn't.",
    spoken: "[quietly] I tried to fix everything alone. [sighs] I couldn't." },
  { id: "r4", at: 44.6, until: 48.0, who: "robo", text: "But together we can. We need builders and thinkers and dreamers. We need you.",
    spoken: "[rising, hopeful] But together, we can. We need builders and thinkers and dreamers… [firm] we need you." },
  // ACT IV — the four worlds
  { id: "w1", at: 48.4, until: 53.8, who: "robo", text: "The Observatory has gone blind. Without it, no one can find the way home.",
    spoken: "The Observatory has gone blind. Without it… no one can find the way home." },
  { id: "w2", at: 54.4, until: 59.8, who: "robo", text: "The reef that once lit up the sea is fading, and nobody knows why.",
    spoken: "The reef that once lit up the whole sea is fading… and nobody knows why." },
  { id: "w3", at: 60.4, until: 65.8, who: "robo", text: "The city's lights are out. Its machines have stopped listening to each other.",
    spoken: "The city's lights are out. Its machines have stopped listening to each other." },
  { id: "w4", at: 66.4, until: 71.8, who: "robo", text: "And the great workshop fell silent, its last invention left unfinished.",
    spoken: "And the great workshop fell silent… [whispers] its last invention, left unfinished." },
  // ACT V — the call
  { id: "r5", at: 73.4, until: 77.0, who: "robo", text: "Every world we bring back will light the path to the next.",
    spoken: "Every world we bring back will light the path to the next." },
  { id: "r6", at: 77.2, until: 81.8, who: "robo", text: "So, explorer… shall we start with the stars?",
    spoken: "So, explorer… [excited] shall we start with the stars?" },
];

export const stripTags = (s: string) => s.replace(/\[[^\]]*\]\s*/g, "").replace(/\s+/g, " ").trim();
