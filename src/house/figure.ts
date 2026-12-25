// The people of the house, like the ones in a stop-motion film: round heads and dot eyes, with fingers, creased
// clothes, combed hair and proper shoes.
import { hex, type RGB, type Room } from './kit.ts';
import { add, bend, cross, dot, limb, mix, sheet, smooth, sub, tube, unit, type Person, type Pose, type Tube, type V3 } from './people.ts';
import type { Mat } from './surface.ts';

const HEAD = 0.182;
const bell = (v: number, c: number, w: number) => Math.exp(-(((v - c) / w) ** 2));
/** A few waves on top of each other, about -1.5 to 1.5. */
const wob = (x: number) => Math.sin(x) + 0.5 * Math.sin(x * 2.3 + 1.7) + 0.25 * Math.sin(x * 4.1 + 0.6);
/** The same, but it meets itself on the way round. */
const ring = (a: number, n: number, x: number) => Math.sin(a * n + x) + 0.5 * Math.sin(a * Math.round(n * 2.3) + x * 2.3 + 1.7) + 0.25 * Math.sin(a * Math.round(n * 4.1) + x * 4.1 + 0.6);
/** Cloth folds: narrow ridges with wide, soft valleys. */
const ridge = (x: number) => 1 - 1.7 * Math.abs(Math.sin(x / 2)) ** 0.9;
const blend = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ONE: RGB = [1, 1, 1];
const over = (a: RGB, b: RGB): RGB => [a[0] / b[0], a[1] / b[1], a[2] / b[2]];

