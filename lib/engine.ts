// The scroll engine. Everything that moves is driven from one requestAnimationFrame
// loop that writes styles straight to the DOM: no React state per frame, so the
// page never re-renders while it animates. React draws the scene once; this runs it.

import {
  ANG0, ARM, COV, CW, D, DECK, E, G, HOLE, NEEDLE, PC, PEND, PS, T, TIP,
  aMax, angFor, capAlpha, clamp, dC, elFor, homography, lerp, matrix3d, norm, rFor, recAt, recCenter, seg,
  type Ease, type Pt, type RecPose, type Vec3,
} from "./geometry";
import { createSfx } from "./sfx";

/** Elements tagged with data-r="name" in the markup. Some are SVG elements; only the shared Element/style API is used. */
type Refs = Record<string, HTMLElement>;

type Tween = { o: Record<string, number>; from: Record<string, number>; to: Record<string, number>; ms: number; e: Ease; t0: number; res: () => void };
type CamKey = { p: number; c: Vec3 | "rec"; s: number; rx: number; ry: number };

type State = {
  p: number; pT: number; prevP: number;
  spin: number; plat: number; speed: number; sv: number; rpm: number;
  motor: boolean; needle: boolean; elapsed: number; live: boolean; onPlat: boolean; ending: boolean; open: boolean;
  arm: { a: number; lift: number };
  tweens: Tween[];
  drag: { x: number; y: number; moved: boolean } | null;
  skipClick: boolean; armSeq: number;
  /** pointer parallax: current and target */
  px: number; py: number; tx: number; ty: number;
  last: number; t0: number;
  /** times (ms) of the landing impact, the needle touch and the finale */
  imp: number; touch: number; finAt: number;
  impOn: boolean; dotsLit: boolean | null;
  /** centre and radius of the label hole on screen, while the close-up is shown */
  hc: Pt | null; hr: number;
  shown: string;
};

