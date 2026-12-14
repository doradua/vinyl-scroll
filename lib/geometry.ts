// Pure maths for the scene: easing, the story timeline, where the record and the
// tonearm are, and the homography used for the sharp close-up overlays.

export type Vec3 = [number, number, number];
export type Pt = [number, number];
export type Ease = (t: number) => number;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Wraps an angle into -180..180 degrees. */
export const norm = (a: number) => (((a + 180) % 360) + 360) % 360 - 180;

export const E = {
  o3: (t: number) => 1 - (1 - t) ** 3,
  o2: (t: number) => 1 - (1 - t) * (1 - t),
  i2: (t: number) => t * t,
  io2: (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
} satisfies Record<string, Ease>;

const th = (50 * Math.PI) / 180;
/**
 * Deck geometry, in deck pixels: platter centre C, tonearm pivot P, arm length La,
 * outer and inner groove radius R0/R1, length of side A in seconds (SIDE), and the
 * record's resting height inside and outside the sleeve.
 */
export const G = {
  C: [140, 150] as Pt,
  P: [310, 45] as Pt,
  La: 196,
  R0: 104,
  R1: 42,
  SIDE: 96,
  inY: -371,
  outY: -139,
  cos: Math.cos(th),
  sin: Math.sin(th),
};

// Story beats, as scroll progress. The story (p, 0..1) takes the first PS of the
// scroll; the rest (P up to PEND) is the dive through the label hole into the attic.
export const PS = 0.442;
export const PEND = 0.59;
export const D = { dive: [0.45, 0.535] as Pt, open: [0.509, 0.5675] as Pt };
export const T = {
  flip1: [0.1, 0.2] as Pt,
  flip2: [0.27, 0.36] as Pt,
  peek: [0.3, 0.36] as Pt,
  slide: [0.37, 0.47] as Pt,
  fly: [0.47, 0.64] as Pt,
  land: [0.64, 0.7] as Pt,
  onPlat: 0.7,
  demo: [0.765, 0.8, 0.85, 0.885] as const,
  live: 0.92,
};

// ---------- tonearm ----------
/** Needle tip for an arm angle (degrees). */
export const tip = (a: number): Pt => {
  const r = (a * Math.PI) / 180;
  return [G.P[0] - G.La * Math.sin(r), G.P[1] + G.La * Math.cos(r)];
};
/** Distance of the needle from the platter centre. */
export const dC = (a: number) => {
  const t = tip(a);
  return Math.hypot(t[0] - G.C[0], t[1] - G.C[1]);
};
/** Largest useful arm angle: where the needle gets closest to the centre. */
export const aMax = (() => {
  let best = 1e9, at = 0;
  for (let a = 0; a <= 90; a += 0.25) {
    const d = dC(a);
    if (d < best) { best = d; at = a; }
  }
  return at;
})();
/** Arm angle that puts the needle at radius r. */
export const angFor = (r: number) => {
  let lo = 0, hi = aMax;
  for (let i = 0; i < 36; i++) {
    const m = (lo + hi) / 2;
    if (dC(m) > r) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
};
/** Groove radius after `el` seconds of play, and the reverse. */
export const rFor = (el: number) => G.R0 - (G.R0 - G.R1) * Math.min(1, el / G.SIDE);
export const elFor = (r: number) => Math.max(0, ((G.R0 - r) / (G.R0 - G.R1)) * G.SIDE);
export const ANG0 = angFor(G.R0);

// ---------- world positions ----------
/** A point on the tilted deck, in world coordinates relative to the deck centre. */
export const deckPoint = (u: number, v: number) => ({ x: u - 180, y: (v - 170) * G.cos, z: (v - 170) * G.sin });
export const PC = deckPoint(140, 150);

export type RecPose = { x: number; y: number; z: number; rx: number; twist: number; arc: number; lift: number; zb: number };

/** The record's pose, a pure function of story progress. */
export function recAt(p: number): RecPose {
  const peek = 26 * E.io2(seg(p, ...T.peek));
  const sl = E.io2(seg(p, ...T.slide)), f = E.io2(seg(p, ...T.fly)), ld = seg(p, ...T.land), bo = seg(p, T.onPlat, T.onPlat + 0.025);
  const y0 = lerp(G.inY + peek, G.outY, sl);
  return {
    x: lerp(0, PC.x, f),
    y: lerp(y0, PC.y, f),
    z: lerp(0, PC.z, f),
    rx: 50 * f,
    twist: 70 * f,
    arc: Math.sin(f * Math.PI) * 120,
    lift: (f < 1 ? 70 * f : 70 * (1 - E.i2(ld))) + 4 * Math.sin(bo * Math.PI),
    zb: lerp(0.15, 2.2, f),
  };
}

// Camera targets, in world coordinates
export const COV: Vec3 = [210, 239, 0];
const AP = deckPoint(262, 112);
export const ARM: Vec3 = [210 + AP.x, 610 + AP.y, AP.z];
export const TIP = tip(ANG0);
const NP = deckPoint(TIP[0], TIP[1]);
export const NEEDLE: Vec3 = [210 + NP.x, 610 + NP.y, NP.z];
export const DECK: Vec3 = [210, 614, 0];
/** Tip of the spindle at the centre of the record. */
export const HOLE: Vec3 = [210 + PC.x, 610 + PC.y - 8 * G.sin, PC.z + 8 * G.cos];
export const recCenter = (r: RecPose): Vec3 => [210 + r.x, 610 + r.y, r.z + r.arc];

// ---------- captions ----------
/** Fade windows per caption: in from [0] to [1], out from [2] to [3]. */
export const CW: [number, number, number, number][] = [
  [-1, -1, 0.07, 0.11],
  [0.11, 0.14, 0.25, 0.29],
  [0.34, 0.37, 0.46, 0.49],
  [0.49, 0.52, 0.63, 0.67],
  [0.74, 0.77, 0.86, 0.89],
  [0.9, 0.93, 2, 2],
  [0.447, 0.46, 0.49, 0.509],
];
export const capAlpha = (p: number, w: number[]) => (p < w[1] ? seg(p, w[0], w[1]) : 1 - seg(p, w[2], w[3]));

/** Homography mapping 4 points onto 4 others (keeps the record sharp when zoomed). */
export function homography(src: Pt[], dst: Pt[]): number[] | null {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X]);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]);
  }
  for (let c = 0; c < 8; c++) {
    let m = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    if (Math.abs(A[m][c]) < 1e-12) return null;
    [A[c], A[m]] = [A[m], A[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let j = c; j < 9; j++) A[r][j] -= f * A[c][j];
    }
  }
  return A.map((row, i) => row[8] / row[i]);
}

/** CSS matrix3d() for a homography. */
export const matrix3d = (h: number[]) =>
  `matrix3d(${[h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1].map((v) => +v.toPrecision(9)).join(",")})`;
