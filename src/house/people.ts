// The people of the house: simple figures, like the ones in a stop-motion film. Round heads and dot eyes,
// with arms and legs that do something. Built from the same patches as the furniture, so they share its light.
import type { Look, Room } from './kit.ts';

export type V3 = [number, number, number];
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => add(a, b, -1);
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (a: V3, b: V3, t: number): V3 => add(a, sub(b, a), t);
export const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface Person {
  skin: string;
  hair: string;
  style: 'short' | 'swept' | 'bun' | 'long';
  beard?: string;
  top: string;
  /** What shows at the collar of an open jacket or coat. */
  shirt?: string;
  /** A doctor's coat: longer, with a stethoscope. */
  coat?: boolean;
  legs: string;
  shoes: string;
  /** Narrower shoulders. */
  slight?: boolean;
  s?: number;
}

export interface Pose {
  /** Height of the seat, when sitting. */
  seat?: number;
  kneel?: boolean;
  /** Head down on the desk, eyes shut. */
  asleep?: boolean;
  lean?: number;
  /** Head: turn to their left, down, to the side. */
  head?: V3;
  /** Wrists, in the person's own directions: x to their left, y up, z forward. Left hand first. */
  hands: [V3, V3];
  /** Where the fingers point. */
  fingers?: [V3, V3];
  elbows?: [V3, V3];
  feet?: [V3, V3];
  /** Which way the palms face, and how far the fingers curl (0 is flat). Finer figures only. */
  palms?: [V3, V3];
  curl?: [number, number];
}

/** A smooth curve through points, with values that go along. */
function curve(pts: number[][], n: number) {
  const out: number[][] = [];
  const last = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    const [a, b, c, d] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(last, k + 2)]];
    out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)));
  }
  return out;
}

export interface Tube extends Look {
  seg?: number;
  rows?: number;
  /** The direction the first radius is measured in. */
  side?: V3;
  /** Only part of the way round: from and to, in radians from the front, along the length. */
  arc?: (v: number) => [number, number];
  lift?: number;
  /** Nothing goes below this height. */
  floor?: number;
  /** Part of the length to use. */
  part?: [number, number];
  round?: [boolean, boolean];
  /** Creases: how far the surface moves out, by place along, angle, and the way it faces. */
  fold?: (v: number, a: number, n: V3) => number;
  /** Turn the open end of a sleeve or trouser leg inwards, so the cloth has a thickness. */
  hem?: [boolean, boolean];
  /** With `arc`: bring the edges back down, so the piece has a thickness. */
  thick?: boolean;
}

/** A soft limb along a line of [x, y, z, width, depth] points. */
export function tube(m: Room, pts: number[][], color: string, o: Tube = {}) {
  const seg = o.seg ?? 16;
  const rows = o.rows ?? Math.max(8, pts.length * 4);
  const [p0, p1] = o.part ?? [0, 1];
  const fine = curve(pts, 60);
  const at = (v: number) => {
    const t = Math.max(0, Math.min(1, v)) * 60;
    const k = Math.min(59, Math.floor(t));
    return fine[k].map((a, i) => a + (fine[k + 1][i] - a) * (t - k));
  };
  // round ends: extra rows that close in a half circle
  const ends = o.round ?? [true, true];
  const CAP = 5;
  const list: [number, number, number, number?][] = []; // place on the line, scale, push along the line
  if (ends[0] && !o.arc) for (let i = 0; i < CAP; i++) list.push([p0, Math.sin((i / CAP) * (Math.PI / 2)) + 1e-3, -Math.cos((i / CAP) * (Math.PI / 2))]);
  if (o.hem?.[0]) list.push([p0, 0.72, 0.4], [p0, 0.8, -0.02], [p0, 0.93, -0.1], [p0, 1, -0.05]);
  if (o.thick) list.push([p0, 1, 0, 0]);
  for (let i = 0; i <= rows; i++) list.push([p0 + ((p1 - p0) * i) / rows, 1, 0]);
  if (o.thick) list.push([p1, 1, 0, 0]);
  if (o.hem?.[1]) list.push([p1, 1, 0.05], [p1, 0.93, 0.1], [p1, 0.8, 0.02], [p1, 0.72, -0.4]);
  if (ends[1] && !o.arc) for (let i = CAP - 1; i >= 0; i--) list.push([p1, Math.sin((i / CAP) * (Math.PI / 2)) + 1e-3, Math.cos((i / CAP) * (Math.PI / 2))]);
  const side = o.side ?? [1, 0, 0];
  const P: V3[][] = [];
  const C: V3[] = [];
  let X = unit(side);
  for (const [v, k, push, flat0] of list) {
    const c = at(v);
    const d = unit(sub(at(v + 0.02).slice(0, 3) as V3, at(v - 0.02).slice(0, 3) as V3));
    // carry the side direction along, so the tube doesn't twist
    const flat = sub(o.side ? side : X, [d[0] * dot(o.side ? side : X, d), d[1] * dot(o.side ? side : X, d), d[2] * dot(o.side ? side : X, d)]);
    X = unit(flat);
    const Z = cross(X, d);
    const o0 = add(c.slice(0, 3) as V3, d, push * Math.min(c[3], c[4] ?? c[3]));
    const [a0, a1] = o.arc ? o.arc((v - p0) / (p1 - p0)) : [-Math.PI, Math.PI]; // the seam goes to the back
    const row: V3[] = [];
    const e = o.thick ? 1 : 0;
    for (let i = -e; i <= seg + e; i++) {
      const a = a0 + ((a1 - a0) * Math.max(0, Math.min(seg, i))) / seg;
      const lift = flat0 === 0 || i < 0 || i > seg ? 0 : (o.lift ?? 0);
      const [rx, rz] = [(c[3] + lift) * k, ((c[4] ?? c[3]) + lift) * k];
      let q = add(add(o0, X, Math.sin(a) * rx), Z, Math.cos(a) * rz);
      if (o.fold) {
        const n = unit(add(add([0, 0, 0], X, Math.sin(a)), Z, Math.cos(a)));
        q = add(q, n, o.fold(v, a, n) * k);
      }
      if (o.floor !== undefined) q[1] = Math.max(o.floor, q[1]);
      row.push(q);
    }
    P.push(row);
    C.push(o0);
  }
  sheet(m, P, { ...o, color }, !o.arc);
}