/** Starts the scene. Returns a cleanup that stops the loop and removes every listener. */
export function startVinyl(): () => void {
  const byId = <T extends HTMLElement = HTMLElement>(id: string) => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`#${id} is missing`);
    return el as T;
  };
  const R: Refs = {};
  document.querySelectorAll<HTMLElement>("[data-r]").forEach((e) => { R[e.dataset.r!] = e; });
  const stage = byId("stage"), track = byId("track"), world = byId("world");
  const caps = [0, 1, 2, 3, 4, 5, 6].map((i) => byId("c" + i));
  const playBtn = byId<HTMLButtonElement>("play");
  const spds = [...document.querySelectorAll<HTMLButtonElement>(".spd")];
  const hintEl = byId("hint"), subEl = byId("sub"), timeEl = byId("time"), rpmEl = byId("rpm");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SNAP = location.hash === "#snap";

  const life = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) =>
    el.addEventListener(ev, fn as EventListener, { signal: life.signal });
  const sfx = createSfx();

  const k: State = {
    p: 0, pT: 0, prevP: 0, spin: 0, plat: 0, speed: 0, sv: 0, rpm: 1,
    motor: false, needle: false, elapsed: 0, live: false, onPlat: false, ending: false, open: false,
    arm: { a: 0, lift: 0 }, tweens: [], drag: null, skipClick: false, armSeq: 0,
    px: 0, py: 0, tx: 0, ty: 0, last: 0, t0: 0, imp: 0, touch: 0, finAt: 0, impOn: false, dotsLit: null,
    hc: null, hr: 0, shown: "",
  };

  // ---------- tweens (for the tonearm) ----------
  const now = () => performance.now();
  const tw = (o: Record<string, number>, to: Record<string, number>, ms: number, e: Ease) => {
    k.tweens.forEach((t) => { if (t.o === o) for (const q in to) delete t.to[q]; });
    return new Promise<void>((res) => {
      const from: Record<string, number> = {};
      for (const q in to) from[q] = o[q];
      k.tweens.push({ o, from, to: { ...to }, ms: reduce ? Math.min(ms, 120) : ms, e, t0: now(), res });
    });
  };
  const stopTw = (o: object) => {
    k.tweens = k.tweens.filter((t) => { if (t.o === o) { t.res(); return false; } return true; });
  };

  /** Converts a screen point to deck coordinates, using three markers on the deck. */
  const deckLocal = (cx: number, cy: number): Pt | null => {
    const c = (el: HTMLElement): Pt => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
    const p = c(R.mP), x = c(R.mX), y = c(R.mY);
    const a = [x[0] - p[0], x[1] - p[1]], b = [y[0] - p[0], y[1] - p[1]], det = a[0] * b[1] - a[1] * b[0];
    if (Math.abs(det) < 1e-3) return null;
    const dx = cx - p[0], dy = cy - p[1];
    return [310 - (100 * (dx * b[1] - dy * b[0])) / det, 45 + (100 * (a[0] * dy - a[1] * dx)) / det];
  };

  // ---------- camera ----------
  let keys: CamKey[] = [], vw = 0, vh = 0, X0 = 0, Y0 = 0;
  function layout() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    const wide = vw >= 900;
    X0 = wide ? vw * 0.62 : vw / 2; Y0 = wide ? vh * 0.52 : vh * 0.42;
    world.style.left = X0 - 210 + "px"; world.style.top = Y0 - 450 + "px";
    const aw = wide ? vw * 0.62 : vw, ah = wide ? vh : vh * 0.74;
    const END: Vec3 = wide ? DECK : [210, 548, 0];
    const fit = (w: number, h: number, fw: number, fh: number) => Math.min((aw * fw) / w, (ah * fh) / h);
    keys = [
      { p: 0, c: COV, s: fit(230, 230, 0.74, 0.62), rx: 0, ry: 0 },
      { p: 0.12, c: COV, s: fit(230, 230, 0.7, 0.58), rx: 2, ry: -6 },
      { p: 0.24, c: COV, s: fit(230, 230, 0.68, 0.56), rx: 6, ry: 10 },
      { p: 0.36, c: [210, 262, 0], s: fit(230, 290, 0.72, 0.64), rx: 0, ry: 0 },
      { p: 0.5, c: "rec", s: fit(260, 330, 0.82, 0.74), rx: 6, ry: -8 },
      { p: 0.63, c: "rec", s: fit(300, 300, 0.86, 0.64), rx: 12, ry: 6 },
      { p: 0.71, c: DECK, s: fit(340, 300, 0.9, 0.62), rx: 4, ry: 0 },
      { p: 0.79, c: ARM, s: fit(190, 190, 0.92, 0.66), rx: -10, ry: -16 },
      { p: 0.885, c: NEEDLE, s: fit(170, 170, 0.92, 0.66), rx: -14, ry: -26 },
      { p: 0.95, c: END, s: fit(380, 330, 0.94, wide ? 0.7 : 0.6), rx: wide ? 0 : -14, ry: 0 },
      { p: 1, c: END, s: fit(380, 330, 0.94, wide ? 0.7 : 0.6), rx: wide ? 0 : -14, ry: 0 },
    ];
  }
  function camAt(p: number, r: RecPose) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].p) i++;
    const a = keys[i], b = keys[i + 1], t = E.io2(seg(p, a.p, b.p));
    const ca = a.c === "rec" ? recCenter(r) : a.c, cb = b.c === "rec" ? recCenter(r) : b.c;
    return { c: [0, 1, 2].map((j) => lerp(ca[j], cb[j], t)) as Vec3, s: lerp(a.s, b.s, t), rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t) };
  }

  // ---------- turntable controls ----------
  let uiKey = "";
  function ui() {
    const can = k.live && (k.needle || k.motor);
    const key = [k.live, k.needle, k.motor, k.rpm].join();
    if (key === uiKey) return;
    uiKey = key;
    playBtn.disabled = !can;
    playBtn.style.background = can ? "#e39b94" : "#6b5244";
    playBtn.style.boxShadow = k.motor ? "0 3px 0 #1c1815,0 0 16px rgba(227,155,148,.65)" : "0 3px 0 #1c1815";
    playBtn.setAttribute("aria-label", k.motor ? "Pause" : "Play");
    R.icPause.style.display = k.motor ? "block" : "none";
    R.icPlay.style.display = k.motor ? "none" : "block";
    R.led.style.background = k.motor ? "#e0aa52" : "#3b211a";
    R.led.style.boxShadow = k.motor ? "0 0 8px #e0aa52" : "none";
    const v = k.rpm > 1 ? "45" : "33";
    spds.forEach((b) => {
      const sel = b.dataset.v === v;
      b.setAttribute("aria-pressed", String(sel));
      b.style.cssText =
        'width:46px;height:32px;flex:none;padding:0;border-radius:7px;font:500 14px/1 "IBM Plex Mono",monospace;cursor:pointer;box-shadow:0 3px 0 #1c1815;' +
        (sel ? "background:#2a1a12;color:#efb3ab;border:1.5px solid #e39b94" : "background:#3a2417;color:#e9d9c3;border:1.5px solid rgba(241,227,207,.25)");
    });
    rpmEl.textContent = v === "45" ? "45" : "33⅓";
    const [h, s] = !k.needle
      ? k.motor
        ? ["The platter is spinning.", "Drop the needle: drag the arm onto the edge."]
        : ["Your turn.", "Drag the arm onto the edge of the record, or tap it once."]
      : !k.motor
        ? ["The needle is on the record.", "Press Play, next to 33 and 45."]
        : ["Side A is spinning.", "Switch to 45, or press pause and watch it slow down."];
    hintEl.textContent = h;
    subEl.textContent = s;
  }

  // ---------- tonearm ----------
  async function placeNeedle(rad: number) {
    const tok = ++k.armSeq;
    await tw(k.arm, { lift: 1 }, 200, E.o2);
    await tw(k.arm, { a: angFor(rad) }, 750, E.io2);
    if (tok !== k.armSeq) return;
    await drop(rad);
  }
  async function drop(rad: number) {
    const tok = k.armSeq;
    await tw(k.arm, { lift: 0 }, 380, E.i2);
    if (tok !== k.armSeq || !k.onPlat || !k.live) return;
    k.elapsed = elFor(rad);
    k.needle = true;
    sfx.play("needle");
  }
  async function armHome() {
    ++k.armSeq;
    k.needle = false;
    if (k.arm.a < 0.5 && k.arm.lift < 0.05) return;
    await tw(k.arm, { lift: 1 }, 200, E.o2);
    await tw(k.arm, { a: 0 }, 750, E.io2);
    await tw(k.arm, { lift: 0 }, 300, E.i2);
  }
  function endSide() {
    if (k.ending) return;
    k.ending = true;
    armHome().then(() => { k.motor = false; k.elapsed = 0; k.ending = false; });
  }

  const arm = R.arm;
  on(arm, "pointerdown", (e) => {
    if (!k.live) return;
    k.drag = { x: e.clientX, y: e.clientY, moved: false };
    try { arm.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
  });
  on(arm, "pointermove", (e) => {
    const d = k.drag;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      d.moved = true; ++k.armSeq; stopTw(k.arm);
      k.needle = false;
      tw(k.arm, { lift: 1 }, 150, E.o2);
    }
    const L = deckLocal(e.clientX, e.clientY);
    if (!L) return;
    k.arm.a = clamp((Math.atan2(-(L[0] - 310), L[1] - 45) * 180) / Math.PI, 0, aMax);
  });
  const armUp = (e: PointerEvent) => {
    const d = k.drag;
    if (!d) return;
    k.drag = null;
    try { arm.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    if (!d.moved) return;
    k.skipClick = true;
    const rad = dC(k.arm.a);
    if (k.onPlat && k.live && rad <= G.R0 + 10 && rad >= G.R1) { drop(Math.min(rad, G.R0)); return; }
    const tok = k.armSeq;
    tw(k.arm, { a: 0 }, 600, E.io2).then(() => { if (tok === k.armSeq) tw(k.arm, { lift: 0 }, 300, E.i2); });
  };
  on(arm, "pointerup", armUp);
  on(arm, "pointercancel", armUp);
  on(arm, "click", () => {
    if (k.skipClick) { k.skipClick = false; return; }
    if (!k.live) return;
    if (k.needle) armHome(); else placeNeedle(G.R0);
  });
  on(playBtn, "click", () => {
    if (!k.live || !(k.needle || k.motor)) return;
    k.motor = !k.motor;
    playBtn.classList.remove("press");
    void playBtn.offsetWidth; // restart the press animation
    playBtn.classList.add("press");
  });
  spds.forEach((b) => on(b, "click", () => {
    if (!k.live) return;
    k.rpm = b.dataset.v === "45" ? 1.35 : 1;
  }));
  // tapping the sleeve jumps straight to the turntable (or back to the start)
  on(R.cover, "click", () => {
    const top = track.getBoundingClientRect().top + scrollY, range = track.offsetHeight - stage.clientHeight;
    scrollTo({ top: top + range * (k.p < T.live * PS ? ((T.live + 0.02) * PS) / PEND : 0), behavior: reduce ? "auto" : "smooth" });
  });
  on(stage, "pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    k.tx = (e.clientX / vw) * 2 - 1;
    k.ty = (e.clientY / vh) * 2 - 1;
  });
  on(stage, "pointerleave", () => { k.tx = 0; k.ty = 0; });

  // "Start over": a moment of darkness, then straight back to the first scene, without scrolling back
  let jumping = false;
  async function crate() {
    if (jumping) return;
    jumping = true;
    const ov = byId("crate");
    const toTop = () => { scrollTo({ top: 0, behavior: "instant" }); k.pT = k.p = k.prevP = 0; k.finAt = 0; };
    if (reduce) { toTop(); jumping = false; return; }
    ov.style.visibility = "visible";
    await ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-in", fill: "forwards" }).finished;
    toTop();
    await new Promise((r) => setTimeout(r, 160));
    await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 750, easing: "ease-out", fill: "forwards" }).finished;
    ov.style.visibility = "hidden";
    ov.getAnimations().forEach((a) => a.cancel());
    jumping = false;
  }
  on(byId("again"), "click", crate);

  /** Fits the attic's viewBox to the screen so every instrument stays in view. */
  function eggLayout() {
    const a = Math.max(0.2, R.egg.clientWidth / Math.max(1, R.egg.clientHeight));
    // smallest area that must stay visible: every instrument, the lamp and a strip of floor
    const MW = 384, MH = 320, CX = 194, BOTTOM = 304;
    const w = a > MW / MH ? MH * a : MW, h = w / a;
    R.roomSvg.setAttribute("viewBox", `${(CX - w / 2).toFixed(1)} ${(BOTTOM - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  }

  // ---------- main loop ----------
  let raf = 0;
  function frame(t: number) {
    const dt = Math.min(0.05, (t - (k.last || t)) / 1000);
    k.last = t;
    const range = Math.max(1, track.offsetHeight - stage.clientHeight);
    k.pT = clamp(-track.getBoundingClientRect().top / range) * PEND;
    k.p += (k.pT - k.p) * (reduce || SNAP ? 1 : 1 - Math.exp(-dt * 7));
    if (Math.abs(k.pT - k.p) < 1e-4) k.p = k.pT;
    const P = k.p, p = Math.min(1, P / PS), S = t / 1000;

    k.tweens = k.tweens.filter((w) => {
      const q = Math.min(1, (t - w.t0) / w.ms), e = w.e(q);
      for (const key in w.to) w.o[key] = w.from[key] + (w.to[key] - w.from[key]) * e;
      if (q >= 1 || !Object.keys(w.to).length) { w.res(); return false; }
      return true;
    });

    // thresholds: turntable state and sounds
    const prev = k.prevP;
    k.prevP = p;
    if (prev < T.slide[0] && p >= T.slide[0]) sfx.play("sleeve");
    if (prev < T.onPlat && p >= T.onPlat) { k.imp = t; sfx.play("land"); }
    if (prev < T.demo[3] && p >= T.demo[3] && P < D.dive[0]) { k.touch = t; k.motor = true; sfx.play("needle"); }
    if (p < T.demo[3] - 0.005) { k.touch = 0; if (!k.live && k.motor) k.motor = false; }
    if (p < T.onPlat - 0.005) k.imp = 0;
    const L = k.imp && !reduce ? (t - k.imp) / 1000 : 9;
    k.onPlat = p >= T.onPlat;
    const live = p >= T.live && P < D.dive[0] + 0.01;
    if (live !== k.live) {
      k.live = live;
      stage.classList.toggle("live", live);
      const keep = () => {
        ++k.armSeq; stopTw(k.arm); k.drag = null; k.arm.lift = 0;
        if (!k.needle) { k.arm.a = ANG0; k.elapsed = 0; k.needle = true; }
      };
      if (live) keep(); // reached the end: the needle sits on the edge of the record
      else if (P >= D.dive[0]) keep(); // diving in: the needle stays down and the record keeps turning under it
      else {
        ++k.armSeq; stopTw(k.arm); k.arm.a = ANG0; k.arm.lift = 0;
        k.needle = false;
        k.motor = false;
      }
    }
    if (!k.onPlat && k.motor) k.motor = false;
    if (P >= D.open[1] && k.motor) k.motor = false;

    // motor: a damped spring towards the chosen speed
    const tgt = k.motor ? k.rpm : 0, wn = k.motor ? 3.4 : 2.3;
    k.sv += ((tgt - k.speed) * wn * wn - 2 * wn * k.sv) * dt;
    k.speed = Math.max(0, k.speed + k.sv * dt);
    if (!k.motor && k.speed < 0.002 && Math.abs(k.sv) < 0.02) { k.speed = 0; k.sv = 0; }
    const om = 200 * k.speed * dt;
    const settle = L < 3 ? 120 * Math.exp(-L * 2.4) * dt : 0;
    k.plat = (k.plat + om + settle) % 360;
    if (k.onPlat) k.spin = (k.spin + om + settle) % 360;
    if (k.needle && !k.drag) {
      k.elapsed += dt * k.speed;
      if (k.elapsed >= G.SIDE) endSide();
      else k.arm.a = angFor(rFor(k.elapsed));
    }

    // sleeve
    const f = 1 - Math.exp(-dt * 4);
    k.px += (k.tx - k.px) * f;
    k.py += (k.ty - k.py) * f;
    const calm = 1 - seg(p, 0.3, 0.36), idle = reduce ? 0 : 1;
    if (!k.t0) k.t0 = t;
    const ip = reduce ? 1 : clamp((t - k.t0 - 200) / 1900), io = E.o3(ip);
    const bob = idle * calm * Math.sin(S * 1.1) * 7;
    const cMove = `translate3d(0px,${((1 - io) * 120 + bob).toFixed(2)}px,${(-(1 - io) * 700).toFixed(1)}px)`;
    const yaw = -(1 - io) * 400 + 180 * E.io2(seg(p, ...T.flip1)) + 180 * E.io2(seg(p, ...T.flip2)) + calm * (idle * Math.sin(S * 0.6) * 10 + k.px * 14);
    const pitch = calm * (6 + idle * Math.sin(S * 0.8) * 4 - k.py * 12) + (1 - io) * 30;
    const cRot = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
    const away = E.io2(seg(p, 0.5, 0.68));
    R.cover.style.transform = `translate3d(0px,${(-away * 330).toFixed(1)}px,${(-away * 260).toFixed(1)}px) rotateX(${(away * 24).toFixed(2)}deg) ${cMove} ` + cRot;

    // record
    const r = recAt(p);
    if (p < T.slide[0]) r.y += idle * (1 - seg(p, 0.05, 0.1)) * seg(ip, 0.8, 1) * (0.5 - 0.5 * Math.cos(S * 1.3)) * 18;
    const cam = camAt(p, r);
    // the dive: the camera drops straight over the spindle, turns and goes through the hole
    const d = seg(P, ...D.dive);
    let rz = 0;
    if (d > 0) {
      const dd = E.io2(d), dc = E.o3(d), SH = Math.min(vw, vh) / 70;
      cam.c = [0, 1, 2].map((j) => lerp(cam.c[j], HOLE[j], dc)) as Vec3;
      cam.s = cam.s * Math.pow(SH / cam.s, dd);
      cam.rx = lerp(cam.rx, -50, dd);
      cam.ry = lerp(cam.ry, 0, dd);
      rz = 160 * E.i2(d);
    }
    const ny = norm(yaw), ca = Math.min(1, (Math.abs(ny) + Math.abs(pitch)) / 40);
    R.glint.style.background = `radial-gradient(ellipse 55% 45% at ${(50 - ny * 1.8).toFixed(1)}% ${(28 + pitch * 1.8).toFixed(1)}%,rgba(255,255,255,${(0.1 + 0.22 * ca).toFixed(3)}),rgba(255,255,255,0) 70%),linear-gradient(${(115 + ny * 2.5).toFixed(1)}deg,rgba(255,255,255,0) 38%,rgba(255,255,255,${(0.04 + 0.14 * ca).toFixed(3)}) 50%,rgba(255,255,255,0) 62%)`;
    const inS = p < T.slide[0];
    const ya = (inS ? ny : 0) + cam.ry * 1.6, xa = (inS ? pitch : r.rx * 0.3) + cam.rx, ra = Math.min(1, (Math.abs(ya) + Math.abs(xa)) / 35);
    R.sheen.style.transform = `translateZ(.3px) rotate(${(ya * 1.6 - xa * 0.8 + r.twist * 0.3).toFixed(2)}deg)`;
    R.sheen.style.opacity = (0.55 + 0.45 * ra).toFixed(3);
    R.glare.style.background = `radial-gradient(ellipse 70% 32% at ${(50 - ya * 1.8).toFixed(1)}% ${(30 + xa * 1.6).toFixed(1)}%,rgba(255,255,255,${(0.05 + 0.2 * ra).toFixed(3)}),rgba(255,255,255,0) 72%)`;
    const z = r.z + r.arc;
    const sp1 = Math.min(1, k.speed);
    R.rec.style.transform =
      `translate3d(0px,${G.inY}px,0px) ${cMove} ${cRot} translate3d(0px,${-G.inY}px,0px) ` +
      `translate3d(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${r.rx.toFixed(2)}deg) translateZ(${(r.lift + r.zb).toFixed(2)}px)`;
    const spinDeg = k.spin + r.twist + 720 * E.i2(d);
    R.spin.style.transform = `rotate(${spinDeg.toFixed(2)}deg)`;
    R.plat.style.transform = `rotate(${k.plat.toFixed(2)}deg)`;
    // the rim lights glow steadily while the motor runs (a CSS transition fades them)
    if (k.dotsLit !== k.motor) { k.dotsLit = k.motor; R.dots.classList.toggle("lit", k.motor); }
    const off = Math.hypot(r.x - PC.x, r.y - PC.y, r.z - PC.z);
    R.recSh.style.opacity = ((r.rx / 50) ** 4 * Math.max(0, 1 - r.lift / 80) * Math.max(0, 1 - off / 120) * 0.85).toFixed(3);
    R.recSh.style.transform = `translateZ(1.5px) translate(${(r.lift * 0.25).toFixed(1)}px,${(r.lift * 0.35).toFixed(1)}px) scale(${(1 + r.lift / 300).toFixed(3)})`;

    // the arm: it demonstrates in its own scene, then it is yours
    // on scroll: the lever lifts the arm, it swings over the record, hovers and lowers the needle into the first groove
    const [d0, d1, d2, d3] = T.demo;
    const up = E.o2(seg(p, d0, d1 + 0.01)), sw = seg(p, d1, d2), dn = seg(p, d2, d3);
    const mine = k.live || P >= D.dive[0];
    let aA: number, aL: number;
    if (mine) { aA = k.arm.a; aL = k.arm.lift; }
    else {
      aA = ANG0 * E.io2(sw) + 2.4 * Math.sin(sw * Math.PI) * (1 - sw);
      aL = up * (1 - E.i2(dn)) + 0.06 * Math.sin(S * 3.1) * up * (1 - dn);
    }
    const wob = L < 3 ? Math.exp(-L * 2.6) : 0, Tc = k.touch && !reduce ? (t - k.touch) / 1000 : 9, tw2 = Tc < 2 ? Math.exp(-Tc * 3.2) : 0;
    aA += 2.2 * Math.sin(L * 13) * wob + 0.8 * Math.sin(Tc * 22) * tw2;
    aL = Math.max(aL, 0.35 * Math.abs(Math.sin(L * 9)) * wob, 0.12 * Math.abs(Math.sin(Tc * 18)) * tw2);
    if (mine && k.needle && sp1 > 0.05) aA += 0.05 * Math.sin(S * 47) * sp1;
    const down = (mine ? k.needle : p >= d3) && aL < 0.05;
    R.lever.style.transform = `translateZ(2px) rotateX(${(-12 - aL * 70).toFixed(1)}deg)`;
    R.arm.style.filter = down ? "drop-shadow(0 0 5px rgba(227,155,148,.85))" : "";
    if (Tc < 1.2) {
      const v = E.o3(clamp(Tc / 1.1));
      R.spark.style.opacity = ((1 - v) * 0.95).toFixed(3);
      R.spark.style.transform = `translateZ(3px) scale(${(0.4 + v * 2.6).toFixed(3)})`;
    } else if (R.spark.style.opacity !== "0") R.spark.style.opacity = "0";
    // landing: light ripples on the platter, the buttons light up one by one
    if (L < 3) {
      const rg = (el: HTMLElement, l: number, sc: number) => {
        const v = clamp(l / 1.1);
        el.style.opacity = (l > 0 ? (1 - v) * 0.95 : 0).toFixed(3);
        el.style.transform = `translateZ(1.6px) scale(${(0.9 + v * sc).toFixed(3)})`;
      };
      rg(R.ring1, L, 1.1);
      rg(R.ring2, L - 0.16, 1.5);
      R.glow.style.opacity = (Math.exp(-L * 2.2) * (L < 0.05 ? L / 0.05 : 1)).toFixed(3);
      const lit = (el: HTMLElement, a: number, b: number) => { el.style.filter = L > a && L < b ? "brightness(1.5) drop-shadow(0 0 6px #e39b94)" : ""; };
      lit(R.led, 0.05, 0.5); lit(spds[0], 0.35, 0.75); lit(spds[1], 0.55, 0.95); lit(playBtn, 0.75, 1.25);
      if (L < 0.5) { R.led.style.background = "#e0aa52"; R.led.style.boxShadow = "0 0 10px #e0aa52"; }
      k.impOn = true;
    } else if (k.impOn) {
      k.impOn = false;
      uiKey = "";
      [R.ring1, R.ring2, R.glow].forEach((el) => { el.style.opacity = "0"; });
      [R.led, playBtn, ...spds].forEach((el) => { el.style.filter = ""; });
    }
    R.arm.style.transform = `translateZ(${(12 + aL * 20).toFixed(2)}px) rotate(${aA.toFixed(3)}deg)`;
    R.armSh.style.transform = `translateZ(2px) translate(${(4 + aL * 12).toFixed(1)}px,${(6 + aL * 16).toFixed(1)}px) rotate(${aA.toFixed(3)}deg)`;

    // camera, with a small jolt on landing
    if (L < 1.2) cam.c[1] += 2.6 * Math.sin(L * 38) * Math.exp(-L * 6);
    world.style.transform = `scale3d(${cam.s.toFixed(4)},${cam.s.toFixed(4)},${cam.s.toFixed(4)}) rotateZ(${rz.toFixed(2)}deg) rotateX(${cam.rx.toFixed(2)}deg) rotateY(${cam.ry.toFixed(2)}deg) translate3d(${(210 - cam.c[0]).toFixed(2)}px,${(450 - cam.c[1]).toFixed(2)}px,${(-cam.c[2]).toFixed(2)}px)`;

    // when zoomed, the 3D record is swapped for one drawn at screen resolution with the exact same perspective
    R.pin.style.visibility = p >= T.onPlat - 0.02 ? "hidden" : "visible";
    const hiOn = d > 0.02;
    let sb: DOMRect | null = null; // read the stage box only when a close-up needs it
    const onStage = (el: HTMLElement): Pt => {
      sb ??= stage.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return [b.left + b.width / 2 - sb.left, b.top + b.height / 2 - sb.top];
    };
    if (hiOn) {
      const dst = [onStage(R.q0), onStage(R.q1), onStage(R.q2), onStage(R.q3)];
      const sc = Math.max(0.01, (Math.hypot(dst[1][0] - dst[0][0], dst[1][1] - dst[0][1]) + Math.hypot(dst[2][0] - dst[3][0], dst[2][1] - dst[3][1])) / 400), W = 214 * sc;
      const src = ([[-100, -100], [100, -100], [100, 100], [-100, 100]] as Pt[]).map(([u, v]): Pt => [W / 2 + u * sc, W / 2 + v * sc]);
      const h = homography(src, dst);
      if (h) {
        Object.assign(R.hi.style, { visibility: "visible", width: W.toFixed(1) + "px", height: W.toFixed(1) + "px", fontSize: sc.toFixed(4) + "px", transform: matrix3d(h) });
        R.hiSpin.style.transform = `rotate(${spinDeg.toFixed(2)}deg)`;
        const m = W / 2, wz = h[6] * m + h[7] * m + 1;
        k.hc = [(h[0] * m + h[1] * m + h[2]) / wz, (h[3] * m + h[4] * m + h[5]) / wz];
        k.hr = 3 * sc;
      }
    } else {
      k.hc = null;
      if (R.hi.style.visibility === "visible") R.hi.style.visibility = "hidden";
    }
    R.rec.style.visibility = hiOn && R.hi.style.visibility === "visible" ? "hidden" : "visible";
    let armOn = false;
    if (hiOn && R.hi.style.visibility === "visible" && P < D.open[1]) {
      const A = [0, 1, 2, 3].map((i) => onStage(R["a" + i])), xs = A.map((v) => v[0]), ys = A.map((v) => v[1]);
      armOn = Math.max(...xs) > -40 && Math.min(...xs) < vw + 40 && Math.max(...ys) > -40 && Math.min(...ys) < vh + 40;
      for (const [o, pre] of [[R.hiArm, "a"], [R.hiSh, "s"]] as const) {
        const dst = pre === "a" ? A : [0, 1, 2, 3].map((i) => onStage(R[pre + i]));
        const sa = Math.max(0.01, (Math.hypot(dst[1][0] - dst[0][0], dst[1][1] - dst[0][1]) / 60 + Math.hypot(dst[3][0] - dst[0][0], dst[3][1] - dst[0][1]) / 268) / 2);
        const h = armOn && homography([[0, 0], [60 * sa, 0], [60 * sa, 268 * sa], [0, 268 * sa]], dst);
        if (!h) { o.style.visibility = "hidden"; continue; }
        Object.assign(o.style, { visibility: "visible", width: (60 * sa).toFixed(1) + "px", height: (268 * sa).toFixed(1) + "px", transform: matrix3d(h) });
      }
      R.hiArm.style.filter = R.arm.style.filter;
    }
    if (!armOn) R.hiArm.style.visibility = R.hiSh.style.visibility = "hidden";
    R.arm.style.visibility = R.armSh.style.visibility = armOn ? "hidden" : "visible";
    const lit = seg(p, 0.6, 0.75);
    stage.style.setProperty("--lx", ((lerp(world.offsetLeft + 210, vw / 2, lit) / vw) * 100).toFixed(1) + "%");
    stage.style.setProperty("--ly", lerp(30, 62, lit).toFixed(1) + "%");

    caps.forEach((c, i) => {
      const q = i === 6 ? P : p;
      const al = capAlpha(q, CW[i]) * (i === 0 ? E.o3(seg(ip, 0.55, 1)) : 1) * (i === 5 ? 1 - seg(P, 0.431, 0.454) : 1);
      c.style.opacity = al.toFixed(3);
      c.style.setProperty("--dy", ((1 - al) * (q < CW[i][1] ? 24 : -24)).toFixed(1) + "px");
      c.classList.toggle("on", al > 0.5);
    });
    R.dust.style.opacity = (1 - seg(p, 0.22, 0.36)).toFixed(3);
    R.fog.style.opacity = (1 - seg(p, 0.44, 0.56)).toFixed(3);
    R.rail.style.height = ((P / PEND) * 100).toFixed(2) + "%";

    // the label hole opens into a circle that reveals the attic
    const e = seg(P, ...D.open);
    if (e > 0) {
      const [ex, ey] = k.hc ?? [X0, Y0];
      const r0 = k.hc ? k.hr : 4 * cam.s, r1 = Math.hypot(Math.max(ex, vw - ex), Math.max(ey, vh - ey)) + 12;
      const rr = r0 * Math.pow(r1 / r0, E.io2(e));
      R.egg.style.visibility = "visible";
      R.egg.style.clipPath = `circle(${rr.toFixed(1)}px at ${ex.toFixed(1)}px ${ey.toFixed(1)}px)`;
      R.veil.style.opacity = (1 - E.io2(seg(e, 0.12, 0.8))).toFixed(3);
      R.hiPin.style.opacity = "0";
      // through the hole into the attic: the room turns like the record and settles
      const rin = E.o3(seg(P, D.open[0], PEND));
      R.room.style.visibility = "visible";
      R.room.style.opacity = "1";
      R.room.style.transform = `scale(${lerp(1.6, 1, rin).toFixed(4)}) rotate(${(-40 * (1 - rin)).toFixed(2)}deg)`;
      // the start-over button appears on its own after a few seconds
      if (e >= 1) { if (!k.finAt) k.finAt = t; } else k.finAt = 0;
      const ft = k.finAt ? (t - k.finAt) / 1000 : 0, fa = k.finAt ? (reduce ? 1 : E.o3(clamp((ft - 4) / 1.2))) : 0;
      R.fin.style.transform = `scale(${lerp(0.7, 1, E.o3(fa)).toFixed(4)})`;
      R.roomSvg.style.filter = fa > 0.01 ? `blur(${(fa * 6).toFixed(2)}px) brightness(${(1 - 0.35 * fa).toFixed(3)})` : "";
      R.fin.style.opacity = fa.toFixed(3);
      R.fin.classList.toggle("on", fa > 0.5);
    } else if (R.hiPin.style.opacity !== "1" || R.egg.style.visibility !== "hidden") {
      R.hiPin.style.opacity = "1";
      R.egg.style.visibility = R.room.style.visibility = "hidden";
    }
    const open = e >= 1;
    if (open !== k.open) {
      k.open = open;
      R.egg.classList.toggle("on", open);
      R.egg.setAttribute("aria-hidden", String(!open));
    }

    const s = Math.floor(Math.min(k.elapsed, G.SIDE));
    const tx = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    if (tx !== k.shown) { k.shown = tx; timeEl.textContent = tx; }
    ui();
    raf = requestAnimationFrame(frame);
  }

  // ---------- setup ----------
  R.spark.style.left = TIP[0].toFixed(1) + "px";
  R.spark.style.top = TIP[1].toFixed(1) + "px";
  // floating dust, random on every visit (so it is made here, not in the server-rendered markup)
  R.dust.innerHTML = Array.from({ length: 34 }, () => {
    const z = 1.5 + Math.random() * 2.5;
    return `<span style="left:${(15 + Math.random() * 70).toFixed(1)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;--dx:${(Math.random() * 80 - 40).toFixed(0)}px;animation-duration:${(8 + Math.random() * 9).toFixed(1)}s;animation-delay:${(-Math.random() * 17).toFixed(1)}s;filter:blur(${(Math.random() * 1.2).toFixed(1)}px)"></span>`;
  }).join("");
  layout();
  eggLayout();
  on(window, "resize", () => { layout(); eggLayout(); });
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    life.abort();
    sfx.dispose();
    k.tweens = [];
    R.dust.innerHTML = "";
  };
}

