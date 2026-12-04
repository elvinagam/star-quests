"use client";
import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LookDevScene, type Director } from "./LookDevScene";
import { createMotion } from "./motion";
import { STYLES, type StyleId } from "./styles";

const BEATS = [
  { who: "", text: "At the edge of the Discovery Network, a small outpost drifts alone." },
  { who: "", text: "A path once reached toward the other worlds. Now its stones float loose and dark." },
  { who: "", text: "The observatory still listens, but no one has answered in a long time." },
  { who: "Robo", text: "Oh! There you are. I'm Robo. Want to help me wake this place up?" },
];
const ROBO_LINES = [
  "Hi! I'm Robo. I sort the stars, but sometimes I get them wrong.",
  "That bright smudge with a tail? I called it a planet. Was I right?",
  "If you help me learn, the observatory can see again.",
];

export default function LookDev() {
  const [styleId, setStyleId] = useState<StyleId>("storybook");
  const [high, setHigh] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [caption, setCaption] = useState<{ who: string; text: string } | null>(null);
  const [roboLine, setRoboLine] = useState<string | null>(null);
  const [awake, setAwake] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);
  const [filming, setFilming] = useState(false);
  const motion = useMemo(() => createMotion(), []);
  const director = useRef<Director | null>(null);
  const statsEl = useRef<HTMLSpanElement>(null);
  const lineIdx = useRef(0);
  const timers = useRef<number[]>([]);
  const art = STYLES[styleId];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const params = new URLSearchParams(window.location.search);
    if (params.get("style") === "dusk") setStyleId("dusk");
    if (params.get("quality") === "low") setHigh(false);
    if (params.get("awake") === "1") { motion.awake = 1; motion.path = 1; setAwake(true); }
    if (params.get("ui") === "0") setUiHidden(true);
  }, [motion]);

  const say = useCallback((text: string, ms = 4200) => {
    setRoboLine(text);
    timers.current.push(window.setTimeout(() => setRoboLine(null), ms));
  }, []);

  const playArrival = useCallback(() => {
    setCaption(null); setRoboLine(null); setFilming(true);
    const tl = director.current?.arrival(i => {
      setCaption(BEATS[i]);
      if (i === 3) {
        setFilming(false);
        gsap.to(motion, { wave: 1, duration: 0.35, yoyo: true, repeat: 3, ease: "sine.inOut", onComplete: () => { motion.wave = 0; } });
        timers.current.push(window.setTimeout(() => setCaption(null), 5200));
      }
    });
    if (!tl) { setCaption(BEATS[3]); setFilming(false); }
  }, [motion]);

  const wake = useCallback(() => {
    if (awake) {
      gsap.to(motion, { awake: 0, path: 0, duration: 1.6, ease: "power2.inOut" });
      setAwake(false);
      director.current?.flyTo("hero");
      return;
    }
    setAwake(true);
    director.current?.flyTo("observatory", 2.4);
    const tl = gsap.timeline();
    tl.to(motion, { awake: 1, duration: 3.2, ease: "power2.inOut" }, 0.8);
    tl.call(() => director.current?.flyTo("path", 2.8), [], 3.6);
    tl.to(motion, { path: 1, duration: 4.2, ease: "power1.inOut" }, 4.4);
    tl.call(() => { director.current?.flyTo("hero", 3); say("Look! The path is waking up. I think it leads to the Ocean."); }, [], 8.8);
  }, [awake, motion, say]);

  const pokeRobo = useCallback(() => {
    director.current?.flyTo("robo", 1.6);
    gsap.to(motion, { wave: 1, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", onComplete: () => { motion.wave = 0; } });
    say(ROBO_LINES[lineIdx.current++ % ROBO_LINES.length]);
  }, [motion, say]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const onStats = useCallback((s: { fps: number; calls: number; tris: number }) => {
    if (statsEl.current) statsEl.current.textContent = `${s.fps} fps · ${s.calls} draws · ${(s.tris / 1000).toFixed(0)}k tris`;
  }, []);

  return <main className={"ld ld-" + styleId + (filming ? " ld-filming" : "")}>
    <div className="ld-canvas">
      <LookDevScene art={art} high={high} motion={motion} director={director} reducedMotion={reducedMotion}
        roboLine={roboLine} onRoboPoke={pokeRobo} onStats={onStats} />
    </div>
    {!uiHidden && <>
      <header className="ld-top">
        <div className="ld-brand"><span className="ld-mark" aria-hidden>❦</span><div><strong>ELM</strong><small>DISCOVERY LAB · LOOK-DEV</small></div></div>
        <div className="ld-switch" role="radiogroup" aria-label="Art direction">
          {(Object.keys(STYLES) as StyleId[]).map(id => (
            <button key={id} role="radio" aria-checked={styleId === id} className={styleId === id ? "on" : ""} onClick={() => setStyleId(id)}>
              {STYLES[id].label}
            </button>
          ))}
        </div>
      </header>
      <section className="ld-card">
        <p className="ld-eyebrow">ART DIRECTION</p>
        <h1>{art.label.split(" · ")[1]}</h1>
        <p>{art.tagline}</p>
      </section>
      <nav className="ld-actions" aria-label="Scene actions">
        <button onClick={playArrival}>▶ Play arrival</button>
        <button onClick={wake}>{awake ? "↺ Return to dormant" : "✦ Wake the observatory"}</button>
        <button onClick={pokeRobo}>Say hi to Robo</button>
        <button className="ld-quiet" onClick={() => setHigh(h => !h)}>Quality: {high ? "High" : "Low"}</button>
      </nav>
      <footer className="ld-foot">
        <span>Drag to orbit · scroll to zoom · click Robo</span>
        <span ref={statsEl} className="ld-stats">measuring…</span>
      </footer>
    </>}
    {caption && <div className="ld-caption" role="status" aria-live="polite">
      {caption.who && <strong>{caption.who}</strong>}<span>{caption.text}</span>
    </div>}
  </main>;
}