export function figure(m: Room, k: Person, q: Pose) {
  const keep = m.fine;
  m.fine = 1.7;
  const s = (k.s ?? 1) * 1.09;
  const put = (p: number[][], c: string, mat: Mat, o: Tube = {}) =>
    tube(m, p.map((v) => v.map((x) => x * s)), c, { ...o, mat, seg: Math.max(8, Math.round((o.seg ?? 16) * 0.8)), rows: Math.max(3, Math.round((o.rows ?? 12) * 0.86)), lift: o.lift && o.lift * s, floor: o.floor && o.floor * s, fold: o.fold && ((v, a, n) => o.fold!(v, a, n) * s) });
  const sit = q.seat !== undefined;
  const hip = sit ? q.seat! / s + 0.075 : q.kneel ? 0.45 : 0.83;
  const back = sit ? -0.06 : 0;
  const lean = q.lean ?? 0.05;
  const wide = k.slight ? 0.9 : 1;
  const spine = (h: number): V3 => [0, hip + h * Math.cos(lean), back + h * Math.sin(lean)];
  const knit = !k.coat && !k.shirt;
  const topMat: Mat = knit && !k.sport ? 'knit' : 'cloth';

  /* legs and shoes */
  for (const [i, e] of ([1, -1] as const).entries()) {
    const top: V3 = [e * 0.074, hip - 0.005, back + 0.01];
    const f = q.feet?.[i] ?? (sit ? [e * 0.1, 0, 0.33] : [e * 0.085, 0, i ? 0.03 : -0.02]);
    const [knee, ank]: V3[] = q.kneel ? [[e * 0.1, 0.078, 0.07], [e * 0.095, 0.064, -0.29]] : bend(top, [f[0], 0.085, f[2]], 0.385, 0.38, [e * 0.12, 0, 1]);
    const inner = unit(sub(mix(top, ank, 0.5), knee));
    put(limb(top, knee, ank, [sit ? 0.084 : 0.079, sit ? 0.068 : 0.064, 0.06]), k.legs, 'cloth', {
      seg: 30, rows: 60, side: [-1, 0, 0], round: [true, false], hem: [false, true], floor: 0.004,
      fold: (v, a, n) => {
        const behind = smooth(-0.3, 0.8, dot(n, inner));
        return (sit ? 0.0062 : 0.0026) * bell(v, 0.5, 0.13) * (0.25 + 0.75 * behind) * ridge(v * 84 + 1.4 * Math.sin(a + i))
          + 0.0042 * bell(v, 0.965, 0.075) * ridge(v * 118 + 1.6 * Math.sin(a * 1 + 1 + i * 2)) + (sit ? 0.0032 : 0) * bell(v, 0.12, 0.1) * ring(a, 1, v * 36 + i)
          + 0.0016 * ring(a, 2, v * 9) * smooth(0.1, 0.4, v);
      },
    });
    if (k.coat && sit)
      put([[...add(top, [e * 0.004, 0.004, -0.03]), 0.098], [...mix(top, knee, 0.4), 0.094], [...add(mix(top, knee, 0.74), [0, -0.002, 0]), 0.092]], k.top, topMat, {
        seg: 30, rows: 30, side: [-1, 0, 0], round: [true, false], hem: [false, true], fold: (v, a) => 0.0034 * ring(a, 2, v * 5 + i) * smooth(0, 0.5, v) + 0.003 * bell(v, 0.12, 0.16) * ridge(v * 46 + a),
      });
    shoe(m, k, s, ank, e, q.kneel);
  }

  /* body */
  const T = (h: number, w: number, d: number, z = 0): number[] => {
    const c = spine(h);
    return [c[0], c[1], c[2] + z, w * wide, d];
  };
  const trunk = [sit ? (knit ? T(-0.05, 0.17, 0.142, 0.006) : T(-0.05, 0.15, 0.115)) : T(k.coat ? -0.3 : -0.1, 0.184, 0.148, 0.01), T(0.05, sit ? (knit ? 0.164 : 0.15) : 0.166, sit ? (knit ? 0.132 : 0.117) : 0.134, sit ? 0 : 0.004), T(0.18, 0.141, 0.108, 0.004), T(0.31, 0.156, 0.112, 0.004), T(0.4, 0.141, 0.092, -0.004), T(0.452, 0.084, 0.068, -0.006)];
  const bodyFold = (v: number, a: number) => {
    const side = Math.abs(Math.sin(a));
    return (sit ? 0.0058 : 0.0022) * bell(v, sit ? 0.24 : 0.36, 0.13) * ridge(v * 52 + 1.5 * Math.cos(a * 2)) * (0.35 + 0.65 * (1 - side * 0.5))
      + 0.0036 * bell(v, 0.72, 0.12) * side ** 3 * ridge(v * 58 + a * 2) + 0.002 * ring(a, 3, v * 7) * (1 - smooth(0.6, 0.95, v));
  };
  const X: V3 = [1, 0, 0];
  put(trunk, k.top, topMat, { seg: 52, rows: 60, side: X, round: [sit, false], hem: [!sit, true], fold: bodyFold });
  const piece = (from: number, to: number, a0: number, a1: number, lift: number, color = k.top, mat: Mat = topMat, bow = 0) =>
    put(trunk, color, mat, { seg: 12, rows: 14, side: X, part: [from, to], lift, thick: true, fold: bodyFold, arc: (v) => [a0 - bow * v, a1 - bow * v] });
  const neck = spine(0.44);
  put([[...neck, 0.055], [...add(neck, q.asleep ? [0.02, 0.05, 0.12] : [0, 0.12, 0.006]), 0.052]], k.skin, 'skin', { seg: 24, rows: 6, round: [false, false] });

  if (k.shirt) {
    const low = sit ? 0.36 : 0.42;
    const open = (v: number) => 0.02 + 0.6 * Math.max(0, v) ** 1.15;
    put(trunk, k.shirt, 'cloth', { seg: 14, rows: 20, side: X, part: [low, 0.985], arc: (v) => [-open(v) - 0.04, open(v) + 0.04], lift: 0.002, fold: bodyFold });
    // lapels, folded back
    for (const e of [-1, 1])
      put(trunk, k.top, topMat, {
        seg: 10, rows: 26, side: X, part: [low, 0.99], lift: 0.0085, thick: true, fold: bodyFold,
        arc: (v) => {
          const w = 0.05 + (k.coat ? 0.36 : 0.3) * Math.sin(Math.min(1, v * 1.22) * 1.95) - 0.12 * bell(v, 0.8, 0.045);
          return e > 0 ? [open(v) - 0.015, open(v) + w] : [-open(v) - w, -open(v) + 0.015];
        },
      });
    // shirt buttons, coat buttons, a chest pocket and side pockets
    const spot = (v: number, a: number, r: number, color: string, mat: Mat, lift: number) => put(trunk, color, mat, { seg: 10, rows: 6, side: X, part: [v - r * 1.9, v + r * 1.9], lift, thick: true, fold: bodyFold, arc: (t) => { const w = r * 7.6 * Math.sqrt(Math.max(0.02, 1 - (2 * t - 1) ** 2)); return [a - w, a + w]; } });
    for (const v of k.coat ? [0.05, 0.17, 0.29] : [0.29, 0.39]) spot(v, 0.05, 0.0062, k.coat ? '#d9dce0' : '#20242f', 'plastic', 0.0045);
    piece(k.coat ? 0.64 : 0.68, k.coat ? 0.78 : 0.7, 0.62, 0.98, 0.0045);
    for (const e of [-1, 1]) if (!sit) piece(0.16, 0.2, e > 0 ? 0.72 : -1.3, e > 0 ? 1.3 : -0.72, 0.006);
    if (k.coat) {
      for (const [a, c] of [[0.76, '#3b5b8c'], [0.84, '#c9573f']] as const) put(trunk, c, 'plastic', { seg: 6, rows: 6, side: X, part: [0.7, 0.815], lift: 0.0075, thick: true, arc: () => [a - 0.022, a + 0.022] });
    }
    collar(m, s, neck, k.shirt);
  } else {
    // a rolled, ribbed collar, or a flat neckline for sport
    m.at(neck[0] * s, (neck[1] + (k.sport ? 0.012 : 0.036)) * s, neck[2] * s, 0, () => m.lathe(0, 0, 0, [...Array(17)].map((_, i) => {
      const t = (i / 16) * Math.PI * 2;
      return k.sport ? [(0.066 + Math.cos(t) * 0.009) * s, Math.sin(t) * 0.013 * s] : [(0.0635 + Math.cos(t) * 0.0145) * s, Math.sin(t) * 0.033 * s];
    }), k.top, { seg: 40, mat: topMat }), 0.1);
  }
  if (k.coat) {
    const y = neck[1];
    const z = neck[2];
    put([[-0.047, y - 0.2, z + 0.128, 0.0062], [-0.068, y - 0.06, z + 0.11, 0.0062], [-0.079, y + 0.028, z + 0.02, 0.0062], [0, y + 0.047, z - 0.073, 0.0062], [0.079, y + 0.028, z + 0.02, 0.0062], [0.068, y - 0.06, z + 0.11, 0.0062], [0.05, y - 0.16, z + 0.13, 0.0062]], '#23263a', 'plastic', { seg: 10, rows: 48 });
    put([[-0.047, y - 0.2, z + 0.128, 0.008], [-0.047, y - 0.222, z + 0.13, 0.008]], '#c9ced8', 'metal', { seg: 12, rows: 4 });
    put([[-0.047, y - 0.236, z + 0.122, 0.021], [-0.047, y - 0.236, z + 0.133, 0.021]], '#c9ced8', 'metal', { seg: 24, rows: 3, side: X });
  }

  /* arms and hands */
  for (const [i, e] of ([1, -1] as const).entries()) {
    const sh = add(spine(0.382), [e * 0.133 * wide, 0, -0.004]);
    const [el, wr] = bend(sh, q.hands[i], 0.235, 0.215, q.elbows?.[i] ?? [e * 0.5, -0.5, -1]);
    const inner = unit(sub(mix(sh, wr, 0.5), el));
    const bent = smooth(0.0, 0.12, Math.hypot(...sub(mix(sh, wr, 0.5), el)));
    const arm = limb(sh, el, wr, [0.056, 0.05, 0.04]);
    const fold = (v: number, a: number, n: V3) =>
      (0.0018 + 0.0044 * bent) * bell(v, 0.5, 0.12) * (0.25 + 0.75 * smooth(-0.3, 0.8, dot(n, inner))) * ridge(v * 88 + 1.5 * Math.sin(a + 0.7))
      + 0.0034 * bell(v, 0.92, 0.09) * ridge(v * 104 + 1.7 * Math.sin(a + i)) + 0.0024 * bell(v, 0.2, 0.08) * ridge(v * 62 + a) + 0.0014 * ring(a, 2, v * 11) * smooth(0, 0.2, v);
    put(arm, k.top, topMat, { seg: 28, rows: 60, side: [-1, 0, 0], round: [true, false], hem: [false, true], fold });
    if (knit) put(arm, k.top, topMat, { seg: 26, rows: 6, side: [-1, 0, 0], part: [0.925, 0.995], lift: 0.0035, thick: true, arc: () => [-Math.PI, Math.PI] });
    else if (k.shirt) put(arm, k.coat ? k.shirt : '#f4f6f8', 'cloth', { seg: 24, rows: 6, part: [0.93, 1], lift: -0.006, round: [false, false], hem: [false, true] });
    const d = unit(q.fingers?.[i] ?? sub(wr, el));
    const hangs = Math.abs(d[1]) > 0.8;
    hand(put, k, add(wr, d, 0.012), d, q.palms?.[i] ?? (hangs ? [-e, 0, -0.35] : [0, -1, 0]), e, q.curl?.[i] ?? (hangs ? 0.42 : 0.26));
  }

  const [hy, hp, hr] = q.head ?? [0, 0, 0];
  const hc = add(neck, q.asleep ? [0.05, 0.05, 0.24] : [0, 0.12 + HEAD * 0.86, 0.018]);
  m.at(hc[0] * s, hc[1] * s, hc[2] * s, hy, () => head(m, k, s, q.asleep), hp, hr);
  m.fine = keep;
}