/** A patch through a grid of points, with normals worked out from the grid. */
export function sheet(m: Room, P: V3[][], look: Look, loop: boolean) {
  const nv = P.length - 1;
  const nu = P[0].length - 1;
  const N = P.map((row, j) => row.map((_, i) => {
    const du = loop ? sub(row[(i + 1) % nu], row[(i - 1 + nu) % nu]) : sub(row[Math.min(nu, i + 1)], row[Math.max(0, i - 1)]);
    const dv = sub(P[Math.min(nv, j + 1)][i], P[Math.max(0, j - 1)][i]);
    return unit(cross(du, dv));
  }));
  const mid = P[nv >> 1];
  let [w, h] = [0, 0];
  for (let i = 1; i <= nu; i++) w += Math.hypot(...sub(mid[i], mid[i - 1]));
  for (let j = 1; j <= nv; j++) h += Math.hypot(...sub(P[j][0], P[j - 1][0]));
  m.patch(nu, nv, Math.max(0.02, w), Math.max(0.02, h), look, (u, v) => {
    const [i, j] = [Math.round(u * nu), Math.round(v * nv)];
    return [...P[j][i], ...N[j][i]];
  });
}

/** Two bones from a to b, with the joint towards `pole`. Returns the joint and where the end really is. */
export function bend(a: V3, b: V3, l1: number, l2: number, pole: V3): [V3, V3] {
  let d = sub(b, a);
  const L = Math.min(Math.hypot(...d), (l1 + l2) * 0.995);
  d = unit(d);
  const t = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const side = unit(sub(pole, [d[0] * dot(pole, d), d[1] * dot(pole, d), d[2] * dot(pole, d)]));
  return [add(add(a, d, t), side, Math.sqrt(Math.max(0, l1 * l1 - t * t))), add(a, d, L)];
}
/** A bent limb as points for `tube`: the joint is rounded off. */
export const limb = (a: V3, j: V3, b: V3, r: [number, number, number]): number[][] => [
  [...a, r[0]], [...mix(a, j, 0.55), (r[0] + r[1]) / 2], [...add(mix(mix(a, j, 0.93), mix(j, b, 0.07), 0.5), [0, 0, 0]), r[1]], [...mix(j, b, 0.45), (r[1] + r[2]) / 2], [...b, r[2]],
];

const HEAD = 0.182;

