// The house is made of patches: small parametric surfaces that know their size, so the same code can
// build the mesh in the browser and lay out the light map for the baker (scripts/bake-house.mjs).
// No dependencies: this file also runs in Node.
import { MATS, type Mat } from './surface.ts';

export type RGB = [number, number, number];
/** What a patch gives off by itself. */
export type Glow = 'lamp' | 'day' | 'screen' | 'good' | 'bad';

export interface Patch {
  nu: number;
  nv: number;
  P: Float32Array;
  N: Float32Array;
  w: number;
  h: number;
  color: RGB;
  group: string;
  castLamp: boolean;
  castDay: boolean;
  glow?: Glow;
  /** Name of a picture shown instead of the colour. */
  tex?: string;
  /** What it is made of (an index into MATS). */
  mat: number;
  /** Colour at each point, on top of `color`. */
  tones?: Float32Array;
  /** Light map rectangle in texels, set by `pack`. */
  rect?: [number, number, number, number];
}

export interface Lamp {
  p: [number, number, number];
  r: number;
  power: number;
}
export interface ScreenLight {
  c: [number, number, number];
  u: [number, number, number];
  v: [number, number, number];
  n: [number, number, number];
  power: number;
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const hex = (s: string): RGB => {
  const n = parseInt(s.slice(1), 16);
  return [toLinear((n >> 16) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
};

type M = number[]; // 3x4, row major
const ID: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mul = (a: M, b: M): M => {
  const o: M = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) o.push(a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0));
  return o;
};

export interface Look {
  color?: string;
  /** Bevel radius. */
  r?: number;
  /** Faces to leave out: any of l r t b f k (k is the back). */
  skip?: string;
  glow?: Glow;
  tex?: string;
  /** Light map detail, 1 by default. */
  fine?: number;
  mat?: Mat;
  /** Changes the colour across the patch. */
  tone?: (u: number, v: number) => RGB;
}

/** Everything in one room, in room coordinates (floor centre at 0, back wall at -z, open front at +z). */
export class Room {
  patches: Patch[] = [];
  lamps: Lamp[] = [];
  screens: ScreenLight[] = [];
  /** Where each separately moving group turns and hops from. */
  pivots: Record<string, [number, number, number]> = {};
  /** Which groups are there before the work, after it, or both. */
  when: Record<string, 'always' | 'before' | 'after'> = {};
  /** Drawn with real materials and finer figures. */
  rich = false;
  /** Light map detail for everything made from now on. */
  fine = 1;
  private m: M = ID;
  private g = 'base';
  private cl = true;
  private cd = true;

  id: string;
  ox: number;
  oy: number;

  constructor(id: string, ox: number, oy: number) {
    this.id = id;
    this.ox = ox;
    this.oy = oy;
    this.m = [1, 0, 0, ox, 0, 1, 0, oy, 0, 0, 1, 0];
  }

