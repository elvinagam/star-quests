import { generateSpeech } from "ai";
import { SCRIPT, stripTags, type Speaker } from "../../../../components/prologue/script";

/**
 * Voice-over for the prologue, generated through Vercel AI Gateway on first request and then
 * cached at the edge for a year. Authenticates with the deployment's own OIDC token, so no API
 * key lives in the repo. Tries the best voice first and falls back if a model is unavailable.
 */
export const runtime = "nodejs";
export const maxDuration = 60;

interface VoiceOption { model: string; voice: string; tags?: boolean; instructions?: string; providerOptions?: Record<string, Record<string, unknown>> }

const VOICES: Record<Speaker, VoiceOption[]> = {
  narrator: [
    { model: "elevenlabs/eleven-v4", voice: "JBFqnCBsd6RMkjVDRZzb", tags: true },
    { model: "elevenlabs/eleven-multilingual-v2", voice: "JBFqnCBsd6RMkjVDRZzb" },
    { model: "google/gemini-3.8-flash-tts", voice: "Charon", instructions: "Cinematic film narrator for a family adventure: warm, deep, unhurried, full of wonder, with a catch of sadness on the sad lines." },
    { model: "microsoft/mai-voice-2", voice: "en-US-Ethan" },
    { model: "openai/tts-1", voice: "onyx" },
  ],
  robo: [
    { model: "elevenlabs/eleven-v4", voice: "TX3LPaxmHKxFdv7VOQHJ", tags: true },
    { model: "elevenlabs/eleven-multilingual-v2", voice: "TX3LPaxmHKxFdv7VOQHJ" },
    { model: "google/gemini-3.8-flash-tts", voice: "Puck", instructions: "A small, kind robot who has waited alone for a very long time: bright, earnest, hopeful, a little breathless with emotion. Speak to a 12-year-old." },
    { model: "microsoft/mai-voice-2", voice: "en-US-Harper" },
    { model: "openai/tts-1", voice: "fable" },
  ],
};

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const line = SCRIPT.find(l => l.id === id);
  if (!line) return new Response("Unknown line", { status: 404 });
  const errors: string[] = [];
  for (const v of VOICES[line.who]) {
    try {
      const text = v.tags ? (line.spoken ?? line.text) : stripTags(line.spoken ?? line.text);
      const result = await generateSpeech({
        model: v.model,
        text,
        voice: v.voice,
        outputFormat: "mp3",
        ...(v.instructions ? { instructions: v.instructions } : {}),
        ...(v.providerOptions ? { providerOptions: v.providerOptions as never } : {}),
      });
      const bytes = result.audio.uint8Array;
      if (!bytes?.length) throw new Error("empty audio");
      const mime = result.audio.mediaType || "audio/mpeg";
      return new Response(Buffer.from(bytes), {
        headers: {
          "Content-Type": mime,
          "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
          "X-Voice-Model": v.model,
        },
      });
    } catch (e) {
      errors.push(`${v.model}: ${(e as Error).message?.slice(0, 160)}`);
    }
  }
  return new Response(JSON.stringify({ error: "No voice model available", tried: errors }), {
    status: 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
