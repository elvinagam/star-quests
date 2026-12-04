"use client";
import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFilm, type Film } from "./film";
import { PrologueScene } from "./PrologueScene";
import { Score, type Cue } from "./score";

type V3 = [number, number, number];
interface Shot { at: number; dur: number; from: [V3, V3]; to: [V3, V3]; ease?: string; cut?: boolean }
interface Line { at: number; until: number; who?: string; text: string; chirp?: number }

export const WORLD_CARDS = [
  { id: "space", name: "Space", weeks: "Weeks 1–3", problem: "The Observatory has gone blind. Help it see the stars again.", href: "/space" },
  { id: "ocean", name: "Ocean", weeks: "Weeks 4–6", problem: "The reef has stopped glowing, and no one knows why." },
  { id: "city", name: "Future City", weeks: "Weeks 7–9", problem: "The city's lights are out. Its systems have stopped talking." },
  { id: "invent", name: "Innovation", weeks: "Weeks 10–12", problem: "The great workshop is silent. Its last invention was never finished." },
] as const;

const SHOTS: Shot[] = [
  { at: 0, dur: 8.2, from: [[60, 150, 170], [-20, 190, -300]], to: [[40, 62, 130], [-10, 4, -80]], ease: "sine.inOut" },
  { at: 8, dur: 8.2, from: [[-120, 34, 60], [-30, 4, -60]], to: [[-85, 22, -20], [30, 2, -140]], ease: "none", cut: true },
  { at: 16, dur: 8.2, from: [[150, 60, 80], [10, 0, -90]], to: [[125, 48, 55], [0, 0, -90]], ease: "none", cut: true },
  { at: 24, dur: 4.6, from: [[45, 3.5, 62], [-5, 3.4, 21]], to: [[10, 3.6, 33], [-5, 3.6, 21]], ease: "power1.inOut", cut: true },
  { at: 28.5, dur: 6.1, from: [[-0.45, 4.3, 25.6], [-5, 3.85, 21]], to: [[-0.95, 4.25, 25.1], [-5, 3.9, 21]], ease: "none", cut: true },
  { at: 34.5, dur: 6.6, from: [[0.75, 4.1, 22.7], [-5, 3.95, 21]], to: [[0.35, 4.1, 22.6], [-5, 3.95, 21]], ease: "none", cut: true },
  { at: 41, dur: 7.1, from: [[-0.9, 4.25, 25.1], [-5, 3.9, 21]], to: [[22, 12, 52], [10, 3, -60]], ease: "power2.inOut" },
  { at: 48, dur: 6.1, from: [[-12, 34, 30], [-45, 27, 0]], to: [[-22, 36, 34], [-45, 27, 0]], ease: "none", cut: true },
  { at: 54, dur: 6.1, from: [[22, 16, 2], [62, 0, -40]], to: [[30, 13, -4], [62, 0, -40]], ease: "none", cut: true },
  { at: 60, dur: 6.1, from: [[44, 9, -62], [-24, 16, -112]], to: [[36, 11, -70], [-24, 17, -112]], ease: "none", cut: true },
  { at: 66, dur: 6.1, from: [[78, 14, -110], [118, 14, -150]], to: [[88, 11, -114], [118, 13, -150]], ease: "none", cut: true },
  { at: 72, dur: 10, from: [[0.5, 5.8, 25], [-45, 24, 0]], to: [[-1.0, 5.3, 23.2], [-45, 25, 0]], ease: "sine.out", cut: true },
  { at: 82, dur: 40, from: [[-1.0, 5.3, 23.2], [-45, 25, 0]], to: [[8, 7.5, 32], [-45, 22, 0]], ease: "sine.inOut" },
];

