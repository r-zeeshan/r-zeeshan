// What the figures in figure.ts are made with: who a person is, how they are posed, and soft tubes and sheets
// built from the same patches as the furniture, so they share its light.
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
  /** A thin, plain top for sport instead of a knitted one. */
  sport?: boolean;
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
  /** Which way the palms face, and how far the fingers curl (0 is flat).  */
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
