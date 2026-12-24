// Bakes the light of the house into public/house/<room>.webp with a small path tracer.
// Each file is three grey panels, top to bottom: the room's own lamps (with the "before" things in
// place), daylight (with the "after" things), and the glow of the screens. The browser mixes them, so
// a room can go from night to day without any lighting work on the visitor's machine.
// me.webp holds the shadows Zeeshan's own figure casts on itself, since it walks from room to room.
// Usage: node scripts/bake-house.mjs [--draft] [room ...]      Needs Node 23.6+ (it imports the .ts files).
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { pack } from '../src/house/kit.ts';
import { buildHouse, MAP, RANGE, SPOT, standing, SUN } from '../src/house/world.ts';

const OUT = fileURLToPath(new URL('../public/house/', import.meta.url));

/* ---------- A flat bounding volume tree ---------- */
class Tree {
  constructor(tris) {
    // tris: [ax..cz, nx,ny,nz, lum, glow] x n, 14 floats each
    const n = tris.length / 14;
    const idx = Uint32Array.from({ length: n }, (_, i) => i);
    const lo = new Float32Array(n * 3);
    const hi = new Float32Array(n * 3);
    const mid = new Float32Array(n * 3);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        const [a, b, c] = [tris[i * 14 + k], tris[i * 14 + 3 + k], tris[i * 14 + 6 + k]];
        lo[i * 3 + k] = Math.min(a, b, c) - 1e-5;
        hi[i * 3 + k] = Math.max(a, b, c) + 1e-5;
        mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2;
      }
    const box = [];
    const meta = [];
    const build = (s, e) => {
      const me = meta.length;
      meta.push([0, 0]);
      const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
      const c = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
      for (let i = s; i < e; i++)
        for (let k = 0; k < 3; k++) {
          const t = idx[i] * 3 + k;
          b[k] = Math.min(b[k], lo[t]);
          b[k + 3] = Math.max(b[k + 3], hi[t]);
          c[k] = Math.min(c[k], mid[t]);
          c[k + 3] = Math.max(c[k + 3], mid[t]);
        }
      box.push(b);
      if (e - s <= 4) {
        meta[me] = [s, e - s];
        return me;
      }
      let best = [Infinity, 0, 0];
      const BINS = 12;
      for (let k = 0; k < 3; k++) {
        const w = c[k + 3] - c[k];
        if (w < 1e-6) continue;
        const cnt = new Array(BINS).fill(0);
        const bb = Array.from({ length: BINS }, () => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
        for (let i = s; i < e; i++) {
          const q = Math.min(BINS - 1, Math.floor(((mid[idx[i] * 3 + k] - c[k]) / w) * BINS));
          cnt[q]++;
          for (let j = 0; j < 3; j++) {
            bb[q][j] = Math.min(bb[q][j], lo[idx[i] * 3 + j]);
            bb[q][j + 3] = Math.max(bb[q][j + 3], hi[idx[i] * 3 + j]);
          }
        }
        const area = (x) => (x[3] < x[0] ? 0 : (x[3] - x[0]) * (x[4] - x[1]) + (x[4] - x[1]) * (x[5] - x[2]) + (x[3] - x[0]) * (x[5] - x[2]));
        const join = (x, y) => [0, 1, 2].map((j) => Math.min(x[j], y[j])).concat([3, 4, 5].map((j) => Math.max(x[j], y[j])));
        for (let q = 1; q < BINS; q++) {
          let [l, r, ln, rn] = [bb[0], bb[BINS - 1], 0, 0];
          for (let j = 0; j < q; j++) (l = join(l, bb[j])), (ln += cnt[j]);
          for (let j = q; j < BINS; j++) (r = join(r, bb[j])), (rn += cnt[j]);
          const cost = area(l) * ln + area(r) * rn;
          if (ln && rn && cost < best[0]) best = [cost, k, c[k] + (w * q) / BINS];
        }
      }
      let m = s;
      if (best[0] < Infinity) {
        for (let i = s; i < e; i++) if (mid[idx[i] * 3 + best[1]] < best[2]) [idx[i], idx[m]] = [idx[m], idx[i]], m++;
      }
      if (m === s || m === e) m = (s + e) >> 1;
      build(s, m);
      const right = build(m, e);
      meta[me] = [right, 0];
      return me;
    };
    build(0, n);
    this.box = new Float32Array(box.flat());
    this.meta = new Uint32Array(meta.flat());
    // triangles in tree order as origin + edges
    this.t = new Float32Array(n * 9);
    this.info = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) {
      const o = idx[i] * 14;
      for (let k = 0; k < 3; k++) {
        this.t[i * 9 + k] = tris[o + k];
        this.t[i * 9 + 3 + k] = tris[o + 3 + k] - tris[o + k];
        this.t[i * 9 + 6 + k] = tris[o + 6 + k] - tris[o + k];
      }
      this.info.set(tris.slice(o + 9, o + 14), i * 5);
    }
    this.stack = new Uint32Array(128);
    this.dist = 0;
  }

  /** Index of the nearest triangle, or -1. With `any`, the first one found. Distance goes to this.dist. */
  hit(ox, oy, oz, dx, dy, dz, far, any) {
    const { box, meta, t, stack } = this;
    const [ix, iy, iz] = [1 / dx, 1 / dy, 1 / dz];
    let sp = 0;
    let best = far;
    let found = -1;
    stack[sp++] = 0;
    while (sp) {
      const n = stack[--sp];
      const b = n * 6;
      const ax = (box[b] - ox) * ix, bx = (box[b + 3] - ox) * ix;
      const ay = (box[b + 1] - oy) * iy, by = (box[b + 4] - oy) * iy;
      const az = (box[b + 2] - oz) * iz, bz = (box[b + 5] - oz) * iz;
      const near = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz), 0);
      const exit = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz), best);
      if (near > exit) continue;
      const count = meta[n * 2 + 1];
      if (!count) {
        // left child is n + 1, right child is stored
        stack[sp++] = meta[n * 2];
        stack[sp++] = n + 1;
        continue;
      }
      for (let i = meta[n * 2], e = i + count; i < e; i++) {
        const o = i * 9;
        const e1x = t[o + 3], e1y = t[o + 4], e1z = t[o + 5], e2x = t[o + 6], e2y = t[o + 7], e2z = t[o + 8];
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
        const det = e1x * px + e1y * py + e1z * pz;
        if (det > -1e-12 && det < 1e-12) continue;
        const inv = 1 / det;
        const tx = ox - t[o], ty = oy - t[o + 1], tz = oz - t[o + 2];
        const u = (tx * px + ty * py + tz * pz) * inv;
        if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
        const v = (dx * qx + dy * qy + dz * qz) * inv;
        if (v < 0 || u + v > 1) continue;
        const d = (e2x * qx + e2y * qy + e2z * qz) * inv;
        if (d > 1e-4 && d < best) {
          best = d;
          found = i;
          if (any) return i;
        }
      }
    }
    this.dist = best;
    return found;
  }
}