/** Palm, four fingers with their joints, and a thumb. */
function hand(put: (p: number[][], c: string, mat: Mat, o?: Tube) => void, k: Person, wr: V3, d: V3, face: V3, e: number, curl: number) {
  const palm = unit(sub(face, [d[0] * dot(face, d), d[1] * dot(face, d), d[2] * dot(face, d)]));
  const thumb = unit(cross(palm, d)).map((v) => v * e) as V3;
  const g = k.slight ? 0.93 : 1;
  const go = (a: number): V3 => unit(add(add([0, 0, 0], d, Math.cos(a)), palm, Math.sin(a)));
  const pink = (v: number): RGB => blend(ONE, [1.04, 0.84, 0.8], 0.75 * smooth(0.72, 1, v) + 0.35 * bell(v, 0.08, 0.12));
  put([[...add(wr, d, -0.05), 0.026 * g, 0.022 * g], [...add(wr, d, -0.012), 0.026 * g, 0.021 * g], [...add(add(wr, d, 0.022), palm, 0.002), 0.035 * g, 0.021 * g], [...add(wr, d, 0.052), 0.0375 * g, 0.0165 * g]], k.skin, 'skin', { seg: 24, rows: 16, side: thumb, round: [false, true] });
  for (let i = 0; i < 4; i++) {
    const r = [0.0104, 0.0107, 0.0102, 0.0088][i] * g;
    const L = [0.058, 0.064, 0.059, 0.047][i] * g;
    const c = curl * (1 + 0.14 * i);
    const fan = (1.5 - i) * 0.05;
    const lean = (a: number) => unit(add(go(a), thumb, fan));
    const p0 = add(add(wr, d, 0.05 - 0.004 * Math.abs(i - 1)), thumb, (0.0275 - i * 0.0183) * g);
    const p1 = add(p0, lean(c * 0.55), L * 0.44);
    const p2 = add(p1, lean(c * 1.5), L * 0.31);
    const p3 = add(p2, lean(c * 2.2), L * 0.25);
    put([[...p0, r], [...p1, r * 1.0], [...p2, r * 0.95], [...p3, r * 0.82]], k.skin, 'skin', { seg: 14, rows: 14, side: thumb, tone: (_, v) => pink(v) });
  }
  const t0 = add(add(wr, d, 0.006), thumb, 0.018 * g);
  const t1 = add(t0, unit(add(add(thumb, d, 0.95), palm, 0.35)), 0.034 * g);
  const t2 = add(t1, unit(add(add([0, 0, 0], thumb, 0.32), add(d, palm, 0.12 + curl * 0.5))), 0.03 * g);
  put([[...t0, 0.0165 * g], [...t1, 0.0128 * g], [...mix(t1, t2, 0.6), 0.0122 * g], [...t2, 0.0098 * g]], k.skin, 'skin', { seg: 16, rows: 16, side: palm, tone: (_, v) => pink(v) });
}

