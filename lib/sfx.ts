// Handling sounds, synthesised with the Web Audio API (no audio files).
// Browsers only allow sound after the visitor's first click, tap or key press,
// so the audio context is created then; until that happens the effects stay silent.

export type SoundName = "sleeve" | "land" | "needle";

export type Sfx = { play: (name: SoundName) => void; dispose: () => void };

type AudioCtor = typeof AudioContext;

export function createSfx(): Sfx {
  let ac: AudioContext | null = null;
  let out: GainNode;
  let noiseBuf: AudioBuffer;
  let crackleBuf: AudioBuffer;

  const build = (ctx: AudioContext) => {
    out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(ctx.destination);
    const sr = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, sr, sr);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
    // record surface noise with a few pops, fading out
    const n = Math.floor(sr * 0.9);
    crackleBuf = ctx.createBuffer(1, n, sr);
    const d = crackleBuf.getChannelData(0);
    let f = 0;
    for (let i = 0; i < n; i++) {
      f += (Math.random() * 2 - 1 - f) * 0.25;
      d[i] = f * 0.03 * (1 - i / n);
    }
    for (let j = 0; j < 22; j++) {
      const at = Math.floor(Math.random() * n * 0.8), amp = 0.05 + Math.random() ** 3 * 0.35, len = 8 + Math.floor(Math.random() * 30);
      for (let q = 0; q < len && at + q < n; q++) d[at + q] += amp * Math.exp(-q / (len / 4)) * (q % 2 ? -0.6 : 1);
    }
  };

  const unlock = () => {
    try {
      if (!ac) {
        const A: AudioCtor | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
        if (!A) return;
        ac = new A();
        build(ac);
      }
      if (ac.state !== "running") ac.resume().catch(() => {});
    } catch {
      ac = null;
    }
  };
  const events = ["pointerdown", "keydown", "touchend"] as const;
  events.forEach((ev) => addEventListener(ev, unlock, { passive: true }));

  const noise = (ctx: AudioContext, at: number, dur: number, type: BiquadFilterType, freq: number, q: number, vol: number, att = 0.005) => {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = freq;
    fl.Q.value = q;
    const g = ctx.createGain(), t0 = ctx.currentTime + at;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl).connect(g).connect(out);
    s.start(t0, Math.random() * 0.4);
    s.stop(t0 + dur + 0.05);
  };
  const thud = (ctx: AudioContext, at: number, freq: number, vol: number, dur: number) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + at;
    o.frequency.setValueAtTime(freq * 1.8, t0);
    o.frequency.exponentialRampToValueAtTime(freq, t0 + 0.06);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  };
  const crackle = (ctx: AudioContext, at: number) => {
    const s = ctx.createBufferSource();
    s.buffer = crackleBuf;
    const fl = ctx.createBiquadFilter();
    fl.type = "highpass";
    fl.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.value = 0.8;
    s.connect(fl).connect(g).connect(out);
    s.start(ctx.currentTime + at);
  };

  const sounds: Record<SoundName, (ctx: AudioContext) => void> = {
    // the record sliding out of the cardboard sleeve
    sleeve: (c) => {
      noise(c, 0, 0.55, "bandpass", 2400, 0.7, 0.15, 0.14);
      noise(c, 0.2, 0.5, "bandpass", 3800, 0.9, 0.09, 0.12);
      noise(c, 0.62, 0.08, "lowpass", 700, 0.7, 0.12, 0.004);
    },
    // the centre hole dropping over the spindle and the record settling on the mat
    land: (c) => {
      noise(c, 0, 0.03, "highpass", 3000, 0.7, 0.14, 0.002);
      thud(c, 0.04, 55, 0.5, 0.32);
      noise(c, 0.04, 0.07, "lowpass", 900, 0.7, 0.16, 0.004);
    },
    // the stylus touching the groove, then a little surface crackle
    needle: (c) => {
      noise(c, 0, 0.03, "highpass", 1800, 0.7, 0.35, 0.001);
      thud(c, 0, 70, 0.3, 0.16);
      crackle(c, 0.05);
    },
  };

  return {
    play(name) {
      try {
        if (ac && ac.state === "running") sounds[name](ac);
      } catch {
        // a sound effect is never worth breaking the page
      }
    },
    dispose() {
      events.forEach((ev) => removeEventListener(ev, unlock));
      ac?.close().catch(() => {});
      ac = null;
    },
  };
}