const gather = (rooms, key) => {
  const out = [];
  for (const m of rooms)
    for (const p of m.patches) {
      if (p.tex === 'words') continue; // nothing is there until someone types
      if (!p[key]) continue;
      const lum = p.tex ? 0.3 : 0.25 * p.color[0] + 0.6 * p.color[1] + 0.15 * p.color[2];
      const s = p.nu + 1;
      for (let j = 0; j < p.nv; j++)
        for (let i = 0; i < p.nu; i++) {
          const a = j * s + i;
          for (const [x, y, z] of [[a, a + 1, a + s + 1], [a, a + s + 1, a + s]]) {
            const v = [x, y, z].flatMap((q) => [p.P[q * 3], p.P[q * 3 + 1], p.P[q * 3 + 2]]);
            const [e1, e2] = [[v[3] - v[0], v[4] - v[1], v[5] - v[2]], [v[6] - v[0], v[7] - v[1], v[8] - v[2]]];
            const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
            const l = Math.hypot(...n);
            if (l < 1e-9) continue;
            out.push(...v, n[0] / l, n[1] / l, n[2] / l, lum, p.glow === 'day' ? 1 : 0);
          }
        }
    }
  return new Float32Array(out);
};

const SKY = 0.85;
const SUNLIGHT = 2.5;
const EPS = 0.006;