/** A shirt collar: up the neck, folded over, with two points at the front. */
function collar(m: Room, s: number, neck: V3, color: string) {
  const prof = [[0.058, -0.02], [0.0585, 0.012], [0.0605, 0.032], [0.065, 0.036], [0.0695, 0.03], [0.0745, 0.006], [0.0735, 0.003]];
  const P = prof.map(([r, y], j) => [...Array(49)].map((_, i): V3 => {
    const t = i / 48;
    const a = 0.09 + t * (Math.PI * 2 - 0.18);
    const front = Math.exp(-((Math.min(a, Math.PI * 2 - a) / 0.62) ** 2));
    const out = j > 3 ? front : 0;
    return [Math.sin(a) * (r + out * 0.007) * s, (neck[1] + 0.016 + y - out * 0.03 * ((j - 3) / 2) - front * 0.012) * s, (neck[2] + Math.cos(a) * (r + out * 0.013) + 0.002) * s];
  }));
  // from the outside up and over, so it faces out
  sheet(m, P.reverse(), { color, mat: 'cloth' }, false);
}

/** A low shoe with a sole, a tongue and laces. */
function shoe(m: Room, k: Person, s: number, ank: V3, e: number, kneel = false) {
  const L = 0.232;
  const light = hex(k.shoes)[1] > 0.3;
  const wid = (t: number) => (0.0385 + 0.0125 * smooth(0.3, 0.72, t)) * (k.slight ? 0.93 : 1) * Math.max(0, 1 - Math.abs(2 * t - 1) ** 3.4) ** 0.42;
  // on their knees the shoe lies on its laces, with the sole up
  m.at(ank[0] * s, kneel ? (ank[1] + 0.062) * s : 0, ank[2] * s, e * 0.2, () => {
    const at = (x: number, y: number, t: number): V3 => [x * s, y * s, (-0.066 + t * L) * s];
    const high = (t: number) => (0.036 + 0.05 * (1 - smooth(0.3, 0.68, t))) * Math.max(0, 1 - Math.abs(2 * t - 1) ** 5) ** 0.4;
    const upper = (t: number, a: number, lift = 0): V3 => {
      const [c, n] = [Math.cos(a), Math.sin(a)];
      return at(Math.sign(c) * Math.abs(c) ** 0.8 * (wid(t) + lift), 0.018 + (high(t) + lift) * Math.max(0, n) ** 0.85, t);
    };
    const P = [...Array(33)].map((_, j) => [...Array(25)].map((_, i) => upper(0.0002 + 0.9996 * (0.5 - 0.5 * Math.cos((j / 32) * Math.PI)), (i / 24) * Math.PI)));
    sheet(m, P, { color: k.shoes, mat: 'leather' }, false);
    const sole = [[1.0, 0.0], [1.07, 0.004], [1.09, 0.012], [1.06, 0.0215], [0.9, 0.0225], [0.45, 0.0225]].map(([w, y]) => [...Array(65)].map((_, i) => {
      const a = -Math.PI + (i / 64) * Math.PI * 2;
      const c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6;
      return at(Math.sign(Math.sin(a)) * wid(0.5 + 0.5 * c) * w, y, 0.5 + 0.5 * c * (1 + (w - 1) * 0.42));
    }));
    sheet(m, sole, { color: light ? '#fbf8f1' : '#17161b', mat: 'plastic' }, true);
    for (const t of [0.45, 0.52, 0.59]) tube(m, [0.32, 0.42, 0.5, 0.58, 0.68].map((a, i) => [...upper(t + (i % 2) * 0.004, a * Math.PI, 0.002), 0.0032 * s]), light ? '#ffffff' : '#3a3742', { seg: 7, rows: 10, mat: 'cloth' });
  }, kneel ? Math.PI - 0.16 : 0);
}