export function human(m: Room, k: Person, q: Pose) {
  const s = (k.s ?? 1) * 1.09;
  const S = (p: number[][]) => p.map((v) => v.map((c) => c * s));
  const put = (p: number[][], c: string, o: Tube = {}) => tube(m, S(p), c, { ...o, lift: o.lift && o.lift * s });
  const sit = q.seat !== undefined;
  const hip = sit ? q.seat! / s + 0.075 : q.kneel ? 0.45 : 0.83;
  const back = sit ? -0.06 : 0;
  const lean = q.lean ?? 0.05;
  const wide = k.slight ? 0.9 : 1;
  const spine = (h: number): V3 => [0, hip + h * Math.cos(lean), back + h * Math.sin(lean)];

  /* legs and shoes */
  for (const [i, e] of ([1, -1] as const).entries()) {
    const top: V3 = [e * 0.074, hip - 0.005, back + 0.01];
    if (q.kneel) {
      const [knee, ank]: V3[] = [[e * 0.1, 0.075, 0.07], [e * 0.095, 0.058, -0.29]];
      put(limb(top, knee, ank, [0.079, 0.068, 0.05]), k.legs, { seg: 16, rows: 18, round: [true, false], floor: 0.004 });
      put([[...add(ank, [0, 0, 0.02]), 0.044, 0.042], [ank[0], 0.05, ank[2] - 0.06, 0.044, 0.038], [ank[0], 0.036, ank[2] - 0.13, 0.04, 0.026]], k.shoes, { seg: 14, rows: 8, floor: 0.004, side: [1, 0, 0] });
      continue;
    }
    const f = q.feet?.[i] ?? (sit ? [e * 0.1, 0, 0.33] : [e * 0.085, 0, i ? 0.03 : -0.02]);
    const [knee, ank] = bend(top, [f[0], 0.075, f[2]], 0.385, 0.385, [e * 0.12, 0, 1]);
    put(limb(top, knee, ank, [sit ? 0.084 : 0.077, sit ? 0.069 : 0.065, 0.057]), k.legs, { seg: 16, rows: 18, round: [true, false] });
    if (k.coat && sit) put([[...add(top, [e * 0.004, 0.004, -0.03]), 0.098], [...mix(top, knee, 0.4), 0.094], [...add(mix(top, knee, 0.74), [0, -0.002, 0]), 0.09]], k.top, { seg: 18, rows: 8, round: [true, true] });
    const out = e * 0.03;
    put([[ank[0], 0.05, ank[2] - 0.035, 0.05, 0.052], [ank[0] + out * 0.3, 0.052, ank[2] + 0.04, 0.052, 0.05], [ank[0] + out, 0.038, ank[2] + 0.125, 0.054, 0.036]], k.shoes, { seg: 16, rows: 8, floor: 0.004, side: [1, 0, 0] });
  }

  /* body */
  const T = (h: number, w: number, d: number, z = 0): number[] => {
    const c = spine(h);
    return [c[0], c[1], c[2] + z, w * wide, d];
  };
  // standing, a jacket hangs over the hips and ends in a straight hem
  const trunk = [sit ? T(-0.05, 0.15, 0.115) : T(k.coat ? -0.3 : -0.1, 0.18, 0.142, 0.006), T(0.05, sit ? 0.15 : 0.166, sit ? 0.115 : 0.132, sit ? 0 : 0.004), T(0.18, 0.142, 0.108, 0.004), T(0.31, 0.156, 0.112, 0.004), T(0.405, 0.142, 0.092, -0.004), T(0.452, 0.088, 0.07, -0.006)];
  put(trunk, k.top, { seg: 26, rows: 22, side: [1, 0, 0], round: [sit, true] });
  const neck = spine(0.44);
  put([[...neck, 0.056], [...add(neck, q.asleep ? [0.02, 0.05, 0.12] : [0, 0.12, 0.006]), 0.054]], k.skin, { seg: 14, rows: 4, round: [false, false] });
  if (k.shirt) {
    // the opening, then a lapel on each side of it
    const low = 0.36;
    const open = (v: number) => 0.03 + 0.62 * Math.max(0, v) ** 1.15;
    put(trunk, k.shirt, { seg: 10, rows: 12, side: [1, 0, 0], part: [low, 0.985], arc: (v) => [-open(v), open(v)], lift: 0.003 });
    for (const e of [-1, 1]) put(trunk, k.top, { seg: 5, rows: 12, side: [1, 0, 0], part: [low, 0.985], arc: (v) => (e > 0 ? [open(v) - 0.03, open(v) + 0.36 * Math.sin(Math.min(1, v * 1.25) * 1.9) + 0.02] : [-open(v) - 0.36 * Math.sin(Math.min(1, v * 1.25) * 1.9) - 0.02, -open(v) + 0.03]), lift: 0.011 });
    for (const e of [-1, 1]) put([[e * 0.062, neck[1] + 0.035, neck[2] + 0.02, 0.012, 0.022], [e * 0.038, neck[1] + 0.012, neck[2] + 0.062, 0.013, 0.02], [e * 0.028, neck[1] - 0.028, neck[2] + 0.084, 0.007, 0.012]], k.shirt, { seg: 8, rows: 6 });
  } else m.at(neck[0] * s, (neck[1] + 0.02) * s, neck[2] * s, 0, () => m.lathe(0, 0, 0, [...Array(11)].map((_, i) => [(0.06 - Math.cos((i / 10) * Math.PI * 2) * -0.015) * s, Math.sin((i / 10) * Math.PI * 2) * 0.02 * s]), k.top, { seg: 22 }), 0.1);
  if (k.coat) {
    // stethoscope
    const y = neck[1];
    const z = neck[2];
    put([[-0.045, y - 0.2, z + 0.122, 0.0085], [-0.066, y - 0.06, z + 0.105, 0.0085], [-0.075, y + 0.03, z + 0.02, 0.0085], [0, y + 0.045, z - 0.066, 0.0085], [0.075, y + 0.03, z + 0.02, 0.0085], [0.066, y - 0.06, z + 0.105, 0.0085], [0.05, y - 0.16, z + 0.124, 0.0085]], '#2b2f3f', { seg: 7, rows: 30 });
    put([[-0.045, y - 0.215, z + 0.118, 0.022], [-0.045, y - 0.215, z + 0.13, 0.022]], '#c9ced8', { seg: 12, rows: 2, side: [1, 0, 0] });
  }

  /* arms and hands */
  for (const [i, e] of ([1, -1] as const).entries()) {
    const sh = add(spine(0.385), [e * 0.142 * wide, 0, -0.004]);
    const [el, wr] = bend(sh, q.hands[i], 0.235, 0.215, q.elbows?.[i] ?? [e * 0.5, -0.5, -1]);
    put(limb(sh, el, wr, [0.06, 0.05, 0.043]), k.top, { seg: 14, rows: 18, round: [true, false] });
    const d = unit(q.fingers?.[i] ?? sub(wr, el));
    const flat = unit(cross(d, Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]));
    const hand: number[][] = [[...add(wr, d, -0.03), 0.031, 0.029], [...add(wr, d, 0.022), 0.036, 0.027], [...add(wr, d, 0.062), 0.034, 0.022], [...add(wr, d, 0.092), 0.022, 0.016]];
    put(hand, k.skin, { seg: 12, rows: 10, side: flat });
    const inn = unit([-e, 0, Math.abs(d[1]) > 0.8 ? 1 : 0]);
    const t = unit(sub(inn, [d[0] * dot(inn, d), d[1] * dot(inn, d), d[2] * dot(inn, d)]));
    put([[...add(wr, t, 0.02), 0.014], [...add(add(wr, t, 0.041), d, 0.034), 0.0135], [...add(add(wr, t, 0.04), d, 0.058), 0.012]], k.skin, { seg: 8, rows: 6 });
  }

  /* head: a round face that narrows a little towards the chin */
  const [hy, hp, hr] = q.head ?? [0, 0, 0];
  const hc = q.asleep ? add(neck, [0.05, 0.05, 0.24]) : add(neck, [0, 0.12 + HEAD * 0.86, 0.018]);
  m.at(hc[0] * s, hc[1] * s, hc[2] * s, hy, () => {
    const R = HEAD * s;
    const face = (yaw: number, pitch: number, lift = 0): V3 => {
      const [c, y] = [Math.cos(pitch), Math.sin(pitch)];
      const w = 1 - 0.1 * smooth(-0.05, -0.95, y);
      const r = R + lift * s;
      return [Math.sin(yaw) * c * r * 0.955 * w, y * r * 1.06, Math.cos(yaw) * c * r * (0.985 - 0.04 * smooth(0, -1, y))];
    };
    /** A piece of the face's surface, between two heights that may change along the way. */
    const shell = (y0: number, y1: number, lo: (a: number) => number, hi: (a: number) => number, lift: number, color: string, nu = 24, nv = 8, puff = 0) => {
      const P: V3[][] = [];
      for (let j = 0; j <= nv; j++) {
        const row: V3[] = [];
        for (let i = 0; i <= nu; i++) {
          const a = y0 + ((y1 - y0) * i) / nu;
          const v = j / nv;
          // thin at the rim, so it grows out of the skin
          const rim = Math.min(1, 5 * Math.min(v, 1 - v)) ** 0.5;
          row.push(face(a, lo(a) + (hi(a) - lo(a)) * v, lift * (0.15 + 0.85 * rim) + puff * Math.sin(v * Math.PI)));
        }
        P.push(row);
      }
      sheet(m, P, { color }, false);
    };
    const P: V3[][] = [];
    for (let j = 0; j <= 18; j++) P.push([...Array(29)].map((_, i) => face(-Math.PI + (i / 28) * Math.PI * 2, -Math.PI / 2 + 0.002 + (j / 18) * (Math.PI - 0.004))));
    sheet(m, P, { color: k.skin }, true);
    const line = (p: V3[], r: number[], c: string, seg = 7) => tube(m, p.map((v, i) => [...v, r[i] * s]), c, { seg, rows: p.length * 3 });
    for (const e of [-1, 1]) {
      const eye = face(e * 0.37, 0.06, -0.004);
      if (q.asleep) line([-0.13, 0, 0.13].map((a) => face(e * 0.37 + a, 0.03 + 2.2 * a * a, 0.002)), [0.004, 0.0065, 0.004], '#1c1718');
      else m.ball(...eye, 0.0185 * s, '#1c1718', { seg: 10 });
      line([face(e * 0.23, 0.335, 0.002), face(e * 0.37, 0.365, 0.004), face(e * 0.53, 0.3, 0.002)], k.slight ? [0.005, 0.006, 0.004] : [0.0065, 0.0078, 0.005], k.hair);
      const ear = face(e * 1.54, -0.02, -0.004);
      m.at(...ear, e * 0.5, () => tube(m, [[0, -0.022 * s, 0, 0.012 * s, 0.018 * s], [0, 0.014 * s, 0, 0.014 * s, 0.024 * s]], k.skin, { seg: 10, rows: 5, side: [1, 0, 0] }));
    }
    line([face(0, 0.0, -0.004), face(0, -0.12, 0.012), face(0, -0.17, 0.008)], [0.012, 0.0185, 0.014], k.skin, 10);
    // a small smile
    if (k.beard) shell(-0.26, 0.26, (t) => -0.6 + 1.9 * t * t, (t) => -0.485 + 0.2 * t * t, 0.0035, '#fffaf2', 14, 4);
    else line([-0.26, -0.13, 0, 0.13, 0.26].map((a) => face(a, -0.53 + 1.6 * a * a, 0.0015)), [0.0035, 0.0055, 0.006, 0.0055, 0.0035], '#a8594a');
    if (k.beard) {
      const c = k.beard;
      // short, along the jaw, and up to meet a neat moustache at the corners of the mouth
      shell(-1.44, 1.44, () => -1.25, (t) => {
        const w = Math.abs(t);
        return -0.71 + 0.27 * smooth(0.18, 0.4, w) - 0.1 * smooth(0.45, 0.75, w) + 0.52 * smooth(0.75, 1.36, w);
      }, 0.006, c, 60, 9);
      shell(-0.43, 0.43, (t) => -0.41 - 0.42 * t * t, (t) => -0.305 - 0.75 * t * t, 0.0065, c, 18, 5);
    }
    /* hair */
    const cap = (front: number, sideH: number, nape: number, lift: number, volume: (d: V3) => number = () => 0) => {
      const low = (a: number) => {
        const b = Math.abs(a);
        return b < 1.15 ? front - 0.16 * smooth(0.5, 1.1, b) : b < 1.75 ? front - 0.16 + (sideH - front + 0.16) * smooth(1.15, 1.45, b) : sideH + (nape - sideH) * smooth(1.75, 2.3, b);
      };
      const P: V3[][] = [];
      const [nu, nv] = [72, 26];
      for (let j = 0; j <= nv; j++)
        P.push([...Array(nu + 1)].map((_, i) => {
          const a = -Math.PI + (i / nu) * Math.PI * 2;
          const v = j / nv;
          const b = low(a) + (Math.PI / 2 - 0.004 - low(a)) * v;
          const d: V3 = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
          const rim = Math.min(1, v * 7) ** 0.55;
          return face(a, b, lift * (0.12 + 0.88 * rim) + volume(d) * Math.min(1, v * 5) ** 0.7);
        }));
      sheet(m, P, { color: k.hair, fine: 1.2 }, true);
    };
    const lock = (p: [number, number, number][], r: number[]) => line(p.map(([a, b, l]) => face(a, b, l)), r, k.hair, 12);
    /** Waves that run from the forehead to the back, a little to one side. */
    const waves = (d: V3, n: number, deep: number) => deep * Math.sin((d[0] + d[2] * 0.42) * n + 0.8 * Math.sin(d[2] * 3));
    if (k.style === 'swept') {
      // short sides, and thick locks combed off the forehead and back, so it never reads as a hat
      cap(0.8, 0.06, -0.56, 0.012, (d) => smooth(0.62, 0.95, d[1]) * (0.012 + 0.016 * smooth(-0.6, 0.4, d[2])));
      for (const [a, len, up, r, tone] of [
        [-0.62, 1.2, 0.02, 0.021, 1.25],
        [-0.38, 1.32, 0.036, 0.026, 1],
        [-0.12, 1.42, 0.046, 0.029, 1.3],
        [0.14, 1.44, 0.054, 0.031, 1.05],
        [0.4, 1.36, 0.044, 0.028, 1.35],
        [0.64, 1.22, 0.026, 0.022, 1.05],
      ]) {
        const hair = '#' + [1, 3, 5].map((c) => Math.round(parseInt(k.hair.slice(c, c + 2), 16) * tone).toString(16).padStart(2, '0')).join('');
        const from = 0.79 + 0.04 * Math.cos(a * 9);
        line([face(a, from, 0), face(a - 0.03, from + 0.16, up * 0.95), face(a - 0.1, 1.12, up), face(a - 0.25, len, up * 0.62), face(a - 0.5, len + 0.1, 0.012)], [0.008, r * 0.9, r, r * 0.95, 0.01], hair, 12);
      }
    } else if (k.style === 'short') {
      cap(0.58, 0.08, -0.5, 0.015, (d) => 0.02 * smooth(0.4, 0.9, d[1]) + 0.008 * smooth(0.2, 0.7, d[2]) + waves(d, 12, 0.003));
      lock([[-0.5, 0.72, 0.02], [-0.1, 0.66, 0.02], [0.42, 0.5, 0.004]], [0.02, 0.024, 0.01]);
    } else if (k.style === 'long') {
      // parted, down to the shoulders
      cap(0.66, -0.25, -0.6, 0.017, (d) => 0.012 * smooth(0.4, 0.9, d[1]) + waves(d, 11, 0.003));
      // the length: a curtain with an inside and an outside, open at the face
      const P: V3[][] = [];
      const [n, open] = [22, 1.12];
      for (let j = 0; j <= 14; j++) {
        const v = j / 14;
        const thick = 0.034 * Math.min(1, Math.sin(Math.min(1, v * 6) * (Math.PI / 2))) + 0.001;
        const y = (-1.5 + 1.85 * v) * R;
        const out = R * (1.075 + 0.13 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.8) - 0.1 * smooth(0.22, 0, v) - 0.17 * smooth(0.62, 1, v));
        const row: V3[] = [];
        for (let i = 0; i < n * 2; i++) {
          const inner = i >= n;
          const t = inner ? (2 * n - 1 - i) / (n - 1) : i / (n - 1);
          const a = open + t * (Math.PI * 2 - open * 2);
          const w = out - (inner ? thick * s : 0);
          row.push([Math.sin(a) * w, y, Math.cos(a) * w * 0.98 - 0.008 * s]);
        }
        row.push(row[0]);
        P.push(row);
      }
      sheet(m, P, { color: k.hair }, true);
      lock([[0.08, 0.74, 0.01], [0.5, 0.62, 0.016], [0.95, 0.35, 0.014], [1.3, -0.05, 0.01]], [0.012, 0.02, 0.022, 0.014]);
      lock([[-0.02, 0.76, 0.01], [-0.45, 0.66, 0.014], [-0.95, 0.38, 0.014], [-1.3, -0.05, 0.01]], [0.01, 0.018, 0.022, 0.014]);
    } else {
      cap(0.6, 0.16, -0.42, 0.014);
      m.ball(...face(Math.PI, 0.72, 0.045), 0.074 * s, k.hair, { seg: 18, squash: 0.92 });
      line([-1, -0.5, 0, 0.5, 1].map((t) => { const c = face(Math.PI, 0.6, 0.004); return [c[0] + t * 0.045 * s, c[1] + (1 - t * t) * 0.0, c[2] - (1 - t * t) * 0.02 * s] as V3; }), [0.01, 0.013, 0.014, 0.013, 0.01], '#c9573f');
    }
  }, hp, hr);
}