if (!isMainThread) {
  const { sab, draft } = workerData;
  const rooms = buildHouse();
  const lampTree = new Tree(gather(rooms, 'castLamp'));
  const dayTree = new Tree(gather(rooms, 'castDay'));
  const all = { lamps: rooms.flatMap((r) => r.lamps), screens: rooms.flatMap((r) => r.screens) };
  let seed = 1;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sl = Math.hypot(...SUN);
  const sun = SUN.map((v) => v / sl);

  const sunAt = (x, y, z, nx, ny, nz) => {
    const j = 0.028;
    const dx = sun[0] + (rnd() - 0.5) * j * 2, dy = sun[1] + (rnd() - 0.5) * j * 2, dz = sun[2] + (rnd() - 0.5) * j * 2;
    const c = dx * nx + dy * ny + dz * nz;
    if (c <= 0) return 0;
    return dayTree.hit(x, y, z, dx, dy, dz, 90, true) < 0 ? c * SUNLIGHT : 0;
  };
  const lampAt = (l, x, y, z, nx, ny, nz) => {
    let a, b, c;
    do (a = rnd() * 2 - 1), (b = rnd() * 2 - 1), (c = rnd() * 2 - 1); while (a * a + b * b + c * c > 1);
    let dx = l.p[0] + a * l.r - x, dy = l.p[1] + b * l.r - y, dz = l.p[2] + c * l.r - z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > 140) return 0;
    const d = Math.sqrt(d2);
    (dx /= d), (dy /= d), (dz /= d);
    const cs = dx * nx + dy * ny + dz * nz;
    if (cs <= 0) return 0;
    return lampTree.hit(x, y, z, dx, dy, dz, d - 0.002, true) < 0 ? (l.power * cs) / Math.max(0.2, d2) : 0;
  };
  const screenAt = (s, x, y, z, nx, ny, nz) => {
    const a = rnd() * 2 - 1, b = rnd() * 2 - 1;
    let dx = s.c[0] + s.u[0] * a + s.v[0] * b - x, dy = s.c[1] + s.u[1] * a + s.v[1] * b - y, dz = s.c[2] + s.u[2] * a + s.v[2] * b - z;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > 60) return 0;
    const d = Math.sqrt(d2);
    (dx /= d), (dy /= d), (dz /= d);
    const c1 = dx * nx + dy * ny + dz * nz;
    const c2 = -(dx * s.n[0] + dy * s.n[1] + dz * s.n[2]);
    if (c1 <= 0 || c2 <= 0) return 0;
    const area = 4 * Math.hypot(...s.u) * Math.hypot(...s.v);
    return dayTree.hit(x, y, z, dx, dy, dz, d - 0.012, true) < 0 ? (s.power * 2.4 * area * c1 * c2) / (Math.PI * Math.max(0.05, d2)) : 0;
  };
  const dir = [0, 0, 0];
  const cosine = (nx, ny, nz, e1 = rnd(), e2 = rnd()) => {
    const r = Math.sqrt(e1);
    const a = e2 * Math.PI * 2;
    const s = nz >= 0 ? 1 : -1;
    const k = -1 / (s + nz);
    const b = nx * ny * k;
    const u = r * Math.cos(a), v = r * Math.sin(a), w = Math.sqrt(Math.max(0, 1 - r * r));
    dir[0] = (1 + s * nx * nx * k) * u + b * v + nx * w;
    dir[1] = s * b * u + (s + ny * ny * k) * v + ny * w;
    dir[2] = -s * nx * u - ny * v + nz * w;
  };
  const skyAt = (dy) => SKY * (0.72 + 0.4 * Math.max(0, dy)) * (dy < -0.02 ? 0.55 : 1);

  /** Light arriving after at least one bounce (plus sky seen directly), per channel. */
  const bounce = (x, y, z, nx, ny, nz, lamps, screens, out, e1, e2) => {
    // two walks: the lamps in the room as it was, daylight in the room as it is
    for (let ch = 0; ch < 2; ch++) {
      const tree = ch ? dayTree : lampTree;
      if (!ch && !lamps.length) continue;
      let [px, py, pz, mx, my, mz, k] = [x, y, z, nx, ny, nz, 1];
      for (let b = 0; b < 4; b++) {
        if (b) cosine(mx, my, mz);
        else cosine(mx, my, mz, e1, e2);
        const [dx, dy, dz] = dir;
        const h = tree.hit(px, py, pz, dx, dy, dz, 90, false);
        if (h < 0) {
          if (ch) out[1] += k * skyAt(dy);
          break;
        }
        const d = tree.dist;
        const i = h * 5;
        let [ax, ay, az] = [tree.info[i], tree.info[i + 1], tree.info[i + 2]];
        if (tree.info[i + 4]) {
          if (ch) out[1] += k * 2.4;
          break;
        }
        if (ax * dx + ay * dy + az * dz > 0) (ax = -ax), (ay = -ay), (az = -az);
        px += dx * d + ax * EPS, py += dy * d + ay * EPS, pz += dz * d + az * EPS;
        (mx = ax), (my = ay), (mz = az);
        k *= Math.min(0.86, tree.info[i + 3] * 1.12);
        if (ch) {
          out[1] += k * sunAt(px, py, pz, mx, my, mz);
          if (b === 0 && screens.length) out[2] += k * screens.length * screenAt(screens[Math.floor(rnd() * screens.length)], px, py, pz, mx, my, mz);
        } else out[0] += k * lamps.length * Math.min(5, lampAt(lamps[Math.floor(rnd() * lamps.length)], px, py, pz, mx, my, mz));
        if (k < 0.04) break;
      }
    }
  };

  const light = (x, y, z, nx, ny, nz, lamps, screens, spp, direct, dOut, iOut) => {
    dOut.fill(0);
    iOut.fill(0);
    for (let s = 0; s < direct; s++) {
      dOut[1] += sunAt(x, y, z, nx, ny, nz) / direct;
      for (const l of lamps) dOut[0] += lampAt(l, x, y, z, nx, ny, nz) / direct;
      for (const q of screens) dOut[2] += screenAt(q, x, y, z, nx, ny, nz) / direct;
    }
    // an even spread of first directions, shifted at random for every texel
    const [r1, r2] = [rnd(), rnd()];
    for (let s = 0; s < spp; s++) bounce(x, y, z, nx, ny, nz, lamps, screens, iOut, (r1 + s * 0.7548776662466927) % 1, (r2 + s * 0.5698402909980532) % 1);
    for (let c = 0; c < 3; c++) iOut[c] /= spp;
  };

  /** Walks the texels of a patch by true surface position, not by grid column. */
  const texels = (p, off, fn, size, start) => {
    const [X, Y, w, h] = p.rect;
    const [us, vs] = [new Float32Array(p.nu + 1), new Float32Array(p.nv + 1)];
    const at = (a, b) => (b * (p.nu + 1) + a) * 3;
    const lenOf = (o, q) => Math.hypot(p.P[o] - p.P[q], p.P[o + 1] - p.P[q + 1], p.P[o + 2] - p.P[q + 2]);
    const mu = p.nv >> 1, mv = p.nu >> 1;
    for (let a = 1; a <= p.nu; a++) us[a] = us[a - 1] + lenOf(at(a, mu), at(a - 1, mu));
    for (let b = 1; b <= p.nv; b++) vs[b] = vs[b - 1] + lenOf(at(mv, b), at(mv, b - 1));
    const find = (arr, t) => {
      const g = t * arr[arr.length - 1];
      let a = 0;
      while (a < arr.length - 2 && arr[a + 1] < g) a++;
      return [a, Math.min(1, Math.max(0, (g - arr[a]) / (arr[a + 1] - arr[a] || 1)))];
    };
    const V = new Float32Array(6);
    for (let ty = 0; ty < h; ty++)
      for (let tx = 0; tx < w; tx++) {
        seed = (start + ty * 1299709 + tx * 15485863) | 0;
        const [a, fu] = find(us, Math.min(0.997, Math.max(0.003, tx / (w - 1))));
        const [b, fv] = find(vs, Math.min(0.997, Math.max(0.003, ty / (h - 1))));
        const [q0, q1, q2, q3] = [at(a, b), at(a + 1, b), at(a, b + 1), at(a + 1, b + 1)];
        for (let k = 0; k < 3; k++) {
          V[k] = (p.P[q0 + k] * (1 - fu) + p.P[q1 + k] * fu) * (1 - fv) + (p.P[q2 + k] * (1 - fu) + p.P[q3 + k] * fu) * fv;
          V[k + 3] = (p.N[q0 + k] * (1 - fu) + p.N[q1 + k] * fu) * (1 - fv) + (p.N[q2 + k] * (1 - fu) + p.N[q3 + k] * fu) * fv;
        }
        const l = Math.hypot(V[3], V[4], V[5]) || 1;
        const [nx, ny, nz] = [V[3] / l, V[4] / l, V[5] / l];
        fn((Y + ty) * size + X + tx, V[0] + nx * off, V[1] + ny * off, V[2] + nz * off, nx, ny, nz);
      }
  };

  const dOut = [0, 0, 0];
  const iOut = [0, 0, 0];
  let me;
  parentPort.on('message', ({ r, i, size, base, probe, self }) => {
    if (self) {
      if (!me) {
        me = standing();
        pack(me.patches, size);
        for (const p of me.patches) p.castDay = true;
        me.tree = new Tree(gather([me], 'castDay'));
      }
      const p = me.patches[i];
      const out = new Float32Array(sab, base, size * size);
      const n = draft ? 48 : 128;
      texels(p, 0.003, (o, x, y, z, nx, ny, nz) => {
        const [r1, r2] = [rnd(), rnd()];
        let open = 0;
        for (let q = 0; q < n; q++) {
          cosine(nx, ny, nz, (r1 + q * 0.7548776662466927) % 1, (r2 + q * 0.5698402909980532) % 1);
          const h = me.tree.hit(x, y, z, dir[0], dir[1], dir[2], 0.7, false);
          open += h < 0 ? 1 : 0.42 * (me.tree.dist / 0.7);
        }
        out[o] = open / n;
      }, size, i);
      parentPort.postMessage({ done: true });
      return;
    }
    const m = rooms[r];
    const outside = m.id === 'shell' || m.id === 'yard';
    const lamps = outside ? all.lamps : m.lamps;
    const screens = outside ? [] : m.screens;
    if (probe) {
      const res = [];
      for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        seed = 77;
        light(m.ox + probe[0], m.oy + 0.85, probe[1], ...n, lamps, screens, 1500, 64, dOut, iOut);
        res.push(dOut.map((d, c) => +(d + iOut[c]).toFixed(3)));
      }
      parentPort.postMessage({ probe: m.id, res });
      return;
    }
    if (!m.packed) (m.density = pack(m.patches, size)), (m.packed = true);
    const p = m.patches[i];
    const out = new Float32Array(sab, base, size * size * 6);
    const spp = (draft ? 36 : m.rich ? 150 : 110) * (outside ? 0.6 : 1);
    const direct = draft ? 10 : m.rich ? 40 : 24;
    texels(p, EPS, (o, x, y, z, nx, ny, nz) => {
      light(x, y, z, nx, ny, nz, lamps, screens, spp, direct, dOut, iOut);
      for (let c = 0; c < 3; c++) (out[o * 6 + c] = dOut[c]), (out[o * 6 + 3 + c] = iOut[c]);
    }, size, r * 7919 + i * 104729);
    parentPort.postMessage({ done: true });
  });
  parentPort.postMessage({ ready: true });
} else {
  const { default: sharp } = await import('sharp');
  const args = process.argv.slice(2);
  const draft = args.includes('--draft');
  const only = args.filter((a) => !a.startsWith('--'));
  const rooms = buildHouse();
  const sizes = rooms.map((m) => (draft ? MAP[m.id] / 2 : MAP[m.id]));
  const jobs = [];
  let bytes = 0;
  const bases = rooms.map((m, r) => {
    const want = !only.length || only.includes(m.id);
    const base = bytes;
    if (!want) return -1;
    bytes += sizes[r] ** 2 * 24;
    pack(m.patches, sizes[r]);
    m.patches.forEach((p, i) => p.rect && jobs.push({ r, i, size: sizes[r], base, cost: p.rect[2] * p.rect[3] }));
    if (SPOT[m.id]) jobs.push({ r, i: 0, size: sizes[r], base, probe: SPOT[m.id], cost: 1e6 });
    return base;
  });
  const meSize = 640;
  const meBase = bytes;
  const me = !only.length || only.includes('me') ? standing() : null;
  if (me) {
    bytes += meSize ** 2 * 4;
    pack(me.patches, meSize);
    me.patches.forEach((p, i) => jobs.push({ self: true, i, size: meSize, base: meBase, cost: p.rect[2] * p.rect[3] }));
  }
  jobs.sort((a, b) => b.cost - a.cost);
  const total = jobs.length;
  const sab = new SharedArrayBuffer(bytes);
  const light = { sizes: {}, probes: {}, ...JSON.parse(await readFile(`${OUT}light.json`, 'utf8').catch(() => '{}')) };
  const t0 = Date.now();
  let done = 0;
  await Promise.all(
    Array.from({ length: Math.max(2, availableParallelism() - 1) }, () => new Promise((ok, no) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { sab, draft } });
      w.on('error', no);
      w.on('message', (msg) => {
        if (msg.probe) light.probes[msg.probe] = msg.res;
        if (!msg.ready && ++done % 400 === 0) console.log(`${done}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
        const j = jobs.shift();
        if (j) w.postMessage(j);
        else w.terminate().then(ok);
      });
    })),
  );
  await mkdir(OUT, { recursive: true });
    for (const [r, m] of rooms.entries()) {
    if (bases[r] < 0) continue;
    const size = sizes[r];
    light.sizes[m.id] = size;
    const src = new Float32Array(sab, bases[r], size * size * 6);
    const sum = new Float32Array(size * size * 3);
    const set = new Uint8Array(size * size);
    for (const p of m.patches) {
      if (!p.rect) continue;
      const [X, Y, w, h] = p.rect;
      const R = 4;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const o = (Y + y) * size + X + x;
          for (let c = 0; c < 3; c++) {
            // smooth the bounced light a lot; lamps and sun only a little, so their edges stay
            const here = src[o * 6 + 3 + c];
            let [a, k] = [0, 0];
            for (let j = -R; j <= R; j++)
              for (let i = -R; i <= R; i++) {
                const [u, v] = [x + i, y + j];
                if (u < 0 || v < 0 || u >= w || v >= h) continue;
                const val = src[((Y + v) * size + X + u) * 6 + 3 + c];
                const g = Math.exp(-(i * i + j * j) / (R * 2.2)) / (1 + 3 * ((val - here) / (0.15 + here)) ** 2);
                a += val * g;
                k += g;
              }
            sum[o * 3 + c] = a / k;
            const mid = src[o * 6 + c];
            [a, k] = [0, 0];
            for (let j = -2; j <= 2; j++)
              for (let i = -2; i <= 2; i++) {
                const [u, v] = [x + i, y + j];
                if (u < 0 || v < 0 || u >= w || v >= h) continue;
                const val = src[((Y + v) * size + X + u) * 6 + c];
                const g = Math.exp(-(i * i + j * j) / 2.6) / (1 + (c === 1 ? 5 : 1.2) * ((val - mid) / (0.2 + mid)) ** 2);
                a += val * g;
                k += g;
              }
            sum[o * 3 + c] += a / k;
          }
          set[o] = 1;
        }
      // a one texel gutter so nothing leaks between patches
      for (let y = -1; y <= h; y++)
        for (let x = -1; x <= w; x++) {
          const o = (Y + y) * size + X + x;
          if (set[o] || (x >= 0 && y >= 0 && x < w && y < h)) continue;
          const q = (Y + Math.min(h - 1, Math.max(0, y))) * size + X + Math.min(w - 1, Math.max(0, x));
          for (let c = 0; c < 3; c++) sum[o * 3 + c] = sum[q * 3 + c];
        }
    }
    const img = Buffer.alloc(size * size * 3);
    for (let c = 0; c < 3; c++) for (let i = 0; i < size * size; i++) img[c * size * size + i] = Math.min(255, Math.round(Math.sqrt(sum[i * 3 + c] / RANGE) * 255));
    const info = await sharp(img, { raw: { width: size, height: size * 3, channels: 1 } }).webp({ quality: draft ? 82 : 86, effort: 6 }).toFile(`${OUT}${m.id}.webp`);
    console.log(m.id, size, `${(info.size / 1024).toFixed(0)} kB`);
  }
  if (me) {
    const src = new Float32Array(sab, meBase, meSize * meSize);
    const img = Buffer.alloc(meSize * meSize, 255);
    for (const { rect: [X, Y, w, h] } of me.patches)
      for (let y = -1; y <= h; y++)
        for (let x = -1; x <= w; x++) {
          const [cx, cy] = [Math.min(w - 1, Math.max(0, x)), Math.min(h - 1, Math.max(0, y))];
          let [a, k] = [0, 0];
          for (let j = -2; j <= 2; j++)
            for (let i = -2; i <= 2; i++) {
              const [u, v] = [cx + i, cy + j];
              if (u < 0 || v < 0 || u >= w || v >= h) continue;
              const g = Math.exp(-(i * i + j * j) / 3);
              a += src[(Y + v) * meSize + X + u] * g;
              k += g;
            }
          img[(Y + y) * meSize + X + x] = Math.min(255, Math.round(Math.sqrt(a / k) * 255));
        }
    light.sizes.me = meSize;
    const info = await sharp(img, { raw: { width: meSize, height: meSize, channels: 1 } }).webp({ quality: 84, effort: 6 }).toFile(`${OUT}me.webp`);
    console.log('me', meSize, `${(info.size / 1024).toFixed(0)} kB`);
  }
  await writeFile(`${OUT}light.json`, JSON.stringify(light));
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