const LINES: Line[] = [
  { at: 0.8, until: 7.4, text: "Long ago, four worlds shared one light." },
  { at: 8.6, until: 15.4, text: "Builders, explorers and dreamers kept them alive." },
  { at: 16.6, until: 19.2, text: "Then the builders left…" },
  { at: 19.4, until: 23.8, text: "…and one by one, the worlds forgot how to thrive." },
  { at: 30.2, until: 34.2, who: "Robo", text: "Oh… you're here. You actually came.", chirp: 6 },
  { at: 35.0, until: 40.6, who: "Robo", text: "I'm Robo. I've kept this last light burning — waiting for someone like you.", chirp: 8 },
  { at: 41.6, until: 44.4, who: "Robo", text: "I can't rebuild our universe alone.", chirp: 5 },
  { at: 44.6, until: 47.8, who: "Robo", text: "We need builders, scientists and artists. We need you.", chirp: 7 },
  { at: 73.6, until: 77.0, who: "Robo", text: "Every world we restore lights the path to the next.", chirp: 6 },
  { at: 77.2, until: 81.6, who: "Robo", text: "I'll be with you the whole way. Shall we begin with the stars?", chirp: 8 },
];
const CUES: [number, Cue][] = [[0, "open"], [16, "fall"], [22.6, "silence"], [28.8, "robo"], [41, "need"], [48, "tour"], [72, "finale"], [82, "menu"]];
const END = 82;