function head(m: Room, k: Person, s: number, asleep = false) {
  const R = HEAD * s;
  const skin = hex(k.skin);
  const face = (yaw: number, pitch: number, lift = 0): V3 => {
    const [c, y] = [Math.cos(pitch), Math.sin(pitch)];
    const w = 1 - 0.1 * smooth(-0.05, -0.95, y);
    const r = R + lift * s;
    return [Math.sin(yaw) * c * r * 0.955 * w, y * r * 1.06, Math.cos(yaw) * c * r * (0.985 - 0.04 * smooth(0, -1, y))];
  };
  /* the face: nose, cheeks and eye sockets are part of one skin */
  const form = (yaw: number, p: number) => {
    const w = Math.abs(yaw);
    if (w > 1.4) return 0;
    const nose = 0.027 * Math.exp(-((yaw / (0.085 + 0.03 * smooth(0.05, -0.12, p))) ** 2)) * smooth(0.2, -0.13, p) * smooth(-0.255, -0.165, p);
    return nose + 0.006 * bell(w, 0.115, 0.055) * bell(p, -0.165, 0.055) - 0.0038 * bell(w, 0.37, 0.15) * bell(p, 0.09, 0.13)
      + 0.0035 * bell(w, 0.6, 0.24) * bell(p, -0.28, 0.2) + 0.003 * bell(w, 0.36, 0.2) * bell(p, 0.31, 0.07) + 0.0035 * bell(w, 0, 0.25) * bell(p, -0.86, 0.16);
  };
  const [nu, nv] = [68, 48];
  const yawOf = (u: number) => { const t = 2 * u - 1; return Math.PI * (0.5 * t + 0.5 * t ** 3); };
  const pitchOf = (v: number) => -Math.PI / 2 + 0.002 + v * (Math.PI - 0.004);
  sheet(m, [...Array(nv + 1)].map((_, j) => [...Array(nu + 1)].map((_, i) => face(yawOf(i / nu), pitchOf(j / nv), form(yawOf(i / nu), pitchOf(j / nv))))), {
    color: k.skin, mat: 'skin', fine: 1.15,
    tone: (u, v) => {
      const [w, p] = [Math.abs(yawOf(u)), pitchOf(v)];
      return blend(ONE, [1.05, 0.8, 0.76], Math.min(1, 0.62 * bell(w, 0.62, 0.22) * bell(p, -0.2, 0.17) + 0.4 * bell(w, 0, 0.12) * bell(p, -0.14, 0.08)));
    },
  }, true);
  const line = (p: V3[], r: number[], c: string, mat: Mat, seg = 10) => tube(m, p.map((v, i) => [...v, r[i] * s]), c, { seg, rows: p.length * 5, mat });
  for (const e of [-1, 1]) {
    if (asleep) line([-0.13, -0.06, 0, 0.06, 0.13].map((a) => face(e * 0.37 + a, 0.03 + 2.2 * a * a, 0.0005)), [0.002, 0.0042, 0.005, 0.0042, 0.002], '#17120f', 'hair');
    else {
      m.ball(...face(e * 0.37, 0.06, -0.0095), 0.0195 * s, '#17120f', { seg: 24, mat: 'eye' });
      m.ball(...face(e * 0.37 - 0.035, 0.105, 0.0072), 0.0036 * s, '#ffffff', { seg: 10, mat: 'paper' });
    }
    line([face(e * 0.21, 0.325, 0.003), face(e * 0.3, 0.352, 0.0055), face(e * 0.42, 0.355, 0.005), face(e * 0.55, 0.305, 0.001)], k.slight ? [0.0032, 0.0052, 0.0046, 0.0018] : [0.0045, 0.0072, 0.006, 0.0022], k.hair, 'hair');
    ear(e);
  }
  function ear(e: number) {
    const [x, y, z] = face(e * 1.55, -0.02, -0.006);
    m.at(x, y, z, e * 1.12, () => {
      const rings = [[1, -0.012], [1.03, 0.0], [1, 0.0065], [0.9, 0.0085], [0.8, 0.005], [0.66, 0.0005], [0.45, -0.001], [0.2, -0.003], [0.01, -0.003]];
      const P = rings.map(([r, h]) => [...Array(33)].map((_, i): V3 => {
        const a = (i / 32) * Math.PI * 2;
        const lobe = 1 - 0.2 * smooth(0, -1, Math.sin(a));
        return [Math.cos(a) * 0.0245 * r * lobe * s, (Math.sin(a) * 0.036 * r + 0.002) * s, (h + 0.004) * s];
      }));
      sheet(m, P, { color: k.skin, mat: 'skin', tone: (_, v) => blend(ONE, [0.95, 0.72, 0.66], 0.3 + 0.55 * smooth(0.35, 0.8, v)) }, true);
    });
  }

  /* mouth and beard */
  const hair = hex(k.hair);
  const shell = (y0: number, y1: number, lo: (a: number) => number, hi: (a: number) => number, lift: number, color: string, mat: Mat, a: number, b: number, soft: [number, number] = [0, 0]) => {
    const col = hex(color);
    const P = [...Array(b + 1)].map((_, j) => [...Array(a + 1)].map((_, i) => {
      const yaw = y0 + ((y1 - y0) * i) / a;
      const v = j / b;
      const p = lo(yaw) + (hi(yaw) - lo(yaw)) * v;
      const ends = Math.min(1, 7 * Math.min(i / a, 1 - i / a)) ** 0.5;
      const rim = Math.min(1, 5 * Math.min(v, 1 - v)) ** 0.5 * ends;
      const tuft = mat === 'hair' ? 0.0016 * wob(yaw * 38 + 3 * Math.sin(p * 9)) * rim : 0;
      return face(yaw, p, lift * (0.12 + 0.88 * rim) + tuft + form(yaw, p) * 0.9);
    }));
    sheet(m, P, { color, mat, tone: soft[0] || soft[1] ? (_, v) => blend(ONE, over(skin, col), 0.75 * Math.max(soft[0] * (1 - smooth(0, 0.16, v)), soft[1] * smooth(0.84, 1, v))) : undefined }, false);
  };
  if (k.beard) {
    shell(-1.46, 1.46, () => -1.3, (t) => {
      const w = Math.abs(t);
      return -0.7 + 0.27 * smooth(0.18, 0.4, w) - 0.1 * smooth(0.45, 0.75, w) + 0.54 * smooth(0.75, 1.36, w);
    }, 0.0075, k.beard, 'hair', 80, 18, [0, 0.8]);
    shell(-0.44, 0.44, (t) => -0.425 - 0.42 * t * t, (t) => -0.285 - 0.8 * t * t, 0.0085, k.beard, 'hair', 40, 12, [0, 0.6]);
    shell(-0.25, 0.25, (t) => -0.595 + 1.9 * t * t, (t) => -0.49 + 0.2 * t * t, 0.0038, '#fdf8f0', 'ceramic', 24, 8);
    line([-0.24, -0.12, 0, 0.12, 0.24].map((a) => face(a, -0.625 + 1.9 * a * a, 0.003)), [0.002, 0.0048, 0.0058, 0.0048, 0.002], '#b5675a', 'skin');
  } else {
    line([-0.27, -0.14, 0, 0.14, 0.27].map((a) => face(a, -0.53 + 1.6 * a * a, 0.0012)), [0.0022, 0.0055, 0.0062, 0.0055, 0.0022], '#b0604f', 'skin');
  }

  /* hair, combed from the edge of the face towards one point at the back */
  const comb = (o: { front: number; side: number; nape: number; pole: number; twist?: number; lift: (d: V3) => number; groove: (d: V3) => number; locks: number; soft: number; part?: number }) => {
    const low = (yaw: number) => {
      const b = Math.abs(yaw);
      const f = o.front + (o.part ? 0.07 * smooth(-0.6, 0.5, yaw * o.part) : 0);
      return b < 1.15 ? f - 0.16 * smooth(0.5, 1.1, b) : b < 1.75 ? f - 0.16 + (o.side - f + 0.16) * smooth(1.12, 1.38, b) : o.side + (o.nape - o.side) * smooth(1.72, 2.2, b);
    };
    const pole: V3 = [0, Math.sin(o.pole), -Math.cos(o.pole)];
    const Z = cross([1, 0, 0], pole);
    const dir = (a: number, t: number): V3 => {
      const b = a + (o.twist ?? 0) * t;
      return add(add([0, 0, 0], pole, Math.cos(t)), add([0, 0, 0], add([Math.sin(b), 0, 0], Z, Math.cos(b))), Math.sin(t));
    };
    const under = (d: V3) => Math.asin(Math.max(-1, Math.min(1, d[1]))) - low(Math.atan2(d[0], d[2]));
    const [nu, nv] = [118, 26];
    const P: V3[][] = [...Array(nv + 1)].map(() => []);
    for (let i = 0; i <= nu; i++) {
      const a = -Math.PI + (i / nu) * Math.PI * 2;
      let end = 0.3;
      while (end < 3 && under(dir(a, end)) > 0) end += 0.02;
      let [x, y] = [end - 0.02, end];
      for (let n = 0; n < 8; n++) {
        const half = (x + y) / 2;
        if (under(dir(a, half)) > 0) x = half;
        else y = half;
      }
      end = x;
      for (let j = 0; j <= nv; j++) {
        const v = j / nv;
        const t = end * (1 - v ** 1.15) + 0.002;
        const d = dir(a, t);
        const rim = Math.min(1, v * 8) ** 0.55;
        const far = Math.sin(Math.min(1, t / 0.6) * (Math.PI / 2));
        const g = o.groove(d) * ring(a, o.locks, 0.9 * Math.sin(t * 3.1 + a * 5)) * far;
        P[j].push(face(Math.atan2(d[0], d[2]), Math.asin(Math.max(-1, Math.min(1, d[1]))), (o.lift(d) * far + o.lift(pole) * (1 - far)) * (0.1 + 0.9 * rim) + g * Math.min(1, v * 6)));
      }
    }
    const edge = over(skin, hair);
    const rims = [...Array(nu + 1)].map((_, i) => Math.abs(Math.atan2(P[0][i][0], P[0][i][2])));
    sheet(m, P, {
      color: k.hair, mat: 'hair', fine: 1.1,
      tone: (u, v) => { const n = 1 + 0.1 * ring(u * Math.PI * 2, 9, 0); const w = rims[Math.round(u * nu)]; return blend([n, n, n], edge, (0.22 + (o.soft - 0.22) * smooth(0.8, 1.2, w)) * (1 - smooth(0, w < 1 ? 0.035 : 0.12, v))); },
    }, true);
  };
  const top = (d: V3, a = 0.45, b = 0.92) => smooth(a, b, d[1]);
  if (k.style === 'swept') {
    // short at the sides, long on top and combed back off the forehead
    comb({
      front: 0.66, side: 0.02, nape: -0.58, pole: 0.55, twist: 0.12, locks: 15, soft: 0.6, part: 1,
      lift: (d) => 0.009 + 0.034 * top(d, 0.42, 0.8) + 0.03 * top(d, 0.45, 0.75) * smooth(-0.3, 0.6, d[2]) - 0.012 * d[0] * top(d),
      groove: (d) => 0.0008 + 0.0026 * top(d, 0.42, 0.8),
    });
  } else if (k.style === 'short') {
    comb({
      front: 0.56, side: 0.04, nape: -0.5, pole: 0.85, twist: 0.5, locks: 11, soft: 0.5, part: -1,
      lift: (d) => 0.013 + 0.022 * top(d) + 0.022 * top(d, 0.4, 0.75) * smooth(0, 0.7, d[2]),
      groove: (d) => 0.0014 + 0.0026 * top(d, 0.3, 0.8),
    });
  } else if (k.style === 'long') {
    // parted a little off the middle, combed down over the ears to the shoulders
    comb({ front: 0.64, side: -0.22, nape: -0.55, pole: 1.12, twist: 0.1, locks: 13, soft: 0.3, lift: (d) => 0.016 + 0.012 * top(d), groove: () => 0.0019 });
    const [n, open, rows] = [46, 1.12, 30];
    const P = [...Array(rows + 1)].map((_, j) => {
      const v = j / rows;
      const thick = (0.034 * Math.min(1, Math.sin(Math.min(1, v * 6) * (Math.PI / 2))) + 0.001) * s;
      const out = R * (1.075 + 0.13 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.8) - 0.1 * smooth(0.22, 0, v) - 0.17 * smooth(0.62, 1, v));
      const row = [...Array(n * 2)].map((_, i): V3 => {
        const inner = i >= n;
        const t = inner ? (2 * n - 1 - i) / (n - 1) : i / (n - 1);
        const a = open + t * (Math.PI * 2 - open * 2);
        // locks of uneven length that sway a little on the way down
        const w = out - (inner ? thick : 0) + (inner ? 0 : 0.0034 * s * ring(a, 9, 1.4 * Math.sin(v * 3.2)) * smooth(0, 0.12, v));
        return [Math.sin(a) * w, (-1.5 + 1.85 * v + 0.035 * ring(a, 5, 0) * (1 - v) ** 3) * R, Math.cos(a) * w * 0.98 - 0.008 * s];
      });
      return [...row, row[0]];
    });
    sheet(m, P, { color: k.hair, mat: 'hair' }, true);
    const lock = (p: number[][], r: number[]) => tube(m, p.map(([a, b, l], i) => [...face(a, b, l), r[i] * s]), k.hair, { seg: 16, rows: 26, mat: 'hair' });
    lock([[0.08, 0.76, 0.008], [0.5, 0.62, 0.014], [0.95, 0.35, 0.013], [1.27, -0.05, 0.01], [1.36, -0.5, 0.012]], [0.01, 0.018, 0.021, 0.018, 0.01]);
    lock([[-0.02, 0.78, 0.008], [-0.45, 0.66, 0.013], [-0.95, 0.38, 0.013], [-1.27, -0.05, 0.01], [-1.36, -0.5, 0.012]], [0.009, 0.017, 0.021, 0.018, 0.01]);
  } else {
    // pulled back into a bun
    comb({ front: 0.62, side: 0.1, nape: -0.42, pole: 0.5, locks: 17, soft: 0.35, lift: (d) => 0.013 + 0.007 * top(d), groove: () => 0.0017 });
    const c = face(Math.PI, 0.52, 0.05);
    const P = [...Array(33)].map((_, j) => [...Array(73)].map((_, i): V3 => {
      const [a, b] = [-Math.PI + (i / 72) * Math.PI * 2, -Math.PI / 2 + 0.01 + (j / 32) * (Math.PI - 0.02)];
      const r = (0.068 + 0.0036 * ring(a, 4, b * 2.6) * Math.cos(b) ** 0.6) * s;
      return [c[0] + Math.sin(a) * Math.cos(b) * r, c[1] + (Math.sin(b) * 0.5 + 0) * r * 1.75, c[2] + Math.cos(a) * Math.cos(b) * r];
    }));
    sheet(m, P, { color: k.hair, mat: 'hair' }, true);
    const band = [...Array(17)].map((_, i) => { const a = (i / 16) * Math.PI * 2; const [u, w] = [Math.cos(a) * 0.038 * s, Math.sin(a) * 0.036 * s]; const b = face(Math.PI, 0.52, 0.014); return [b[0] + u, b[1] + w * 0.88, b[2] + w * 0.48, 0.0075 * s]; });
    tube(m, band, '#c9573f', { seg: 10, rows: 40, mat: 'cloth' });
  }
}
