#!/usr/bin/env node
/**
 * Star Quests visual QA — freezes the prologue at key moments and screenshots each one.
 *
 * Usage:
 *   node .claude/skills/sq-visual-qa/scripts/capture-shots.mjs [--base http://localhost:3000]
 *        [--out qa-shots] [--wait 20000] [--quality low|high] [--only robo,space] [--share <token>] [--headed]
 *   On the cloud desktop prefer --headed (uses the real display; headless software GL is much slower).
 *
 * Needs `playwright` (devDependency) and a Chromium build (`npx playwright install chromium`).
 * Works without a GPU (SwiftShader); expect 1–2 fps there, so each shot waits --wait ms.
 * Writes <out>/<name>.png and <out>/report.json (console errors, failed requests, per-shot timing).
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const flag = k => process.argv.includes(`--${k}`);
const base = arg("base", "http://localhost:3000").replace(/\/$/, "");
const out = arg("out", "qa-shots");
const wait = Number(arg("wait", "20000"));
const quality = arg("quality", "low");
const only = arg("only", "")?.split(",").filter(Boolean);
const share = arg("share", "");

/** Key moments of the prologue timeline (seconds), mirroring SHOTS/LINES in Prologue.tsx. */
const SHOTS = [
  { name: "preroll", path: "/prologue" },
  { name: "opening", t: 7.8 },
  { name: "fall", t: 21 },
  { name: "robo-wakes", t: 33 },
  { name: "robo-wave", t: 37 },
  { name: "need-you", t: 46 },
  { name: "space", t: 51 },
  { name: "ocean", t: 57 },
  { name: "city", t: 63 },
  { name: "workshop", t: 69 },
  { name: "call", t: 79 },
  { name: "menu", t: 82 },
].filter(s => !only?.length || only.includes(s.name));

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  headless: !flag("headed"),
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
const report = { base, quality, shots: [], consoleErrors: [], failedRequests: [] };
page.on("console", m => { if (m.type() === "error") report.consoleErrors.push(m.text().slice(0, 300)); });
page.on("pageerror", e => report.consoleErrors.push(`pageerror: ${e.message.slice(0, 300)}`));
page.on("response", r => { if (r.status() >= 400 && !r.url().includes("favicon")) report.failedRequests.push(`${r.status()} ${r.url()}`); });

if (share) await page.goto(`${base}/prologue?_vercel_share=${share}`, { waitUntil: "load" });

for (const s of SHOTS) {
  const url = s.path ? `${base}${s.path}?quality=${quality}` : `${base}/prologue?t=${s.t}&hold=1&quality=${quality}`;
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("canvas", { timeout: 60000 });
  await page.waitForTimeout(wait);
  const file = join(out, `${s.name}.png`);
  // Software GL can take tens of seconds per frame; give the capture room.
  await page.screenshot({ path: file, timeout: 180000 });
  const caption = await page.locator(".pq-line").first().innerText({ timeout: 500 }).then(t => t.replace(/\s*\n\s*/g, ": ")).catch(() => null);
  report.shots.push({ name: s.name, t: s.t ?? null, file, caption, ms: Date.now() - t0 });
  console.log(`✓ ${s.name}${caption ? ` — "${caption.trim()}"` : ""}`);
}

// Group repeats so the report stays readable (e.g. 14× voice 503 before AI Gateway credit is enabled).
const group = list => Object.entries(list.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {})).map(([k, n]) => (n > 1 ? `${n}× ${k}` : k));
report.consoleErrors = group(report.consoleErrors);
report.failedRequests = group(report.failedRequests.map(u => u.replace(/\/api\/voice\/[^?]+/, "/api/voice/<id>")));
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`\n${report.shots.length} shots → ${out}/  ·  ${report.consoleErrors.length} console errors  ·  ${report.failedRequests.length} failed requests`);
await browser.close();