export default function Prologue() {
  const film = useMemo<Film>(() => createFilm(), []);
  const score = useMemo(() => new Score(), []);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [phase, setPhase] = useState<"preroll" | "playing" | "menu">("preroll");
  const [line, setLine] = useState<Line | null>(null);
  const [card, setCard] = useState<number | null>(null);
  const [cut, setCut] = useState(0);
  const [load, setLoad] = useState({ p: 0, done: false });
  const [muted, setMuted] = useState(false);
  const [high, setHigh] = useState(true);

  const onProgress = useCallback((p: number, done: boolean) => setLoad(l => (l.done ? l : { p, done })), []);

  const build = useCallback(() => {
    tl.current?.kill();
    const t = gsap.timeline({ paused: true });
    const L = film.lights, R = film.robo;
    t.set(L, { space: 1, ocean: 1, city: 1, invent: 1 }, 0).set(film, { path: 12, invite: 0, flicker: 0 }, 0).set(R, { power: 0, yaw: 0.78 }, 0);
    t.call(() => { R.action = "Sitting"; R.actionId++; }, [], 0.01);
    SHOTS.forEach((s, i) => {
      const imm = { immediateRender: i === 0 };
      t.fromTo(film.cam.pos, { x: s.from[0][0], y: s.from[0][1], z: s.from[0][2] }, { x: s.to[0][0], y: s.to[0][1], z: s.to[0][2], duration: s.dur, ease: s.ease ?? "none", ...imm }, s.at);
      t.fromTo(film.cam.target, { x: s.from[1][0], y: s.from[1][1], z: s.from[1][2] }, { x: s.to[1][0], y: s.to[1][1], z: s.to[1][2], duration: s.dur, ease: s.ease ?? "none", ...imm }, s.at);
      if (s.cut && i > 0) t.call(() => { setCut(c => c + 1); score.whoosh(); }, [], s.at - 0.02);
    });
    // the lights go out, world by world
    t.to(L, { city: 0, duration: 1.6, ease: "power2.in" }, 16.8)
      .to(L, { ocean: 0, duration: 1.6, ease: "power2.in" }, 18.0)
      .to(L, { invent: 0, duration: 1.6, ease: "power2.in" }, 19.2)
      .to(film, { path: 0, duration: 2.4, ease: "power1.in" }, 20.2)
      .to(L, { space: 0, duration: 1.8, ease: "power2.in" }, 21.8);
    // Robo wakes
    t.to(R, { power: 1, duration: 1.8, ease: "none" }, 26.4);
    t.call(() => { R.action = "Standing"; R.actionId++; }, [], 28.6);
    t.call(() => { R.action = "Wave"; R.actionId++; }, [], 34.8);
    t.call(() => { R.action = "Yes"; R.actionId++; }, [], 44.8);
    // the tour: each world flickers, broken, while we look at it
    t.set(film, { flicker: 0.85 }, 48);
    ([["space", 48], ["ocean", 54], ["city", 60], ["invent", 66]] as const).forEach(([k, at], i) => {
      t.to(L, { [k]: 0.45, duration: 0.6 }, at).to(L, { [k]: 0, duration: 0.6 }, at + 5.6);
      t.call(() => setCard(i), [], at + 0.5).call(() => setCard(null), [], at + 5.7);
    });
    t.set(film, { flicker: 0 }, 72);
    // Robo turns toward the cliff and the dark observatory; the stair lamps hint the way
    t.call(() => { R.action = "Walking"; R.actionId++; }, [], 72.2).to(R, { yaw: -2.05, duration: 1.4, ease: "sine.inOut" }, 72.2);
    t.call(() => { R.action = "Idle"; R.actionId++; }, [], 73.6);
    t.to(L, { space: 0.32, duration: 3, ease: "sine.inOut" }, 77.5);
    t.call(() => { R.action = "ThumbsUp"; R.actionId++; }, [], 79.6);
    LINES.forEach(l => {
      t.call(() => { setLine(l); if (l.chirp) score.chirp(l.chirp); }, [], l.at);
      t.call(() => setLine(cur => (cur === l ? null : cur)), [], l.until);
    });
    CUES.forEach(([at, c]) => t.call(() => score.cue(c), [], at));
    t.call(() => setPhase("menu"), [], END);
    tl.current = t;
    return t;
  }, [film, score]);

  useEffect(() => {
    const t = build();
    const q = new URLSearchParams(window.location.search);
    if (q.get("quality") === "low") setHigh(false);
    const at = q.get("t");
    if (at) {
      setPhase(Number(at) >= END ? "menu" : "playing");
      t.seek(Number(at), false);
      if (Number(at) < END && q.get("hold") !== "1") t.play();
    }
    return () => { t.kill(); score.dispose(); };
  }, [build, score]);

  const begin = async () => {
    setPhase("playing");
    try { await score.start(); } catch { /* audio blocked — the film still plays */ }
    score.setMuted(muted);
    tl.current?.restart();
  };
  const skip = () => { tl.current?.seek(END, false); tl.current?.play(); setLine(null); setCard(null); setPhase("menu"); score.cue("menu"); };
  const replay = () => { setPhase("playing"); setLine(null); setCard(null); tl.current?.restart(); };
  const toggleMute = () => { setMuted(m => { score.setMuted(!m); return !m; }); };

  const playing = phase === "playing";
  return <main className={"pq" + (playing ? " pq-film" : "") + (phase === "menu" ? " pq-menu-on" : "")}>
    <div className="pq-canvas"><PrologueScene film={film} high={high} onProgress={onProgress} /></div>
    <div key={cut} className="pq-cut" aria-hidden />
    <div className="pq-bar pq-bar-top" aria-hidden /><div className="pq-bar pq-bar-bottom" aria-hidden />

    {phase !== "preroll" && <div className="pq-chrome">
      <button onClick={toggleMute} aria-label={muted ? "Unmute music" : "Mute music"}>{muted ? "♪ Off" : "♪ On"}</button>
      {playing && <button onClick={skip}>Skip ›</button>}
    </div>}

    {line && <div className={"pq-line" + (line.who ? " pq-line-robo" : "")} role="status" aria-live="polite" key={line.at}>
      {line.who && <strong>{line.who}</strong>}<span>{line.text}</span>
    </div>}

    {card !== null && <div className="pq-card" key={"c" + card}>
      <small>{WORLD_CARDS[card].weeks}</small>
      <h2>{WORLD_CARDS[card].name}</h2>
      <p>{WORLD_CARDS[card].problem}</p>
    </div>}

    {phase === "preroll" && <section className="pq-preroll">
      <p className="pq-presents">Elm Discovery Lab presents</p>
      <h1>Star Quests</h1>
      <p className="pq-season">Season One · The Universe Builders</p>
      <button className="pq-begin" disabled={!load.done && load.p < 100} onClick={begin}>
        {load.done || load.p >= 100 ? "Begin the story" : `Preparing the worlds… ${Math.round(load.p)}%`}
      </button>
      <p className="pq-hint">Best with sound on · about 80 seconds</p>
    </section>}

    {phase === "menu" && <section className="pq-menu">
      <p className="pq-eyebrow">Season One · The Universe Builders</p>
      <h2>Four worlds are waiting.</h2>
      <div className="pq-worlds">
        {WORLD_CARDS.map((w, i) => (
          <article key={w.id} className={i === 0 ? "pq-world pq-world-open" : "pq-world"}>
            <small>{w.weeks}</small>
            <h3>{w.name}</h3>
            <p>{w.problem}</p>
            {i === 0 ? <a className="pq-go" href="/space">Begin with the stars →</a> : <span className="pq-locked">Restore {WORLD_CARDS[i - 1].name} to unlock</span>}
          </article>
        ))}
      </div>
      <button className="pq-replay" onClick={replay}>↺ Watch the story again</button>
    </section>}
  </main>;
}