  at(x: number, y: number, z: number, ry: number, fn: () => void, rx = 0, rz = 0) {
    const keep = this.m;
    const [cy, sy, cx, sx, cz, sz] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)];
    this.m = mul(this.m, [cy, 0, sy, x, 0, 1, 0, y, -sy, 0, cy, z]);
    this.m = mul(this.m, [1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0]);
    this.m = mul(this.m, [cz, -sz, 0, 0, sz, cz, 0, 0, 0, 0, 1, 0]);
    fn();
    this.m = keep;
  }

  /** A part that moves on its own, or that is only there before or after the build. Without `lampShadow` it leaves
   *  no mark in the lamp light, which is baked once for both. */
  group(name: string, when: 'always' | 'before' | 'after', pivot: [number, number, number], fn: () => void, lampShadow = true) {
    const keep = [this.g, this.cl, this.cd] as const;
    this.g = name;
    this.when[name] = when;
    this.cl = lampShadow && (when === 'always' || when === 'before');
    this.cd = when === 'always' || when === 'after';
    this.pivots[name] = [this.ox + pivot[0], this.oy + pivot[1], pivot[2]];
    fn();
    [this.g, this.cl, this.cd] = keep;
  }

  private world(x: number, y: number, z: number): [number, number, number] {
    const m = this.m;
    return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
  }
  private turn(x: number, y: number, z: number): [number, number, number] {
    const m = this.m;
    return [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
  }

  patch(nu: number, nv: number, w: number, h: number, look: Look, f: (u: number, v: number) => number[], us?: number[], vs?: number[]) {
    const n = (nu + 1) * (nv + 1);
    const P = new Float32Array(n * 3);
    const N = new Float32Array(n * 3);
    const tones = look.tone && this.rich ? new Float32Array(n * 3) : undefined;
    let k = 0;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++, k += 3) {
        const q = f(us ? us[i] : i / nu, vs ? vs[j] : j / nv);
        tones?.set(look.tone!(us ? us[i] : i / nu, vs ? vs[j] : j / nv), k);
        P.set(this.world(q[0], q[1], q[2]), k);
        N.set(this.turn(q[3], q[4], q[5]), k);
      }
    this.patches.push({
      nu, nv, P, N,
      w: w * (look.fine ?? 1) * this.fine,
      h: h * (look.fine ?? 1) * this.fine,
      color: hex(look.color ?? '#ffffff'),
      group: this.g,
      castLamp: this.cl && look.glow !== 'lamp',
      castDay: this.cd && look.glow !== 'lamp',
      glow: look.glow,
      tex: look.tex,
      mat: MATS.indexOf(look.mat ?? 'paint'),
      tones,
    });
  }

  /** A flat rectangle from corner o along a and b. Its front is a x b. */
  quad(o: number[], a: number[], b: number[], look: Look) {
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const l = Math.hypot(n[0], n[1], n[2]);
    this.patch(1, 1, Math.hypot(a[0], a[1], a[2]), Math.hypot(b[0], b[1], b[2]), look, (u, v) => [
      o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v, n[0] / l, n[1] / l, n[2] / l,
    ]);
  }

  /** A box standing on y, centred on x and z, with softened edges. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, look: Look = {}) {
    const r = Math.min(look.r ?? 0.018, w / 2.01, h / 2.01, d / 2.01);
    const L = { ...look, color };
    const half = [w / 2, h / 2, d / 2];
    const inner = half.map((v) => v - r);
    // face: normal axis, sign, u axis, v axis
    const faces: [string, number, number, number, number][] = [
      ['r', 0, 1, 2, 1], ['l', 0, -1, 2, 1], ['t', 1, 1, 0, 2], ['b', 1, -1, 0, 2], ['f', 2, 1, 0, 1], ['k', 2, -1, 0, 1],
    ];
    for (const [name, ax, s, ua, va] of faces) {
      if (look.skip?.includes(name)) continue;
      const W = half[ua] * 2;
      const H = half[va] * 2;
      // u x v must point along the normal
      const flip = (ax === 0 ? -1 : ax === 1 ? -1 : 1) * s;
      const eu = r / W;
      const ev = r / H;
      const seg = r > 0.05 ? [0, 0.3, 0.65, 1] : [0, 0.5, 1];
      const line = (e: number) => [...seg.map((q) => q * e), ...seg.map((q) => 1 - (1 - q) * e)];
      const us = line(eu);
      const vs = line(ev);
      this.patch(us.length - 1, vs.length - 1, W, H, L, (u, v) => {
        const p = [0, 0, 0];
        p[ax] = half[ax] * s;
        p[ua] = (flip > 0 ? u - 0.5 : 0.5 - u) * W;
        p[va] = (v - 0.5) * H;
        const c = p.map((q, i) => Math.max(-inner[i], Math.min(inner[i], q)));
        const n = p.map((q, i) => q - c[i]);
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        return [x + c[0] + (n[0] / l) * r, y + h / 2 + c[1] + (n[1] / l) * r, z + c[2] + (n[2] / l) * r, n[0] / l, n[1] / l, n[2] / l];
      }, us, vs);
    }
  }

  /** Turn a profile of [radius, height] points around y. */
  lathe(x: number, y: number, z: number, prof: number[][], color: string, look: Look & { seg?: number; from?: number; to?: number; spread?: (v: number) => number } = {}) {
    let seg = look.seg ?? 22;
    const len = [0];
    let rmax = 0;
    for (let i = 0; i < prof.length; i++) {
      rmax = Math.max(rmax, prof[i][0]);
      if (i) len.push(len[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
    }
    if (this.rich) seg = Math.max(seg, Math.min(48, Math.round(12 + rmax * 160)));
    const total = len[len.length - 1];
    const nor = prof.map((_, i) => {
      const a = prof[Math.max(0, i - 1)];
      const b = prof[Math.min(prof.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    });
    const a0 = look.from ?? (this.rich ? -Math.PI : 0); // the seam goes to the back
    const a1 = look.to ?? a0 + Math.PI * 2;
    const vs = len.map((l) => l / total);
    this.patch(seg, prof.length - 1, Math.max(0.03, rmax * (a1 - a0) * 0.8), total, { ...look, color }, (u, v) => {
      const i = vs.indexOf(v);
      const t = (a0 + u * (a1 - a0)) * (look.spread ? look.spread(v) : 1);
      const [sn, cs] = [Math.sin(t), Math.cos(t)];
      return [x + sn * prof[i][0], y + prof[i][1], z + cs * prof[i][0], sn * nor[i][0], nor[i][1], cs * nor[i][0]];
    }, undefined, vs);
  }

  cyl(x: number, y: number, z: number, r: number, h: number, color: string, look: Look & { top?: number; seg?: number } = {}) {
    const t = look.top ?? r;
    const b = Math.min(0.012, r / 3, h / 3);
    this.lathe(x, y, z, [[r, 0], [t, h - b], [t - b * 0.3, h - b * 0.3], [t - b, h]], color, look);
    this.lathe(x, y + h, z, [[t - b, 0], [0.0001, 0]], color, look);
  }

  ball(x: number, y: number, z: number, r: number, color: string, look: Look & { seg?: number; squash?: number } = {}) {
    const p: number[][] = [];
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI;
      p.push([Math.max(0.0001, Math.cos(a) * r), Math.sin(a) * r * (look.squash ?? 1)]);
    }
    this.lathe(x, y, z, p, color, look);
  }

  lamp(x: number, y: number, z: number, r: number, power: number) {
    this.lamps.push({ p: this.world(x, y, z), r, power });
  }

  /** A picture or a lit surface facing +z (before the current turn), with the light it throws. */
  screen(x: number, y: number, z: number, w: number, h: number, look: Look, power = 1) {
    this.quad([x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], look);
    if (power) this.screens.push({ c: this.world(x, y, z + 0.01), u: this.turn(w / 2, 0, 0), v: this.turn(0, h / 2, 0), n: this.turn(0, 0, 1), power });
  }
}

/** Shelf-pack the patches of one room into a square light map. Deterministic: baker and browser agree. */
export function pack(patches: Patch[], size: number) {
  const list = patches.filter((p) => !p.tex);
  const tryAt = (d: number, write: boolean) => {
    const dims = list.map((p) => [Math.max(3, Math.round(p.w * d)), Math.max(3, Math.round(p.h * d))]);
    const order = list.map((_, i) => i).sort((a, b) => dims[b][1] - dims[a][1] || dims[b][0] - dims[a][0] || a - b);
    let [x, y, row] = [1, 1, 0];
    for (const i of order) {
      const [w, h] = dims[i];
      if (w + 2 > size) return false;
      if (x + w + 1 > size) {
        x = 1;
        y += row + 2;
        row = 0;
      }
      if (y + h + 1 > size) return false;
      if (write) list[i].rect = [x, y, w, h];
      x += w + 2;
      row = Math.max(row, h);
    }
    return true;
  };
  let [lo, hi] = [4, 400];
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (tryAt(mid, false)) lo = mid;
    else hi = mid;
  }
  tryAt(lo, true);
  return lo;
}
