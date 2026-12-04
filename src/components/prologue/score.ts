"use client";
import type * as ToneNS from "tone";

/**
 * An original score, synthesised live in the browser (no licensed audio needed).
 * Pads + sub + FM bells + a soft arpeggio, all through one long reverb, re-voiced per story cue.
 */
export type Cue = "open" | "fall" | "silence" | "robo" | "need" | "tour" | "finale" | "menu";

const PROGRESSIONS = {
  bright: [["D3", "A3", "E4", "F#4", "C#5"], ["B2", "F#3", "D4", "A4", "C#5"], ["G2", "D3", "B3", "F#4", "A4"], ["A2", "E3", "C#4", "E4", "B4"]],
  dark: [["D3", "A3", "F4", "C5"], ["A#2", "F3", "D4", "A4"], ["G2", "D3", "A#3", "F4"], ["A2", "E3", "C#4", "G4"]],
  hope: [["G2", "D3", "B3", "F#4", "A4"], ["A2", "E3", "C#4", "E4", "B4"], ["B2", "F#3", "D4", "A4", "C#5"], ["D3", "A3", "E4", "F#4", "C#5"]],
};
const SPARKLE = ["D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6"];
const CHIRP = ["D5", "E5", "F#5", "A5", "B5", "D6"];

type Prog = keyof typeof PROGRESSIONS;

export class Score {
  private T: typeof ToneNS | null = null;
  private nodes: { dispose(): void }[] = [];
  private master!: ToneNS.Volume;
  private pad!: ToneNS.PolySynth;
  private padFilter!: ToneNS.Filter;
  private sub!: ToneNS.Synth;
  private bell!: ToneNS.PolySynth<ToneNS.FMSynth>;
  private arp!: ToneNS.Synth;
  private pulse!: ToneNS.MembraneSynth;
  private voice!: ToneNS.Synth;
  private noise!: ToneNS.Noise;
  private noiseFilter!: ToneNS.Filter;
  private noiseEnv!: ToneNS.AmplitudeEnvelope;
  private prog: Prog = "bright";
  private step = 0;
  private bellProb = 0.4;
  private arpOn = false;
  private pulseOn = false;
  private padOn = true;
  ready = false;
  private voiceOut: ToneNS.Gain | null = null;
  private voiceBufs = new Map<string, AudioBuffer>();
  private voiceBytes = new Map<string, Promise<ArrayBuffer | null>>();
  private speaking: AudioBufferSourceNode | null = null;

  /** Start downloading a voice line now (before audio is unlocked); it is decoded on demand. */
  prefetchVoice(id: string, url: string) {
    if (this.voiceBytes.has(id)) return;
    this.voiceBytes.set(id, fetch(url).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  }

  private async decodeVoices() {
    if (!this.T) return;
    const ctx = this.T.getContext().rawContext as AudioContext;
    await Promise.all([...this.voiceBytes.entries()].map(async ([id, p]) => {
      const bytes = await p;
      if (!bytes || this.voiceBufs.has(id)) return;
      try { this.voiceBufs.set(id, await ctx.decodeAudioData(bytes.slice(0))); } catch { /* unplayable — captions still show */ }
    }));
  }

  /** Speak a line if its audio is ready. Ducks the music underneath. Returns false if not available. */
  say(id: string) {
    if (!this.ready || !this.T || !this.voiceOut) return false;
    const buf = this.voiceBufs.get(id);
    if (!buf) { void this.decodeVoices(); return false; }
    const ctx = this.T.getContext().rawContext as AudioContext;
    try { this.speaking?.stop(); } catch { /* already stopped */ }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect((this.voiceOut.input as unknown as AudioNode));
    src.start();
    this.speaking = src;
    this.master.volume.cancelScheduledValues(this.T.now());
    this.master.volume.rampTo(-12, 0.35);
    this.master.volume.rampTo(-5, 1.2, this.T.now() + buf.duration);
    return true;
  }

  async start() {
    if (this.ready) return;
    const T = await import("tone");
    this.T = T;
    await T.start();
    const limiter = new T.Limiter(-2).toDestination();
    this.master = new T.Volume(-5).connect(limiter);
    const reverb = new T.Reverb({ decay: 9, preDelay: 0.04, wet: 0.6 }).connect(this.master);
    await reverb.ready;
    const delay = new T.FeedbackDelay("8n.", 0.38).connect(reverb);
    delay.wet.value = 0.32;
    this.padFilter = new T.Filter(1200, "lowpass").connect(reverb);
    const chorus = new T.Chorus(0.3, 3.5, 0.5).connect(this.padFilter).start();
    this.pad = new T.PolySynth(T.Synth).connect(chorus);
    this.pad.set({
      oscillator: { type: "fatsawtooth", count: 3, spread: 22 } as unknown as ToneNS.SynthOptions["oscillator"],
      envelope: { attack: 2.6, decay: 1.2, sustain: 0.85, release: 5 },
    });
    this.pad.volume.value = -21;
    this.sub = new T.Synth({ oscillator: { type: "sine" } as ToneNS.SynthOptions["oscillator"], envelope: { attack: 3, decay: 0.5, sustain: 1, release: 6 } }).connect(this.master);
    this.sub.volume.value = -17;
    this.bell = new T.PolySynth(T.FMSynth).connect(delay);
    this.bell.set({ harmonicity: 3.01, modulationIndex: 7, envelope: { attack: 0.004, decay: 1.8, sustain: 0, release: 2.4 }, modulationEnvelope: { attack: 0.002, decay: 0.4, sustain: 0, release: 0.4 } });
    this.bell.volume.value = -25;
    const arpFilter = new T.Filter(2400, "lowpass").connect(delay);
    this.arp = new T.Synth({ oscillator: { type: "triangle" } as ToneNS.SynthOptions["oscillator"], envelope: { attack: 0.006, decay: 0.28, sustain: 0, release: 0.4 } }).connect(arpFilter);
    this.arp.volume.value = -24;
    this.pulse = new T.MembraneSynth({ pitchDecay: 0.06, octaves: 3, envelope: { attack: 0.001, decay: 0.7, sustain: 0, release: 0.2 } }).connect(reverb);
    this.pulse.volume.value = -19;
    this.voice = new T.Synth({ oscillator: { type: "sine" } as ToneNS.SynthOptions["oscillator"], envelope: { attack: 0.004, decay: 0.07, sustain: 0.3, release: 0.08 } }).connect(reverb);
    this.voice.volume.value = -21;
    this.voice.portamento = 0.03;
    this.noiseEnv = new T.AmplitudeEnvelope({ attack: 0.4, decay: 0.3, sustain: 0.4, release: 0.9 }).connect(reverb);
    this.noiseFilter = new T.Filter(400, "bandpass").connect(this.noiseEnv);
    this.noiseFilter.Q.value = 1.4;
    this.noise = new T.Noise("pink").connect(this.noiseFilter).start();
    this.noise.volume.value = -14;
    this.nodes.push(limiter, this.master, reverb, delay, this.padFilter, chorus, this.pad, this.sub, this.bell, arpFilter, this.arp, this.pulse, this.voice, this.noiseEnv, this.noiseFilter, this.noise);

    this.voiceOut = new T.Gain(1.15).connect(limiter);
    this.nodes.push(this.voiceOut);
    void this.decodeVoices();

    const transport = T.getTransport();
    transport.bpm.value = 76;
    const chordLoop = new T.Loop(time => {
      const chord = PROGRESSIONS[this.prog][this.step % 4];
      if (this.padOn) {
        this.pad.triggerAttackRelease(chord, 5.6, time);
        this.sub.triggerAttackRelease(T.Frequency(chord[0]).transpose(-12).toNote(), 5.6, time);
      }
      this.step++;
    }, 6).start(0);
    const sparkle = new T.Loop(time => {
      if (Math.random() < this.bellProb) this.bell.triggerAttackRelease(SPARKLE[Math.floor(Math.random() * SPARKLE.length)], "8n", time, 0.35 + Math.random() * 0.3);
    }, 1.1).start(1.5);
    const arpLoop = new T.Loop(time => {
      if (!this.arpOn) return;
      const chord = PROGRESSIONS[this.prog][(this.step + 3) % 4];
      const n = Math.floor(transport.ticks / (transport.PPQ / 2)) % 8;
      const order = [0, 2, 3, 4, 3, 2, 1, 2];
      const note = T.Frequency(chord[order[n] % chord.length]).transpose(12).toNote();
      this.arp.triggerAttackRelease(note, "16n", time, 0.5 + (n === 0 ? 0.3 : 0));
    }, "8n").start(0);
    const pulseLoop = new T.Loop(time => { if (this.pulseOn) this.pulse.triggerAttackRelease("D1", "8n", time, 0.6); }, "2n").start(0);
    this.nodes.push(chordLoop, sparkle, arpLoop, pulseLoop);
    transport.start("+0.05");
    this.ready = true;
  }

  cue(c: Cue) {
    if (!this.ready || !this.T) return;
    const ramp = (v: number, s: number) => this.pad.volume.rampTo(v, s);
    switch (c) {
      case "open": this.prog = "bright"; this.padOn = true; this.bellProb = 0.45; this.arpOn = false; this.pulseOn = false; this.padFilter.frequency.rampTo(1300, 4); ramp(-21, 3); break;
      case "fall": this.prog = "dark"; this.bellProb = 0.06; this.arpOn = false; this.padFilter.frequency.rampTo(480, 7); break;
      case "silence": this.bellProb = 0; ramp(-44, 3.5); this.padOn = false; break;
      case "robo": this.padOn = true; this.prog = "bright"; this.step = 0; this.padFilter.frequency.rampTo(950, 5); ramp(-22, 5); this.motif(); break;
      case "need": this.prog = "hope"; this.bellProb = 0.3; this.arpOn = true; this.padFilter.frequency.rampTo(2300, 9); ramp(-20, 4); break;
      case "tour": this.prog = "hope"; this.arpOn = true; this.pulseOn = true; this.bellProb = 0.22; this.padFilter.frequency.rampTo(2600, 3); break;
      case "finale": this.prog = "bright"; this.step = 0; this.arpOn = true; this.pulseOn = true; this.bellProb = 0.5; this.padFilter.frequency.rampTo(3400, 4); ramp(-17, 3); this.motif(); break;
      case "menu": this.prog = "bright"; this.arpOn = true; this.pulseOn = false; this.bellProb = 0.3; this.padFilter.frequency.rampTo(1500, 6); ramp(-22, 6); break;
    }
  }

  /** A four-note "Robo" motif — his theme. */
  motif() {
    if (!this.T) return;
    const now = this.T.now();
    ["F#5", "A5", "D6", "E6"].forEach((n, i) => this.bell.triggerAttackRelease(n, "8n", now + 0.05 + i * 0.32, 0.7));
  }

  /** Soft robotic chirps when Robo speaks. */
  chirp(syllables = 5) {
    if (!this.ready || !this.T) return;
    const now = this.T.now();
    for (let i = 0; i < syllables; i++) this.voice.triggerAttackRelease(CHIRP[Math.floor(Math.random() * CHIRP.length)], 0.06, now + i * 0.085, 0.6);
  }

  /** Air rushing past on a cut. */
  whoosh() {
    if (!this.ready || !this.T) return;
    this.noiseFilter.frequency.cancelScheduledValues(this.T.now());
    this.noiseFilter.frequency.setValueAtTime(250, this.T.now());
    this.noiseFilter.frequency.exponentialRampTo(2600, 0.9);
    this.noiseEnv.triggerAttackRelease(0.5);
  }

  setMuted(m: boolean) {
    if (this.master) this.master.mute = m;
    if (this.voiceOut) this.voiceOut.gain.value = m ? 0 : 1.15;
  }

  dispose() {
    if (!this.T) return;
    this.T.getTransport().stop();
    this.T.getTransport().cancel();
    this.nodes.forEach(n => n.dispose());
    this.nodes = [];
    this.ready = false;
  }
}
