// What is in the house. Eight rooms are the eight real projects, the attic is Zeeshan's, and one room
// is empty. The furniture restates the case study: see docs/design/v5/DESIGN.md before adding any.
import { Room, type Look } from './kit.ts';
import { figure } from './figure.ts';
import type { Person, Pose } from './people.ts';

export const W = 4.4; // room width, inside
export const H = 2.9; // room height, inside
export const D = 3.6; // room depth
export const WALL = 0.16;
export const SLAB = 0.2;
export const FULL = W * 3 + WALL * 4;
export const TOP = SLAB + 3 * (H + SLAB); // the attic floor

export const ROOM_IDS = ['cuepilates', 'production-rescue', 'invoice-ai', 'jema', 'dr-aigent', 'slack-agents', 'diettalk', 'truecert', 'empty', 'attic', 'shell', 'yard'] as const;
export type RoomId = (typeof ROOM_IDS)[number];

/** Column and row of each room, bottom left first. */
export const PLACE: Partial<Record<RoomId, [number, number]>> = {
  cuepilates: [0, 0], 'production-rescue': [1, 0], 'invoice-ai': [2, 0],
  jema: [0, 1], 'dr-aigent': [1, 1], 'slack-agents': [2, 1],
  diettalk: [0, 2], truecert: [1, 2], empty: [2, 2],
};

/** Centre of a room's opening, for the camera and the labels. */
export function centreOf(id: RoomId): [number, number] {
  if (id === 'attic') return [0, TOP + 1.45];
  const p = PLACE[id] ?? [1, 1];
  return [(p[0] - 1) * (W + WALL), SLAB + p[1] * (H + SLAB) + H / 2];
}
const roomAt = (id: RoomId) => {
  const [x, y] = centreOf(id);
  const m = new Room(id, x, y - H / 2);
  m.rich = true;
  return m;
};

/* ---------- Furniture ---------- */

const WOOD = '#b98352';
const DARKWOOD = '#6b4530';
const PAPER = '#f7f4ec';
const INK = '#2b2a33';

function walls(m: Room, wall: string, floor: string[], opt: { low?: string; panel?: 'wood' | 'paint'; ceil?: string; tiles?: boolean } = {}) {
  const e = 0.004;
  const [x, z] = [W / 2 - e, D / 2];
  const bk = -z + e;
  if (opt.tiles) {
    const [nx, nz] = [8, 6];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        m.quad([-x + (i * 2 * x) / nx, e, z - (j * D) / nz], [(2 * x) / nx, 0, 0], [0, 0, -D / nz], { color: floor[(i + j) % floor.length], mat: 'ceramic' });
  } else {
    const n = 11;
    for (let i = 0; i < n; i++) m.quad([-x, e, bk + ((i + 1) * D) / n], [2 * x, 0, 0], [0, 0, -D / n], { color: floor[(i * 7) % floor.length], mat: 'wood' });
  }
  m.quad([-x, 0, bk], [2 * x, 0, 0], [0, H, 0], { color: wall, mat: 'plaster' });
  m.quad([-x, 0, z], [0, 0, -D], [0, H, 0], { color: wall, mat: 'plaster' });
  m.quad([x, 0, bk], [0, 0, D], [0, H, 0], { color: wall, mat: 'plaster' });
  m.quad([-x, H - e, bk], [2 * x, 0, 0], [0, 0, D], { color: opt.ceil ?? '#f3efe6', mat: 'plaster' });
  const low = opt.low;
  if (low) {
    m.box(0, 0, bk + 0.02, 2 * x, 1.0, 0.04, low, { mat: opt.panel ?? 'paint', skip: 'kblr' });
    m.box(-x + 0.02, 0, 0, 0.04, 1.0, D, low, { mat: opt.panel ?? 'paint', skip: 'lbk' });
    m.box(x - 0.02, 0, 0, 0.04, 1.0, D, low, { mat: opt.panel ?? 'paint', skip: 'rbk' });
    m.box(0, 1.0, bk + 0.035, 2 * x, 0.05, 0.07, low, { mat: opt.panel ?? 'paint', skip: 'klr' });
  } else m.box(0, 0, bk + 0.02, 2 * x, 0.14, 0.04, '#f3efe6', { skip: 'kblr' });
}

function windowPane(m: Room, x: number, y: number, w: number, h: number, frame = PAPER) {
  const z = -D / 2 + 0.03;
  m.quad([x - w / 2, y, z], [w, 0, 0], [0, h, 0], { color: '#dcecf5', glow: 'day' });
  const t = 0.07;
  m.box(x, y - t, z + 0.02, w + 2 * t, t, 0.1, frame, { mat: 'wood' });
  m.box(x, y + h, z + 0.02, w + 2 * t, t, 0.08, frame, { mat: 'wood' });
  m.box(x - w / 2 - t / 2, y, z + 0.02, t, h, 0.08, frame, { mat: 'wood' });
  m.box(x + w / 2 + t / 2, y, z + 0.02, t, h, 0.08, frame, { mat: 'wood' });
  m.box(x, y, z + 0.02, 0.04, h, 0.05, frame, { mat: 'wood' });
  m.box(x, y + h / 2, z + 0.02, w, 0.04, 0.05, frame, { mat: 'wood' });
  m.box(x, y - t - 0.04, z + 0.07, w + 0.3, 0.05, 0.2, frame, { mat: 'wood' });
}

function table(m: Room, x: number, z: number, w: number, d: number, h: number, color: string, legs = color) {
  m.box(x, h - 0.07, z, w, 0.07, d, color, { r: 0.02, mat: 'wood' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box(x + sx * (w / 2 - 0.08), 0, z + sz * (d / 2 - 0.08), 0.07, h - 0.07, 0.07, legs, { skip: 'tb', r: 0.01, mat: 'wood' });
}

function chair(m: Room, x: number, z: number, ry: number, color: string, h = 0.53) {
  m.at(x, 0, z, ry, () => {
    m.box(0, h - 0.09, 0, 0.56, 0.09, 0.54, color, { r: 0.035, mat: 'cloth' });
    m.box(0, h + 0.09, -0.26, 0.54, 0.5, 0.07, color, { r: 0.03, mat: 'cloth' });
    m.cyl(0, 0.05, 0, 0.035, h - 0.13, INK, { seg: 8, mat: 'metal' });
    m.cyl(0, 0, 0, 0.24, 0.05, INK, { seg: 14, mat: 'plastic' });
  });
}

function monitor(m: Room, x: number, y: number, z: number, ry: number, w: number, h: number, tex: string, power = 1, stand = true) {
  m.at(x, y, z, ry, () => {
    const lift = stand ? 0.16 : 0;
    m.box(0, lift, -0.03, w + 0.06, h + 0.06, 0.06, '#26262d', { r: 0.02, mat: 'plastic' });
    m.screen(0, lift + 0.03 + h / 2, 0.004, w, h, { tex }, power);
    if (stand) {
      m.box(0, 0, -0.05, 0.08, 0.2, 0.04, '#3a3a43', { skip: 'b', mat: 'plastic' });
      m.box(0, 0, -0.02, 0.32, 0.02, 0.2, '#3a3a43', { skip: 'b', mat: 'plastic' });
    }
  });
}

function plant(m: Room, x: number, y: number, z: number, s: number, pot = '#d9694a', leaf = '#4f7d4b') {
  m.at(x, y, z, 0, () => {
    m.cyl(0, 0, 0, 0.13 * s, 0.24 * s, pot, { top: 0.17 * s, seg: 14, mat: 'ceramic' });
    const blobs = [[0, 0.5, 0, 0.2], [0.13, 0.42, 0.06, 0.14], [-0.13, 0.44, 0.02, 0.15], [0.03, 0.72, -0.02, 0.15], [-0.05, 0.38, 0.12, 0.12]];
    for (const [a, b, c, r] of blobs) m.ball(a * s, b * s, c * s, r * s, leaf, { seg: 12, mat: 'plastic' });
  });
}

function tallPlant(m: Room, x: number, z: number, s = 1, pot = '#e9e4d8') {
  m.at(x, 0, z, 0, () => {
    m.cyl(0, 0, 0, 0.17 * s, 0.32 * s, pot, { top: 0.22 * s, seg: 16, mat: 'ceramic' });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const h = 0.75 + (i % 4) * 0.19;
      m.at(Math.sin(a) * 0.05, 0.3 * s, Math.cos(a) * 0.05, a, () => {
        m.lathe(0, 0, 0, [[0.012, 0], [0.012, h * s * 0.55], [0.09 * s, h * s * 0.75], [0.05 * s, h * s * 0.95], [0.001, h * s * 1.05]], i % 3 ? '#4c7a50' : '#6b9a5b', { seg: 7, mat: 'plastic' });
      }, 0.22 + (i % 3) * 0.13);
    }
  });
}

function pendant(m: Room, x: number, z: number, color: string, power = 7, y = 2.05, r = 0.3) {
  m.cyl(x, y + 0.2, z, 0.012, H - y - 0.2, INK, { seg: 6, mat: 'metal' });
  m.lathe(x, y, z, [[r, 0], [r * 0.92, 0.06], [r * 0.5, 0.19], [0.05, 0.24], [0.001, 0.25]], color, { seg: 26, mat: 'ceramic' });
  m.lathe(x, y + 0.002, z, [[0.04, 0.2], [r * 0.46, 0.17], [r * 0.88, 0.05], [r * 0.98, 0]], '#fff6e4', { seg: 26, mat: 'ceramic' });
  m.ball(x, y + 0.05, z, 0.085, '#fff1cf', { glow: 'lamp', seg: 14 });
  m.lamp(x, y + 0.03, z, 0.1, power);
}

function books(m: Room, x: number, y: number, z: number, w: number, seed: number) {
  const c = ['#c8553d', '#e0b04b', '#4d6d8f', '#f1ebdd', '#5b7f64', '#38384a', '#d98c5f'];
  let a = x - w / 2;
  let i = seed;
  while (a < x + w / 2 - 0.05) {
    const t = 0.045 + ((i * 37) % 5) * 0.012;
    m.box(a + t / 2, y, z, t - 0.004, 0.22 + ((i * 53) % 7) * 0.016, 0.2, c[(i * 3) % 7], { r: 0.006, skip: 'bk' });
    a += t;
    i++;
  }
}

function shelf(m: Room, x: number, y: number, w: number, color = WOOD, z = -D / 2 + 0.16) {
  m.box(x, y, z, w, 0.05, 0.28, color, { r: 0.01, mat: 'wood' });
}

function frame(m: Room, x: number, y: number, w: number, h: number, tex: string, color = DARKWOOD) {
  m.box(x, y, -D / 2 + 0.035, w + 0.1, h + 0.1, 0.05, color, { skip: 'k', mat: 'wood' });
  m.quad([x - w / 2, y + 0.05, -D / 2 + 0.064], [w, 0, 0], [0, h, 0], { tex });
}

function papers(m: Room, x: number, y: number, z: number, h: number, seed: number, color = PAPER) {
  const n = Math.max(1, Math.round(h / 0.1));
  for (let i = 0; i < n; i++) {
    const j = seed + i;
    m.at(x + (((j * 13) % 7) - 3) * 0.011, y + i * 0.1, z + (((j * 29) % 7) - 3) * 0.011, (((j * 17) % 9) - 4) * 0.035, () => {
      m.box(0, 0, 0, 0.44, 0.097, 0.33, i % 4 === 3 ? '#e9c778' : i % 5 === 2 ? '#dfe5e6' : color, { r: 0.006, skip: 'b', mat: 'paper' });
    });
  }
}

/* ---------- People ---------- */

const who = (m: Room, x: number, z: number, ry: number, p: Person, q: Pose, y = 0, extra?: () => void) =>
  m.at(x, y, z, ry, () => {
    figure(m, p, q);
    extra?.();
  });
/** A sheet of paper or a phone in someone's hands. */
const hold = (m: Room, x: number, y: number, z: number, w: number, h: number, tip: number, color = PAPER, d = 0.012) =>
  m.at(x, y, z, 0, () => m.box(0, -h / 2, 0, w, h, d, color, { r: Math.min(0.006, d / 2.1), mat: 'paper' }), tip);

/** A picture over a monitor that is only there before the work: what was used then. */
const old = (m: Room, x: number, y: number, z: number, ry: number, w: number, h: number, tex?: string) =>
  m.group(`old${tex ?? ''}`, 'before', [x, y, z], () => m.at(x, y, z, ry, () => m.quad([-w / 2, 0.19, 0.008], [w, 0, 0], [0, h, 0], tex ? { tex } : { color: '#23242c', mat: 'plastic' })), false);

/** A sheet with a picture on it, seen from the front. */
const sheet = (m: Room, x: number, y: number, z: number, w: number, h: number, tex: string, tip = 0, ry = 0) =>
  m.at(x, y, z, ry, () => {
    m.box(0, 0, 0, w, h, 0.01, PAPER, { r: 0.003, mat: 'paper' });
    m.quad([-w / 2 + 0.006, 0.006, 0.0062], [w - 0.012, 0, 0], [0, h - 0.012, 0], { tex });
  }, tip);

/** The microphone that listens to the visit, and the button that sends the checked note to the clinic's own program. */
const scribe = (m: Room, x: number, y: number, z: number, bx: number, bz: number) =>
  m.group('scribe', 'after', [x, y, z], () => {
    m.cyl(x, y, z, 0.075, 0.02, INK, { seg: 20, mat: 'plastic' });
    m.cyl(x, y + 0.02, z, 0.009, 0.13, '#c9ced8', { seg: 8, mat: 'metal' });
    m.ball(x, y + 0.18, z, 0.044, '#5b5e6b', { seg: 18, squash: 1.35, mat: 'metal' });
    m.cyl(bx, y, bz, 0.115, 0.035, INK, { seg: 24, mat: 'plastic' });
    m.cyl(bx, y + 0.035, bz, 0.085, 0.05, '#f4b942', { seg: 24, mat: 'plastic' });
  });

/** A phone on a small stand, large enough to read from the front of the room. */
const phone = (m: Room, x: number, y: number, z: number, ry: number, tex: string) =>
  m.at(x, y, z, ry, () => {
    m.box(0, 0, -0.02, 0.29, 0.53, 0.03, '#26262d', { r: 0.028, mat: 'plastic' });
    m.screen(0, 0.265, 0.001, 0.25, 0.47, { tex }, 0.4);
    m.box(0, 0, -0.08, 0.1, 0.18, 0.05, '#26262d', { r: 0.01, mat: 'plastic' });
  }, -0.2);

/** Height of a chair for people with legs. */
const SEAT = 0.47;
export const ME: Person = { skin: '#d9a57e', hair: '#2a2120', style: 'swept', beard: '#3f2e26', top: '#3b4252', shirt: '#b9d3ee', legs: '#6b6f7c', shoes: '#efe6d6' };

/* ---------- The rooms ---------- */

/** Where the two reformers stand, side on. */
const BEDS = [[-0.98, 0.72], [-0.98, -0.62]] as const;

function studio() {
  const m = roomAt('cuepilates');
  walls(m, '#c3cfae', ['#dcb88a', '#d5ae7e', '#e2c197'], { low: '#8ea67c' });
  windowPane(m, -1.2, 1.25, 1.25, 1.15);
  pendant(m, -0.28, 0.0, '#f2ead8', 6.5);
  // reformers
  const reformer = (x: number, z: number) => {
    // a frame with two rails, a carriage that slides on them, shoulder rests, springs, a foot bar and straps
    for (const a of [-0.29, 0.29]) m.box(x + a, 0.18, z, 0.07, 0.12, 1.75, '#e8dcc6', { r: 0.015, mat: 'wood' });
    m.box(x, 0.18, z - 0.84, 0.64, 0.12, 0.07, '#e8dcc6', { r: 0.015, mat: 'wood' });
    m.box(x, 0.27, z, 0.5, 0.1, 0.92, '#5d7a5c', { r: 0.04, mat: 'leather' });
    m.box(x, 0.31, z - 0.56, 0.3, 0.08, 0.22, '#5d7a5c', { r: 0.035, mat: 'leather' });
    for (const a of [-0.17, 0.17]) m.box(x + a, 0.36, z - 0.42, 0.1, 0.13, 0.07, '#2f3440', { r: 0.03, mat: 'leather' });
    for (const a of [-0.15, -0.05, 0.05, 0.15]) m.at(x + a, 0.25, z + 0.28, 0, () => m.cyl(0, 0, 0, 0.02, 0.46, a < 0 ? '#c8432f' : a < 0.1 ? '#4f7fa3' : '#e0b04b', { seg: 10, mat: 'metal' }), Math.PI / 2);
    for (const a of [-0.27, 0.27]) {
      m.cyl(x + a, 0.3, z + 0.66, 0.018, 0.3, '#c9ced8', { seg: 12, mat: 'metal' });
      m.cyl(x + a, 0.3, z - 0.82, 0.018, 0.36, '#c9ced8', { seg: 12, mat: 'metal' });
      m.ball(x + a, 0.67, z - 0.82, 0.035, '#2f3440', { seg: 14, mat: 'plastic' });
      m.at(x + a, 0.65, z - 0.82, 0, () => m.cyl(0, 0, 0, 0.007, 0.42, '#d98f73', { seg: 8, mat: 'cloth' }), 2.35);
    }
    m.at(x - 0.29, 0.6, z + 0.66, 0, () => m.cyl(0, 0, 0, 0.03, 0.58, '#2f3440', { seg: 16, mat: 'leather' }), 0, -Math.PI / 2);
    for (const a of [-0.25, 0.25]) for (const b of [-0.8, 0.8]) m.box(x + a, 0, z + b, 0.07, 0.2, 0.07, '#cdb894', { skip: 'tb', mat: 'wood' });
    m.box(x, 0.27, z + 0.78, 0.6, 0.15, 0.05, '#cdb894', { mat: 'wood' });
  };
  m.group('reformers', 'always', [-0.85, 0, 0.45], () => {
    for (const [x, z] of BEDS) m.at(x, 0, z, Math.PI / 2, () => reformer(0, 0));
  });
  // class: only once there is an app to run it
  m.group('who-class', 'after', [-0.85, 0, 0.4], () => {
    // flat back bridge: on the back, feet on the foot bar, hips up
    const bridge: Pose = { seat: 0.5, lean: 0, head: [0, 0.2, 0], hands: [[0.24, 0.57, -0.19], [-0.24, 0.57, -0.19]], fingers: [[0, -1, 0], [0, -1, 0]], elbows: [[1, 0, -0.4], [-1, 0, -0.4]], feet: [[0.1, 0, -0.1], [-0.1, 0, -0.1]] };
    const lie = (i: number, p: Person) => m.at(BEDS[i][0], 0, BEDS[i][1], Math.PI / 2, () => m.at(0, 0.79, 0.63, 0, () => figure(m, p, bridge), -Math.PI / 2 - 0.34));
    lie(0, { skin: '#e6b792', hair: '#6b3f28', style: 'short', top: '#d98f73', legs: '#4c4a5c', shoes: '#f3e6d6', slight: true, sport: true, s: 0.86 });
    lie(1, { skin: '#8a5a3c', hair: '#1f1a1a', style: 'short', top: '#6f86a8', legs: '#33384a', shoes: '#f3e6d6', slight: true, sport: true, s: 0.86 });
  });
  // the teacher
  m.group('who-teacher', 'always', [0.95, 0, 0.35], () => who(m, 0.95, 0.35, -0.75, { skin: '#edc3a3', hair: '#7a4a2a', style: 'long', top: '#3f5a45', legs: '#2f3440', shoes: '#f3e6d6', slight: true, sport: true, s: 0.94 }, {
    lean: 0.03, head: [0.12, 0, -0.04], hands: [[0.17, 0.93, 0.16], [-0.38, 1.36, 0.22]], fingers: [[-0.8, 0.1, 0.4], [-0.5, 0.7, 0.5]], elbows: [[1, -0.2, -0.5], [-0.6, -1, 0]],
  }));
  // the player on the wall
  m.group('player', 'after', [1.05, 1.5, -1.7], () => monitor(m, 1.05, 1.28, -1.7, 0, 1.45, 0.92, 'cuepilates', 1.1, false));
  // before: a wall of handwritten plans
  m.group('notes', 'before', [1.0, 1.4, -1.7], () => {
    for (let i = 0; i < 11; i++)
      m.at(0.45 + (i % 4) * 0.36, 1.2 + Math.floor(i / 4) * 0.42, -D / 2 + 0.03, 0, () => m.box(0, 0, 0, 0.27, 0.34, 0.012, ['#fbf3cf', '#f6f1e6', '#f3d9c8'][i % 3], { r: 0.003, skip: 'k', mat: 'paper' }), 0, ((i * 7) % 5) * 0.045 - 0.09);
  });
  m.group('floornotes', 'before', [1.5, 0, 0.9], () => {
    for (let i = 0; i < 7; i++) m.at(1.35 + ((i * 5) % 7) * 0.1, 0.006, 0.75 + ((i * 3) % 5) * 0.17, i * 1.1, () => m.box(0, 0, 0, 0.25, 0.012, 0.33, '#f8f1dc', { r: 0.003, skip: 'b', mat: 'paper' }));
  });
  // the other equipment the app knows: a box and a jump board
  m.box(1.84, 0, -1.2, 0.44, 0.36, 0.62, '#e8dcc6', { r: 0.02, mat: 'wood' });
  m.box(1.84, 0.36, -1.2, 0.46, 0.08, 0.64, '#5d7a5c', { r: 0.035, mat: 'leather' });
  m.at(0.32, 0.02, -1.42, 0, () => m.box(0, 0, 0, 0.6, 0.86, 0.06, '#5d7a5c', { r: 0.028, mat: 'leather' }), -0.2);
  tallPlant(m, -1.95, -1.4, 1.05);
  return m;
}

function clinic() {
  const m = roomAt('dr-aigent');
  walls(m, '#cfdcf0', ['#eef0f0', '#dfe6ea'], { low: '#7f9bd0', tiles: true });
  windowPane(m, 1.25, 1.3, 1.2, 1.1);
  pendant(m, -0.2, 0.2, '#4c62c9', 6.5);
  // the doctor's desk, screen turned so we can read it
  table(m, -0.85, -0.55, 1.9, 0.8, 0.82, '#e9dcc7', '#c9b897');
  monitor(m, -1.36, 0.82, -0.66, 0.2, 0.9, 0.675, 'dr-aigent', 0.8);
  // before, there is no AI: that screen is off, and the doctor types the whole note into the chart
  old(m, -1.36, 0.82, -0.66, 0.2, 0.9, 0.675);
  // after, the checked note arrives in the clinic's own records program at one press
  monitor(m, -0.43, 0.82, -0.72, 0.02, 0.84, 0.65, 'emr', 0.6);
  old(m, -0.43, 0.82, -0.72, 0.02, 0.84, 0.65, 'emr-empty');
  m.box(-0.62, 0.82, -0.3, 0.48, 0.025, 0.16, '#f1f1ee', { r: 0.008, mat: 'plastic' });
  scribe(m, -1.12, 0.82, -0.28, -1.5, -0.26);
  m.group('chair', 'always', [0.17, 0, 0.45], () => chair(m, 0.17, 0.45, 1.1, '#4c62c9', SEAT));
  m.group('doctor', 'always', [0.17, 0, 0.45], () => m.at(0.17, 0, 0.45, 1.1, () => figure(m, {
    skin: '#edc6a4', hair: '#1d1a1f', style: 'short', top: '#fbfbf8', shirt: '#7f9bd0', coat: true, legs: '#4a5670', shoes: '#33303a',
  }, { seat: SEAT, lean: 0.1, head: [0.1, 0.06, 0.04], hands: [[0.13, 0.62, 0.23], [-0.2, 0.76, 0.3]], fingers: [[-0.4, -0.15, 1], [0.35, 0.35, 1]] })), false);
  m.group('seat-patient', 'always', [1.32, 0, 0.55], () => chair(m, 1.32, 0.55, -1.35, '#c98d62', SEAT));
  m.group('who-patient', 'always', [1.32, 0, 0.55], () => m.at(1.32, 0, 0.55, -1.35, () => figure(m, {
    skin: '#e9bd98', hair: '#5d5856', style: 'bun', top: '#d0705a', legs: '#6a5568', shoes: '#efe6d6', slight: true, s: 0.95,
  }, { seat: SEAT, lean: 0.06, head: [-0.12, 0.03, -0.06], hands: [[0.05, 0.62, 0.24], [-0.05, 0.63, 0.22]], fingers: [[-1, -0.1, 0.5], [1, -0.1, 0.5]] })));
  // couch
  m.box(1.2, 0, -1.25, 1.65, 0.42, 0.68, '#e5e2da', { r: 0.02, mat: 'paint' });
  m.box(1.2, 0.42, -1.25, 1.65, 0.12, 0.68, '#4c62c9', { r: 0.05, mat: 'leather' });
  m.box(1.85, 0.54, -1.25, 0.32, 0.1, 0.5, '#fbfbf8', { r: 0.045, mat: 'cloth' });
  frame(m, 0.28, 1.72, 0.42, 0.555, 'chart', '#f7f4ec');
  // what was said, on a notepad
  m.group('stacks', 'before', [-1.15, 0.82, -0.3], () => {
    sheet(m, -1.16, 0.83, -0.16, 0.3, 0.36, 'jot', -1.15, 0.15);
    m.at(-0.95, 0.835, -0.2, 0.5, () => m.cyl(0, 0, 0, 0.01, 0.2, '#4c62c9', { seg: 8, mat: 'plastic' }), Math.PI / 2);
  });
  return m;
}

function office() {
  const m = roomAt('truecert');
  walls(m, '#ecd391', ['#b9805a', '#ad7550', '#c28b64'], { low: '#dcb562' });
  windowPane(m, -1.3, 1.25, 1.2, 1.15);
  pendant(m, 0.1, 0.1, '#2f6b52', 6.5);
  table(m, 0.35, -0.45, 2.1, 0.85, 0.82, '#a4663f', '#83502f');
  monitor(m, 0.35, 0.82, -0.62, 0, 1.2, 0.76, 'truecert', 0.9);
  old(m, 0.35, 0.82, -0.62, 0, 1.2, 0.76, 'sheet');
  m.box(0.35, 0.82, -0.2, 0.5, 0.025, 0.16, '#f1f1ee', { r: 0.008, mat: 'plastic' });
  m.group('seat-staff', 'always', [1.05, 0, 0.5], () => chair(m, 1.05, 0.5, -0.95, '#2f6b52', SEAT));
  const staff: Person = { skin: '#e8bd9b', hair: '#8b6a4a', style: 'short', top: '#7c9a6b', shirt: '#f7f4ec', legs: '#4a4a52', shoes: '#6b4530' };
  m.group('who-busy', 'before', [1.05, 0, 0.5], () => who(m, 1.05, 0.5, -0.95, staff, {
    seat: SEAT, lean: 0.16, head: [0, 0.34, 0.05], hands: [[0.13, 0.72, 0.29], [-0.13, 0.72, 0.29]], fingers: [[-0.3, 0.5, 0.6], [0.3, 0.5, 0.6]],
  }, 0, () => hold(m, 0, 0.86, 0.35, 0.3, 0.38, -0.5)));
  m.group('who-calm', 'after', [1.05, 0, 0.5], () => who(m, 1.05, 0.5, -0.95, staff, {
    seat: SEAT, lean: -0.03, head: [-0.25, 0, 0.06], hands: [[0.13, 0.62, 0.24], [-0.1, 0.72, 0.25]], fingers: [[-0.4, -0.15, 1], [0.8, 0.1, 0.5]],
  }, 0, () => m.cyl(-0.02, 0.72, 0.33, 0.045, 0.1, '#e2543a', { seg: 14, mat: 'ceramic' })));
  // before: staff sat with each client and filled it in for them
  m.group('who-client', 'before', [-0.3, 0, 0.55], () => {
    chair(m, -0.3, 0.55, 0.95, '#d98c5f', SEAT);
    who(m, -0.3, 0.55, 0.95, { skin: '#c98f68', hair: '#2a1f1c', style: 'long', top: '#d98c5f', legs: '#3d4a63', shoes: '#efe6d6', slight: true, s: 0.94 }, {
      seat: SEAT, lean: 0.05, head: [0, 0.08, 0.05], hands: [[0.08, 0.62, 0.24], [-0.08, 0.62, 0.22]], fingers: [[-0.8, -0.1, 0.5], [0.8, -0.1, 0.5]],
    });
  });
  // before: the process on paper
  m.group('stacks', 'before', [0, 0, 0.6], () => {
    papers(m, -1.85, 0, -0.2, 2.1, 1);
    papers(m, -1.3, 0, 0.0, 1.5, 4);
    papers(m, -1.85, 0, 0.45, 1.3, 9);
    papers(m, -1.25, 0, 0.7, 0.7, 2);
    papers(m, 1.85, 0, 0.2, 1.7, 6);
    papers(m, 1.8, 0, 0.8, 0.9, 11);
    papers(m, -0.42, 0.82, -0.6, 0.5, 7);
    papers(m, 1.12, 0.82, -0.55, 0.5, 12);
  });
  m.group('tidy', 'after', [-1.6, 0, 0.2], () => {
    m.box(-1.62, 0, 0.03, 0.9, 0.09, 0.62, '#2f6b52', { r: 0.04, mat: 'wood' });
    m.box(-1.62, 0.09, 0.05, 0.95, 0.34, 0.74, '#3b8265', { r: 0.1, mat: 'cloth' });
    m.box(-1.62, 0.3, -0.24, 0.95, 0.55, 0.2, '#3b8265', { r: 0.09, mat: 'cloth' });
    // the client fills it in themselves
    who(m, -1.56, 0.2, 0.3, { skin: '#c98f68', hair: '#2a1f1c', style: 'long', top: '#d98c5f', legs: '#3d4a63', shoes: '#efe6d6', slight: true, s: 0.94 }, {
      seat: 0.44, lean: 0.1, head: [0, 0.3, 0], hands: [[0.1, 0.63, 0.27], [-0.1, 0.63, 0.27]], fingers: [[-0.2, -0.1, 1], [0.2, -0.1, 1]],
    }, 0, () => {
      m.box(0, 0.605, 0.32, 0.4, 0.022, 0.27, '#c9ced8', { r: 0.008, mat: 'metal' });
      m.at(0, 0.62, 0.45, 0, () => m.box(0, 0, 0, 0.4, 0.27, 0.016, '#c9ced8', { r: 0.007, mat: 'metal' }), 0.28);
    });
  });
  // sorted waste: what the certificate is for
  m.group('bins', 'after', [1.78, 0, -0.26], () => {
    for (const [i, c] of (['#3b82b0', '#e0b04b', '#4f9a63'] as const).entries()) {
      const x = 1.5 + i * 0.28;
      const z = -0.62 + i * 0.36;
      m.box(x, 0, z, 0.36, 0.6, 0.34, c, { r: 0.03, mat: 'plastic' });
      m.box(x, 0.61, z, 0.39, 0.07, 0.37, c, { r: 0.025, mat: 'plastic' });
      m.box(x, 0.645, z + 0.178, 0.2, 0.018, 0.02, INK, { r: 0.004, mat: 'plastic' });
      m.box(x, 0.24, z + 0.166, 0.17, 0.17, 0.014, '#f7f4ec', { r: 0.006, mat: 'paper' });
    }
  });
  tallPlant(m, -1.98, -1.42, 1.1, '#d9694a');
  return m;
}

function machineRoom() {
  const m = roomAt('production-rescue');
  walls(m, '#7f6a78', ['#8d8591', '#7f7784'], { low: '#5d4c5a', tiles: true, ceil: '#8f7d88' });
  pendant(m, 0, 0.35, '#d9694a', 5.5);
  // racks
  for (let i = 0; i < 2; i++) {
    const x = -1.72 + i * 0.82;
    m.box(x, 0, -1.3, 0.78, 2.15, 0.75, '#2d2c36', { r: 0.02, mat: 'metal' });
    for (let j = 0; j < 6; j++) {
      m.box(x, 0.16 + j * 0.32, -0.92, 0.66, 0.25, 0.04, '#464453', { r: 0.012, skip: 'k', mat: 'plastic' });
      for (let l = 0; l < 3; l++) {
        const bad = (i * 6 + j + l) % 4 === 1;
        m.group(bad ? 'badlights' : 'lights', bad ? 'before' : 'always', [0, 0, 0], () => m.box(x - 0.24 + l * 0.09, 0.26 + j * 0.32, -0.893, 0.045, 0.045, 0.02, bad ? '#ff5a3c' : '#78e08f', { glow: bad ? 'bad' : 'good', skip: 'k', r: 0.004 }));
        if (bad) m.group('goodlights', 'after', [0, 0, 0], () => m.box(x - 0.24 + l * 0.09, 0.26 + j * 0.32, -0.893, 0.045, 0.045, 0.02, '#78e08f', { glow: 'good', skip: 'k', r: 0.004 }));
      }
    }
  }
  // the production database, on its plinth
  m.box(1.35, 0, -0.55, 1.15, 0.16, 1.15, '#5d4c5a', { r: 0.03 });
  m.group('database', 'after', [1.35, 0.16, -0.55], () => {
    for (let i = 0; i < 3; i++) {
      m.cyl(1.35, 0.17 + i * 0.36, -0.55, 0.42, 0.32, '#f0c24b', { seg: 34, mat: 'metal' });
      m.cyl(1.35, 0.485 + i * 0.36, -0.55, 0.38, 0.05, '#a8822a', { seg: 30, mat: 'metal' });
    }
  });
  // the app: the schedule of a conference
  m.box(1.32, 1.4, -D / 2 + 0.05, 1.36, 0.8, 0.07, '#26262d', { r: 0.02, mat: 'plastic' });
  m.group('guardscreen', 'after', [1.32, 1.8, -1.7], () => m.screen(1.32, 1.8, -D / 2 + 0.09, 1.3, 0.74, { tex: 'schedule' }, 0.7));
  m.group('downscreen', 'before', [1.32, 1.8, -1.7], () => m.screen(1.32, 1.8, -D / 2 + 0.09, 1.3, 0.74, { tex: 'down' }, 0), false);
  // the team's bug list
  m.box(0.1, 1.1, -D / 2 + 0.03, 0.72, 0.98, 0.04, '#b98352', { r: 0.01, mat: 'wood' });
  m.group('bugs', 'before', [0.1, 1.6, -1.7], () => m.quad([-0.22, 1.14, -D / 2 + 0.056], [0.64, 0, 0], [0, 0.9, 0], { tex: 'bugs' }), false);
  m.group('bugsdone', 'after', [0.1, 1.6, -1.7], () => m.quad([-0.22, 1.14, -D / 2 + 0.054], [0.64, 0, 0], [0, 0.9, 0], { tex: 'bugs-done' }));
  // the hole where it was
  m.group('hole', 'before', [1.35, 0.16, -0.55], () => {
    m.cyl(1.35, 0.161, -0.55, 0.42, 0.012, '#2a222b', { seg: 30 });
    for (let i = 0; i < 6; i++) m.at(1.35 + Math.sin(i * 1.9) * 0.62, 0.02, -0.3 + Math.cos(i * 1.9) * 0.55, i, () => m.box(0, 0, 0, 0.2, 0.05, 0.13, '#f0c24b', { r: 0.01, mat: 'metal' }));
  });
  // the guard: a barrier in front of it
  m.group('guard', 'after', [0.72, 0, 0.3], () => {
    for (const x of [0.72, 1.98]) {
      m.cyl(x, 0, 0.3, 0.06, 0.86, '#f7f4ec', { seg: 12, mat: 'plastic' });
      m.cyl(x, 0, 0.3, 0.14, 0.05, INK, { seg: 14, mat: 'plastic' });
    }
    for (let i = 0; i < 6; i++) m.box(0.84 + i * 0.204, 0.72, 0.3, 0.2, 0.11, 0.06, i % 2 ? '#f7f4ec' : '#e2543a', { r: 0.008, mat: 'plastic' });
    m.box(1.35, 0.26, 0.31, 0.78, 0.46, 0.04, '#26262d', { r: 0.015, mat: 'plastic' });
    m.screen(1.35, 0.49, 0.332, 0.74, 0.42, { tex: 'guard' }, 0.3);
  });
  const founder: Person = { skin: '#f0c9ab', hair: '#a8743d', style: 'short', top: '#c9a14a', shirt: '#f7f4ec', legs: '#46506b', shoes: '#efe6d6' };
  m.group('who-stuck', 'before', [-0.75, 0, 0.55], () => who(m, -1.0, 0.55, 0.9, founder, {
    lean: 0.05, head: [0.1, 0.12, 0.1], hands: [[-0.08, 1.02, 0.19], [-0.02, 1.27, 0.2]], fingers: [[-1, 0.05, 0.1], [0.25, 1, -0.1]], elbows: [[0.7, -0.6, 0.3], [-0.5, -1, 0.35]],
  }));
  m.group('who-glad', 'after', [-0.75, 0, 0.55], () => who(m, -1.32, 0.55, 0.65, founder, {
    lean: 0, head: [0.2, -0.05, -0.05], hands: [[0.36, 1.12, 0.26], [-0.23, 0.8, 0.05]], fingers: [[0.5, 0.75, 0.4], [0.05, -1, 0.1]], elbows: [[0.6, -1, 0], [-0.5, -0.4, -1]],
  }));
  m.box(-1.75, 0, 0.6, 0.5, 0.42, 0.42, '#a77b52', { r: 0.01, mat: 'paper' });
  return m;
}

function herbal() {
  const m = roomAt('jema');
  walls(m, '#e7c9a4', ['#8d5a3c', '#83523a', '#986444'], { low: '#b97b52', panel: 'wood' });
  // the medicine cabinet: a wall of small drawers
  m.box(-0.75, 0, -1.52, 2.7, 2.3, 0.44, '#7a3f28', { r: 0.02, mat: 'wood' });
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6; j++) {
      const x = -1.95 + i * 0.3;
      const y = 0.32 + j * 0.31;
      m.box(x, y, -1.29, 0.265, 0.27, 0.04, (i * 5 + j * 3) % 7 === 0 ? '#c07a4a' : '#a9633c', { r: 0.012, skip: 'k', mat: 'wood' });
      m.ball(x, y + 0.135, -1.255, 0.024, '#dca24a', { seg: 8, mat: 'metal' });
    }
  windowPane(m, 1.45, 1.25, 0.95, 1.1, '#7a3f28');
  pendant(m, 0.3, 0.2, '#f4ead2', 6.5, 1.98, 0.36);
  table(m, 0.95, -0.35, 1.7, 0.8, 0.82, '#7a3f28');
  monitor(m, 0.64, 0.82, -0.5, 0.06, 0.76, 0.57, 'jema', 0.8);
  old(m, 0.64, 0.82, -0.5, 0.06, 0.76, 0.57);
  monitor(m, 1.4, 0.82, -0.48, -0.14, 0.7, 0.54, 'emr', 0.5);
  old(m, 1.4, 0.82, -0.48, -0.14, 0.7, 0.54, 'emr-empty');
  m.at(1.05, 0.82, -0.12, 0, () => m.box(0, 0, 0, 0.44, 0.025, 0.15, '#f1f1ee', { r: 0.008, mat: 'plastic' }));
  scribe(m, 0.74, 0.82, -0.06, 0.52, -0.12);
  // the doctor reads the pulse at the wrist, over a small stand
  m.group('stand', 'always', [-0.33, 0, 0.8], () => {
    m.cyl(-0.33, 0, 0.8, 0.12, 0.53, '#8d5a3c', { seg: 18, top: 0.16, mat: 'wood' });
    m.box(-0.33, 0.53, 0.8, 0.36, 0.075, 0.24, '#e8c15a', { r: 0.037, mat: 'cloth' });
  });
  m.group('seat-doctor', 'after', [0.02, 0, 0.48], () => chair(m, 0.02, 0.48, -1.32, '#c9573f', SEAT));
  const doc: Person = { skin: '#edc6a4', hair: '#26211f', style: 'bun', top: '#e2e0da', shirt: '#b97b52', coat: true, legs: '#5d4c46', shoes: '#33303a', slight: true, s: 0.97 };
  m.group('who-jema-doctor', 'after', [0.02, 0, 0.48], () => who(m, 0.02, 0.48, -1.32, doc, {
    seat: SEAT, lean: 0.24, head: [0.12, 0.12, 0.03], hands: [[0.131, 0.665, 0.42], [-0.08, 0.6, 0.27]], fingers: [[-0.035, -0.5, 1], [0.5, -0.12, 0.8]], curl: [0.34, 0.3],
  }));
  // before: the visit is over, and the doctor types up the note while the patient waits
  m.group('who-jema-typing', 'before', [0.46, 0, 0.3], () => {
    chair(m, 0.46, 0.3, 2.3, '#c9573f', SEAT);
    who(m, 0.46, 0.3, 2.3, doc, {
      seat: SEAT, lean: 0.14, head: [0, 0.12, 0], hands: [[0.12, 0.9, 0.36], [-0.12, 0.9, 0.36]], fingers: [[-0.15, -0.2, 1], [0.15, -0.2, 1]], curl: [0.3, 0.3],
    });
  });
  m.group('seat-patient', 'always', [-0.84, 0, 0.45], () => m.lathe(-0.84, 0, 0.45, [[0.225, 0], [0.235, 0.02], [0.24, 0.2], [0.236, 0.335], [0.226, 0.345], [0.236, 0.355], [0.246, 0.385], [0.238, 0.42], [0.2, 0.437], [0.1, 0.442], [0.0001, 0.443]], '#c9573f', { seg: 48, mat: 'cloth' }));
  m.group('who-jema-patient', 'always', [-0.84, 0, 0.45], () => who(m, -0.84, 0.45, 1.25, { skin: '#e9bd98', hair: '#5d5856', style: 'short', top: '#6d8a78', legs: '#4c4238', shoes: '#efe6d6' }, {
    seat: 0.44, lean: 0.17, head: [-0.14, 0.06, 0.02], hands: [[0.1, 0.565, 0.24], [-0.176, 0.561, 0.4]], fingers: [[-0.35, -0.12, 0.9], [0.2, -0.02, 1]], palms: [[0, -1, 0], [-0.33, 1, 0.1]], curl: [0.3, 0.32],
  }));
  // before: what was said, on a notepad
  m.group('stacks', 'before', [1.3, 0.82, -0.1], () => {
    sheet(m, 1.36, 0.83, 0.0, 0.28, 0.34, 'jot', -1.15, -0.2);
  });
  // after: what the patient takes home, the herbs and their own report on a phone
  m.group('herbs', 'after', [-1.6, 0, 0.95], () => {
    m.cyl(-1.62, 0, 0.98, 0.17, 0.04, '#7a3f28', { seg: 24, mat: 'wood' });
    m.cyl(-1.62, 0.04, 0.98, 0.035, 0.42, '#7a3f28', { seg: 12, mat: 'wood' });
    m.cyl(-1.62, 0.46, 0.98, 0.3, 0.045, '#8d5a3c', { seg: 36, mat: 'wood' });
    phone(m, -1.7, 0.505, 0.98, 0.12, 'report');
    for (let i = 0; i < 3; i++) m.box(-1.5 + i * 0.05, 0.505, 0.9 + i * 0.08, 0.11, 0.17, 0.035, i % 2 ? '#e9e4d8' : '#c9573f', { r: 0.012, mat: 'paper' });
  });
  // mortar, jars
  m.cyl(0.24, 0.82, -0.3, 0.07, 0.11, '#e9e4d8', { top: 0.105, seg: 14, mat: 'ceramic' });
  for (let i = 0; i < 4; i++) m.lathe(-1.75 + i * 0.36, 2.3, -1.5, [[0.085, 0], [0.1, 0.012], [0.122, 0.08], [0.126, 0.14], [0.112, 0.2], [0.086, 0.222], [0.086, 0.236], [0.1, 0.24], [0.1, 0.254], [0.05, 0.272], [0.016, 0.276], [0.022, 0.296], [0.0001, 0.306]], ['#e9e4d8', '#7d9a8a', '#e9e4d8', '#c9573f'][i], { seg: 40, mat: 'ceramic' });
  return m;
}

function agents() {
  const m = roomAt('slack-agents');
  walls(m, '#c9b4d6', ['#d9d2dc', '#cfc6d3'], { low: '#8c6aa0', tiles: true });
  pendant(m, 0.2, 0.35, '#f0c24b', 6.5);
  // two agents. Before, nothing holds them. After, each works in its own container.
  const robot = (x: number, body: string, seed: number, job: string) => {
    m.box(x, 0, -0.95, 1.05, 0.12, 1.0, '#4b3a57', { r: 0.02, mat: 'metal' });
    m.group(`cage${seed}`, 'after', [x, 0.12, -0.95], () => {
      for (const a of [-0.49, 0.49]) for (const b of [-0.46, 0.46]) m.box(x + a, 0.12, -0.95 + b, 0.045, 1.75, 0.045, '#4b3a57', { skip: 'tb', r: 0.008, mat: 'metal' });
      m.box(x, 1.87, -0.95, 1.05, 0.08, 1.0, '#4b3a57', { r: 0.02, mat: 'metal' });
    });
    m.at(x, 0.12, -0.95, 0.12, () => {
      m.box(0, 0.1, 0, 0.5, 0.56, 0.36, body, { r: 0.08, mat: 'plastic' });
      m.quad([-0.17, 0.2, 0.183], [0.34, 0, 0], [0, 0.34, 0], { tex: job });
      m.box(0, 0.72, 0, 0.58, 0.42, 0.42, '#f7f4ec', { r: 0.1, mat: 'plastic' });
      m.box(0, 0.8, 0.2, 0.42, 0.24, 0.03, '#2b2a33', { r: 0.012, mat: 'plastic' });
      for (const e of [-0.1, 0.1]) {
        m.group('goodeyes', 'after', [0, 0, 0], () => m.box(e, 0.87, 0.21, 0.06, 0.1, 0.02, '#78e08f', { glow: 'good', r: 0.006, skip: 'k' }));
        m.group('badeyes', 'before', [0, 0, 0], () => m.box(e, 0.87, 0.21, 0.06, 0.1, 0.02, '#ff5a3c', { glow: 'bad', r: 0.006, skip: 'k' }));
      }
      m.cyl(0, 1.14, 0, 0.015, 0.16, INK, { seg: 6, mat: 'plastic' });
      m.ball(0, 1.33, 0, 0.045, '#f0c24b', { seg: 10, mat: 'metal' });
      m.box(-0.15, 0, 0, 0.13, 0.1, 0.24, INK, { r: 0.02, mat: 'plastic' });
      m.box(0.15, 0, 0, 0.13, 0.1, 0.24, INK, { r: 0.02, mat: 'plastic' });
    });
  };
  m.group('robots', 'always', [-1, 0, -0.95], () => {
    robot(-1.55, '#6fb0d8', 1, 'job-plan');
    robot(-0.46, '#e27a5c', 2, 'job-code');
  });
  // two clocks: the team worked in two time zones
  for (const [x, h, min] of [[-1.42, 9, 10], [-0.62, 5, 10]] as const) {
    m.at(x, 2.42, -D / 2 + 0.02, 0, () => {
      m.lathe(0, 0, 0, [[0.2, 0], [0.2, 0.045], [0.172, 0.05], [0.17, 0.03]], '#4b3a57', { seg: 40, mat: 'plastic' });
      m.lathe(0, 0.03, 0, [[0.17, 0], [0.0001, 0]], '#fbf8f1', { seg: 40, mat: 'paper' });
    }, Math.PI / 2);
    for (const [a, l, w] of [[((h + min / 60) / 12) * Math.PI * 2, 0.09, 0.02], [(min / 60) * Math.PI * 2, 0.135, 0.013]])
      m.at(x, 2.42, -D / 2 + 0.06, 0, () => m.box(0, -0.012, 0, w, l, 0.008, INK, { r: 0.003, mat: 'plastic' }), 0, -a);
  }
  // the person who approves: asleep while the work waits, then at the button
  table(m, 1.35, 0.2, 1.3, 0.72, 0.78, '#f0e6d6', '#b9a98f');
  m.cyl(1.02, 0.78, 0.1, 0.14, 0.045, INK, { seg: 20, mat: 'plastic' });
  m.cyl(1.02, 0.825, 0.1, 0.105, 0.065, '#4fae6a', { seg: 20, mat: 'plastic' });
  monitor(m, 1.76, 0.78, 0.2, -0.3, 0.62, 0.46, 'slack', 0.4);
  old(m, 1.76, 0.78, 0.2, -0.3, 0.62, 0.46, 'slack-wait');
  const lead: Person = { skin: '#b67c55', hair: '#241c1c', style: 'long', top: '#8c4a6b', legs: '#3b3f52', shoes: '#efe6d6', slight: true, s: 0.96 };
  m.group('who-asleep', 'before', [1.3, 0, -0.35], () => {
    chair(m, 1.3, -0.45, 0, '#8c6aa0', SEAT);
    who(m, 1.3, -0.45, 0, lead, { seat: SEAT, asleep: true, lean: 0.5, head: [0.12, 0.12, 1.2], hands: [[-0.06, 0.765, 0.36], [-0.16, 0.765, 0.33]], fingers: [[-1, 0, 0.25], [1, 0, 0.35]], elbows: [[1, -0.2, 0.3], [-1, -0.2, 0.3]] });
  });
  m.group('who-yes', 'after', [1.3, 0, -0.35], () => who(m, 1.3, -0.35, -0.12, lead, {
    lean: 0.16, head: [-0.12, 0.2, 0], hands: [[0.22, 0.86, 0.14], [-0.21, 0.92, 0.33]], fingers: [[0, -0.7, 0.8], [-0.15, -0.75, 0.6]], elbows: [[1, 0, -0.6], [-1, 0, -0.5]],
  }));
  // the fixes that are waiting
  m.group('stacks', 'before', [1.4, 0.78, 0.2], () => {
    papers(m, 0.98, 0, 0.98, 0.5, 2);
    papers(m, 1.9, 0, 0.95, 0.8, 7);
  });
  frame(m, 1.35, 1.95, 0.85, 0.52, 'rules', '#4b3a57');
  return m;
}

function kitchen() {
  const m = roomAt('diettalk');
  walls(m, '#f6d3b0', ['#f3ece0', '#e59a68'], { low: '#f3ece0', tiles: true });
  windowPane(m, -0.15, 1.4, 1.05, 1.0);
  pendant(m, -0.1, 0.4, '#e0743c', 6.5);
  // the patient's side: counter and fridge
  m.box(-0.2, 0, -1.42, 1.7, 0.85, 0.62, '#7fa08c', { r: 0.015, mat: 'paint' });
  m.box(-0.2, 0.85, -1.4, 1.76, 0.06, 0.68, '#f3ece0', { r: 0.015, mat: 'ceramic' });
  for (let i = 0; i < 3; i++) {
    m.box(-0.75 + i * 0.55, 0.1, -1.1, 0.5, 0.66, 0.03, '#8db09b', { r: 0.012, skip: 'k' });
    m.box(-0.58 + i * 0.55, 0.62, -1.075, 0.03, 0.1, 0.03, '#e8c15a', { r: 0.008, mat: 'metal' });
  }
  m.box(-1.6, 0, -1.35, 0.85, 1.95, 0.75, '#e0743c', { r: 0.08, mat: 'plastic' });
  m.box(-1.6, 1.28, -0.965, 0.8, 0.015, 0.02, '#a94f22', { r: 0.004 });
  m.box(-1.28, 1.38, -0.95, 0.04, 0.3, 0.05, '#f3ece0', { r: 0.015, mat: 'ceramic' });
  m.box(-1.28, 0.8, -0.95, 0.04, 0.38, 0.05, '#f3ece0', { r: 0.015, mat: 'ceramic' });
  m.cyl(-0.62, 0, 0.42, 0.26, 0.05, '#b98352', { seg: 20, mat: 'wood' });
  m.cyl(-0.62, 0.05, 0.42, 0.055, 0.62, '#b98352', { seg: 12, mat: 'wood' });
  m.cyl(-0.62, 0.67, 0.42, 0.52, 0.055, '#d5a06e', { seg: 36, mat: 'wood' });
  m.cyl(-0.72, 0.725, 0.42, 0.19, 0.028, '#fbfbf8', { seg: 24, mat: 'ceramic' });
  for (const [x, z, c] of [[-0.79, 0.35, '#6fa35a'], [-0.65, 0.35, '#d9534a'], [-0.79, 0.5, '#f0c24b'], [-0.65, 0.5, '#c98f5a']] as const) m.ball(x, z < 0.4 ? 0.8 : 0.775, z, z < 0.4 ? 0.068 : 0.05, c, { seg: 16, squash: 0.8 });
  m.group('seat-patient', 'always', [-1.4, 0, 0.42], () => chair(m, -1.4, 0.42, 1.35, '#7fa08c', SEAT));
  const patient: Person = { skin: '#c98f68', hair: '#2a1f1c', style: 'short', top: '#4f7fa3', legs: '#4c4238', shoes: '#efe6d6' };
  // before: written down by hand, on both sides
  m.group('who-write', 'before', [-1.4, 0, 0.42], () => who(m, -1.4, 0.42, 1.35, patient, {
    seat: SEAT, lean: 0.2, head: [0, 0.3, 0], hands: [[0.14, 0.7, 0.33], [-0.1, 0.71, 0.33]], fingers: [[-0.5, -0.1, 0.8], [0.35, -0.3, 0.8]],
  }));
  m.group('diary', 'before', [-0.6, 0.72, 0.5], () => {
    m.at(-0.92, 0.725, 0.55, 1.2, () => m.box(0, 0, 0, 0.2, 0.012, 0.27, '#fbf3cf', { r: 0.004, mat: 'paper' }));
    m.at(-0.4, 0.725, 0.55, 0.5, () => m.box(0, 0, 0, 0.2, 0.012, 0.27, PAPER, { r: 0.004, mat: 'paper' }));
    papers(m, 1.75, 0.78, -0.05, 0.6, 8);
  });
  m.group('pins', 'before', [-1.6, 1.5, -0.96], () => {
    for (let i = 0; i < 4; i++) m.box(-1.83 + (i % 2) * 0.24, 1.36 + Math.floor(i / 2) * 0.26, -0.965, 0.16, 0.2, 0.012, ['#fbf3cf', PAPER, '#f3d9c8', '#fbf3cf'][i], { r: 0.003, skip: 'k' });
  }, false);
  // after: a photo of the plate, and the doctor sees it
  m.group('who-photo', 'after', [-1.4, 0, 0.42], () => who(m, -1.4, 0.42, 1.35, patient, {
    seat: SEAT, lean: 0.06, head: [0, 0.22, 0], hands: [[0.07, 0.9, 0.31], [-0.07, 0.9, 0.31]], fingers: [[-0.35, 0.7, 0.4], [0.35, 0.7, 0.4]],
  }, 0, () => hold(m, 0, 1.08, 0.39, 0.13, 0.25, -0.5, '#26262d', 0.018)));
  m.group('phone', 'after', [-0.3, 0.725, 0.5], () => phone(m, -0.36, 0.725, 0.5, 0.05, 'diettalk'));
  // the doctor's side: a desk, and the same record on it
  table(m, 1.5, -0.25, 1.15, 0.7, 0.78, '#e9dcc7', '#c9b897');
  monitor(m, 1.6, 0.78, -0.36, -0.32, 0.92, 0.58, 'portal', 0.8);
  old(m, 1.6, 0.78, -0.36, -0.32, 0.92, 0.58);
  // a lab report that fills in the form, and a scale
  m.group('lab', 'after', [1.3, 0.78, 0.02], () => sheet(m, 1.72, 0.78, 0.02, 0.24, 0.31, 'lab', -0.35, -0.2));
  m.box(-1.86, 0, 1.2, 0.42, 0.055, 0.4, '#f7f4ec', { r: 0.025, mat: 'plastic' });
  m.at(-1.86, 0.058, 1.1, 0, () => m.box(0, 0, 0, 0.17, 0.006, 0.08, '#2b2a33', { r: 0.002, mat: 'plastic' }));
  m.group('seat-doctor', 'always', [0.82, 0, 0.2], () => chair(m, 0.82, 0.2, 1.95, '#4f7fa3', SEAT));
  m.group('who-diet-doctor', 'always', [0.82, 0, 0.2], () => who(m, 0.82, 0.2, 1.95, { skin: '#e9bd98', hair: '#1d1a1f', style: 'long', top: '#fbfbf8', shirt: '#7fa08c', coat: true, legs: '#4a5670', shoes: '#33303a', slight: true, s: 0.97 }, {
    seat: SEAT, lean: 0.08, head: [0.05, 0.02, 0], hands: [[0.12, 0.84, 0.32], [-0.1, 0.62, 0.24]], fingers: [[-0.2, -0.15, 1], [0.6, -0.1, 0.8]],
  }));
  plant(m, 0.4, 0.91, -1.35, 0.72, '#e0743c');
  for (let i = 0; i < 3; i++) m.ball(-0.75 + i * 0.13, 0.98, -1.3 + (i % 2) * 0.08, 0.07, ['#d9534a', '#e0943c', '#8db04f'][i], { seg: 12 });
  tallPlant(m, 1.2, -1.45, 1.0, '#e0743c');
  return m;
}

function postRoom() {
  const m = roomAt('invoice-ai');
  walls(m, '#a9cbc6', ['#c99e6f', '#bf9364', '#d2a97b'], { low: '#5f9791' });
  pendant(m, -0.2, 0.2, '#f7f4ec', 6.5);
  // pigeonholes, one per vendor
  m.box(-1.1, 1.05, -1.6, 1.75, 1.45, 0.34, '#e9dcc0', { r: 0.015, mat: 'wood' });
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      m.box(-1.77 + i * 0.335, 1.11 + j * 0.35, -1.435, 0.295, 0.3, 0.02, '#8b7350', { r: 0.004, skip: 'k', mat: 'wood' });
      if ((i * 3 + j * 5) % 4) m.box(-1.77 + i * 0.335, 1.12 + j * 0.35, -1.42, 0.2, 0.08 + ((i + j) % 3) * 0.05, 0.03, PAPER, { r: 0.004, skip: 'k', mat: 'paper' });
    }
  // the reader: paper in, rows out
  m.box(0.2, 0, -0.75, 1.5, 0.75, 0.85, '#d9694a', { r: 0.06, mat: 'plastic' });
  m.box(0.2, 0.75, -0.75, 0.85, 0.3, 0.6, '#f7f4ec', { r: 0.05, mat: 'plastic' });
  m.box(0.2, 0.83, -0.44, 0.62, 0.035, 0.03, INK, { r: 0.008 });
  sheet(m, 0.2, 1.05, -0.8, 0.42, 0.52, 'inv-b', -0.25);
  m.at(0.2, 0.84, -0.3, 0, () => m.box(0, 0, 0, 0.42, 0.012, 0.3, PAPER, { r: 0.003, mat: 'paper' }), 0.12);
  monitor(m, 1.06, 1.22, -1.7, 0, 1.3, 0.85, 'invoice', 0.9, false);
  m.group('oldsheet', 'before', [1.06, 1.6, -1.69], () => m.quad([0.41, 1.25, -1.69], [1.3, 0, 0], [0, 0.85, 0], { tex: 'sheet' }), false);
  const clerk: Person = { skin: '#8a5a3c', hair: '#1f1a1a', style: 'short', top: '#e0b04b', legs: '#3d4a63', shoes: '#efe6d6' };
  m.group('who-buried', 'before', [1.45, 0, -0.42], () => {
    chair(m, 1.45, -0.46, 0, '#5f9791', SEAT);
    who(m, 1.45, -0.46, 0, clerk, {
      seat: SEAT, lean: 0.14, head: [0.3, 0.26, 0.04], hands: [[0.1, 0.8, 0.38], [-0.1, 0.8, 0.38]], fingers: [[-0.15, -0.15, 1], [0.15, -0.15, 1]], curl: [0.3, 0.3],
    });
    // a laptop, and the invoice being typed in
    m.box(1.45, 0.72, 0.06, 0.4, 0.022, 0.27, '#c9ced8', { r: 0.008, mat: 'metal' });
    m.at(1.45, 0.735, 0.19, 0, () => m.box(0, 0, 0, 0.4, 0.24, 0.016, '#c9ced8', { r: 0.007, mat: 'metal' }), 0.3);
    sheet(m, 1.12, 0.725, 0.24, 0.24, 0.3, 'inv-hand', -0.5, 0.1);
  });
  m.group('who-feed', 'after', [-0.55, 0, 0.1], () => who(m, -0.55, 0.12, 0.95, clerk, {
    lean: 0.06, head: [0.25, 0.08, 0], hands: [[0.24, 1.02, 0.33], [-0.2, 0.8, 0.06]], fingers: [[0.1, 0.2, 1], [0.05, -1, 0.1]], elbows: [[0.7, -1, -0.2], [-0.5, -0.4, -1]],
  }, 0, () => hold(m, 0.27, 1.2, 0.492, 0.22, 0.3, -0.3)));
  m.group('stacks', 'before', [0, 0, 0.6], () => {
    papers(m, -1.75, 0, 0.55, 1.1, 4);
    papers(m, -1.05, 0, -0.9, 0.9, 6);
    papers(m, 0.35, 0, 0.35, 0.8, 7);
    papers(m, 0.72, 0, 0.35, 0.5, 1);
    papers(m, 1.8, 0.72, 0.1, 0.4, 5);
  });
  table(m, 1.5, 0.1, 0.95, 0.7, 0.72, '#e9dcc0');
  // no two vendors send the same invoice
  for (const [x, t, a] of [[-0.3, 'inv-a', 0.04], [0.08, 'inv-hand', -0.05], [0.46, 'inv-c', 0.03]] as const)
    m.at(x, 0.24, -0.318, 0, () => sheet(m, 0, 0, 0, 0.29, 0.38, t), 0, a);
  // a recycling company
  m.box(-1.86, 0, -1.02, 0.5, 0.74, 0.46, '#3f7fa8', { r: 0.03, mat: 'plastic' });
  m.box(-1.86, 0.74, -1.02, 0.54, 0.07, 0.5, '#2f6488', { r: 0.025, mat: 'plastic' });
  m.quad([-2.02, 0.24, -0.786], [0.32, 0, 0], [0, 0.32, 0], { tex: 'recycle' });
  m.group('trays', 'after', [1.4, 0.72, 0.1], () => {
    // done, and seen before
    for (const [x, c] of [[1.24, '#4f9a63'], [1.7, '#e2543a']] as const) {
      m.box(x, 0.72, 0.1, 0.4, 0.02, 0.5, c, { r: 0.006, mat: 'plastic' });
      for (const e of [-0.19, 0.19]) m.box(x + e, 0.72, 0.1, 0.02, 0.1, 0.5, c, { r: 0.006, mat: 'plastic' });
      m.box(x, 0.72, 0.34, 0.4, 0.06, 0.02, c, { r: 0.006, mat: 'plastic' });
      for (let i = 0; i < (x < 1.5 ? 5 : 1); i++) m.box(x + (i % 2) * 0.008, 0.745 + i * 0.014, 0.09, 0.32, 0.012, 0.42, PAPER, { r: 0.003, mat: 'paper' });
    }
  });
  return m;
}

/** Nobody's yet. The visitor's words go on the wall. */
function emptyRoom() {
  const m = roomAt('empty');
  walls(m, '#e4e1da', ['#d3b892', '#cbae86', '#dbc19d']);
  windowPane(m, -1.25, 1.2, 1.25, 1.2);
  pendant(m, -0.72, 0.35, '#f0c24b', 7.5);
  m.quad([-0.38, 0.98, -D / 2 + 0.012], [2.45, 0, 0], [0, 1.55, 0], { tex: 'words' });
  // ready to start: a ladder, a pot of paint, a rolled plan
  m.at(-1.75, 0, 0.35, 0.35, () => {
    for (const a of [-0.2, 0.2]) m.box(a, 0, 0, 0.05, 1.7, 0.06, WOOD, { r: 0.01, mat: 'wood' });
    for (let i = 0; i < 5; i++) m.box(0, 0.25 + i * 0.3, 0, 0.38, 0.045, 0.05, WOOD, { r: 0.01, mat: 'wood' });
  }, -0.2);
  m.cyl(-1.2, 0, 0.95, 0.14, 0.24, '#f7f4ec', { seg: 18, mat: 'metal' });
  m.cyl(-1.2, 0.225, 0.95, 0.12, 0.02, '#f0c24b', { seg: 18 });
  m.box(1.45, 0, 0.2, 0.62, 0.5, 0.5, '#c79a63', { r: 0.012, mat: 'paper' });
  m.box(1.45, 0.5, 0.2, 0.12, 0.004, 0.5, '#e9dcc0', { r: 0.001, mat: 'paper' });
  m.box(1.3, 0.5, 0.18, 0.42, 0.34, 0.38, '#d2a874', { r: 0.012, mat: 'paper' });
  return m;
}

function attic() {
  const m = new Room('attic', 0, TOP);
  m.rich = true;
  const e = 0.004;
  const [hw, rise] = [FULL / 2, 3.75];
  // floor boards, back gable, the two slopes from inside
  for (let i = 0; i < 9; i++) m.quad([-hw, e, -D / 2 + ((i + 1) * D) / 9], [hw * 2, 0, 0], [0, 0, -D / 9], { color: ['#b07c52', '#a87349', '#ba875c'][(i * 5) % 3], mat: 'wood' });
  m.patch(24, 1, hw * 2, rise, { color: '#e8d5b5', mat: 'plaster' }, (u, v) => {
    const x = -hw + u * hw * 2;
    return [x, v * rise * (1 - Math.abs(x) / hw), -D / 2 + e, 0, 0, 1];
  });
  const L = Math.hypot(hw, rise);
  m.quad([-hw, 0, D / 2], [0, 0, -D], [hw, rise, 0], { color: '#dcc29b', mat: 'wood' });
  m.quad([0, rise, D / 2], [0, 0, -D], [hw, -rise, 0], { color: '#dcc29b', mat: 'wood' });
  // rafters
  for (let i = 0; i < 4; i++) {
    const z = -1.35 + i * 0.95;
    for (const s of [-1, 1]) m.at((s * hw) / 2, rise / 2, z, 0, () => m.box(0, -0.12, 0, L, 0.12, 0.1, '#9a6a43', { r: 0.01, mat: 'wood' }), 0, -s * Math.atan2(rise, hw));
  }
  // the round window
  m.at(0, 2.35, -D / 2 + 0.03, 0, () => {
    m.lathe(0, 0, 0, [[0.52, 0], [0.0001, 0]], '#dcecf5', { glow: 'day', seg: 32 });
    m.lathe(0, 0, 0, [[0.62, 0], [0.62, 0.08], [0.5, 0.08], [0.5, 0]], '#f7f4ec', { seg: 32, mat: 'cloth' });
    m.box(0, 0, 0, 1.0, 0.04, 0.04, '#f7f4ec', { mat: 'cloth' });
    m.box(0, 0, 0, 0.04, 0.04, 1.0, '#f7f4ec', { mat: 'cloth' });
  }, Math.PI / 2);
  // his desk
  table(m, 0.15, -0.6, 2.7, 0.9, 0.82, '#c98d57', '#8a5a37');
  monitor(m, -0.42, 0.82, -0.78, 0.12, 1.02, 0.64, 'code', 0.7);
  monitor(m, 0.72, 0.82, -0.78, -0.14, 1.02, 0.64, 'status', 0.7);
  m.box(0.12, 0.82, -0.32, 0.54, 0.025, 0.17, '#f1f1ee', { r: 0.008, mat: 'plastic' });
  m.cyl(-0.95, 0.82, -0.35, 0.06, 0.11, '#e2543a', { seg: 14, mat: 'ceramic' });
  // desk lamp
  m.at(1.36, 0.82, -0.62, 0, () => {
    m.cyl(0, 0, 0, 0.11, 0.03, INK, { seg: 16, mat: 'metal' });
    m.cyl(0, 0.03, 0, 0.014, 0.55, INK, { seg: 6, mat: 'metal' });
    m.lathe(0, 0.5, 0.0, [[0.19, 0], [0.08, 0.17], [0.001, 0.18]], '#e2543a', { seg: 22, mat: 'ceramic' });
    m.ball(0, 0.53, 0, 0.055, '#fff1cf', { glow: 'lamp', seg: 12 });
    m.lamp(0, 0.5, 0, 0.07, 2.6);
  });
  pendant(m, -0.95, 1.05, '#2f6b52', 6.5, 2.05);
  m.group('seat-me', 'always', [0.15, 0, 0.4], () => chair(m, 0.15, 0.4, 0.3, '#2f6b52', SEAT));
  m.group('me', 'always', [0.15, 0, 0.4], () => m.at(0.15, 0, 0.4, 0.3, () => figure(m, ME, {
    seat: SEAT, lean: 0.04, head: [-0.2, -0.04, 0.05], hands: [[0.095, 0.605, 0.2], [-0.095, 0.605, 0.22]], fingers: [[-0.12, -0.12, 1], [0.12, -0.12, 1]],
  })));
  // he stays: a bed, a kettle, coats by the stairs
  m.box(3.15, 0, -0.75, 1.15, 0.3, 1.9, '#8a5a37', { r: 0.02, mat: 'wood' });
  m.box(3.15, 0.3, -0.75, 1.1, 0.2, 1.84, '#f7f4ec', { r: 0.07, mat: 'cloth' });
  m.box(3.15, 0.36, -0.35, 1.16, 0.17, 1.15, '#c9573f', { r: 0.07, mat: 'knit' });
  m.box(3.15, 0.48, -1.4, 0.8, 0.16, 0.4, '#fbfbf8', { r: 0.07, mat: 'cloth' });
  m.box(2.2, 0, -1.4, 0.45, 0.5, 0.45, '#8a5a37', { r: 0.015, mat: 'wood' });
  books(m, 2.2, 0.5, -1.4, 0.3, 3);
  // bookcase
  m.box(-2.35, 0, -1.55, 1.7, 1.5, 0.08, '#8a5a37', { skip: 'k', mat: 'wood' });
  for (let i = 0; i < 4; i++) m.box(-2.35, i * 0.48, -1.4, 1.7, 0.05, 0.34, '#a06c43', { r: 0.008, mat: 'wood' });
  for (const s of [-1, 1]) m.box(-2.35 + s * 0.83, 0, -1.4, 0.05, 1.5, 0.34, '#a06c43', { r: 0.008, mat: 'wood' });
  for (let i = 0; i < 3; i++) {
    books(m, -2.7, 0.05 + i * 0.48, -1.38, 0.72, i * 5 + 1);
    books(m, -1.92, 0.05 + i * 0.48, -1.38, 0.5 - i * 0.1, i * 3 + 2);
  }
  plant(m, -2.8, 1.49, -1.38, 0.7);
  // boxes under the slope, a rug
  m.cyl(0.15, 0.006, 0.55, 1.15, 0.014, '#e7b84a', { seg: 48, mat: 'knit' });
  m.cyl(0.15, 0.018, 0.55, 0.85, 0.008, '#d0705a', { seg: 48, mat: 'knit' });
  m.box(-4.0, 0, -0.8, 0.7, 0.6, 0.6, '#c79a63', { r: 0.012, mat: 'paper' });
  m.box(-4.0, 0.6, -0.8, 0.5, 0.35, 0.45, '#b98a55', { r: 0.012, mat: 'paper' });
  tallPlant(m, -3.25, 0.4, 0.8);
  return m;
}

function shell() {
  const m = new Room('shell', 0, 0);
  const cut = '#dd5a40';
  const out = '#f1e8d8';
  for (let i = 0; i <= 3; i++) {
    m.box(0, i * (H + SLAB), -0.08, FULL, SLAB, D + WALL, out, { r: 0.01, skip: 'f' });
    m.box(0, i * (H + SLAB), D / 2 + 0.02, FULL, SLAB, 0.045, cut, { r: 0.008, skip: 'k' });
    const x = -FULL / 2 + WALL / 2 + i * (W + WALL);
    m.box(x, 0, -0.08, WALL, TOP, D + WALL, out, { r: 0.01, skip: 'fb' });
    for (let j = 0; j < 3; j++) m.box(x, SLAB + j * (H + SLAB), D / 2 + 0.02, WALL, H, 0.045, cut, { r: 0.001, skip: 'ktb' });
  }
  m.box(0, 0, -D / 2 - WALL / 2, FULL, TOP, WALL, out, { r: 0.01 });
  // roof
  const hw = FULL / 2;
  const rise = 3.75;
  const a = Math.atan2(rise, hw);
  const L = Math.hypot(hw, rise) + 0.62;
  for (const s of [-1, 1]) {
    m.at(s * (hw / 2 + 0.25), TOP + rise / 2 - 0.13, 0, 0, () => {
      m.box(0, 0.005, -0.08, L, 0.16, D + WALL + 0.12, '#46506b', { r: 0.02 });
      m.box(0, 0.005, D / 2 + 0.05, L, 0.17, 0.045, cut, { r: 0.008, skip: 'k' });
      for (let i = 0; i < 13; i++) m.box(-L / 2 + 0.3 + i * (L / 13.2), 0.165, -0.08, 0.5, 0.05, D + WALL + 0.12, i % 2 ? '#515c7a' : '#4a5470', { r: 0.02, skip: 'b' });
    }, 0, -s * a);
  }
  m.quad([-hw, TOP, -D / 2 - 0.02], [hw * 2, 0, 0], [0, 0.01, 0], { color: out });
  // chimney
  m.box(3.3, TOP + 2.0, -0.7, 0.75, 2.1, 0.7, '#c26a4f', { r: 0.02 });
  m.box(3.3, TOP + 4.1, -0.7, 0.9, 0.16, 0.85, '#f1e8d8', { r: 0.03 });
  m.cyl(3.12, TOP + 4.26, -0.7, 0.13, 0.3, '#d9785a', { seg: 14 });
  m.cyl(3.48, TOP + 4.26, -0.7, 0.13, 0.22, '#d9785a', { seg: 14 });
  return m;
}

/** What stands around the house. The first patch is the ground itself. */
function yard() {
  const m = new Room('yard', 0, 0);
  m.quad([-26, 0, 15], [52, 0, 0], [0, 0, -30], { color: '#ffffff', fine: 0.3 });
  const tree = (x: number, z: number, s: number, c: string, c2: string) => m.at(x, 0, z, 0, () => {
    m.cyl(0, 0, 0, 0.16 * s, 1.7 * s, '#7a5236', { top: 0.1 * s, seg: 12 });
    m.ball(0, 2.5 * s, 0, 1.05 * s, c, { seg: 26, squash: 1.12 });
    m.ball(0.62 * s, 1.95 * s, 0.3 * s, 0.62 * s, c2, { seg: 20 });
    m.ball(-0.6 * s, 2.1 * s, 0.25 * s, 0.68 * s, c, { seg: 20 });
  });
  tree(-9.2, -0.4, 1.35, '#55805a', '#6b9a62');
  tree(-11.4, -1.6, 0.95, '#47704f', '#55805a');
  tree(9.6, -0.9, 1.1, '#6b9a62', '#55805a');
  // letter box and a bench
  m.cyl(8.35, 0, 1.6, 0.05, 0.95, '#6b4530', { seg: 8 });
  m.box(8.35, 0.95, 1.6, 0.36, 0.32, 0.55, '#e2543a', { r: 0.07 });
  m.box(-9.0, 0.42, 1.6, 1.6, 0.07, 0.48, '#b98352', { r: 0.02 });
  m.box(-9.0, 0.62, 1.36, 1.6, 0.34, 0.06, '#b98352', { r: 0.02 });
  for (const s of [-0.65, 0.65]) m.box(-9.0 + s, 0, 1.6, 0.07, 0.42, 0.42, INK, { r: 0.01 });
  return m;
}

const BUILD: Record<RoomId, () => Room> = {
  cuepilates: studio, 'production-rescue': machineRoom, 'invoice-ai': postRoom, jema: herbal, 'dr-aigent': clinic, 'slack-agents': agents,
  diettalk: kitchen, truecert: office, empty: emptyRoom, attic, shell, yard,
};
export const buildRoom = (id: RoomId) => BUILD[id]();
export const buildHouse = () => ROOM_IDS.map(buildRoom);

/** Light map sizes, in texels. The browser reads the baked size from light.json. */
export const MAP: Record<RoomId, number> = {
  'dr-aigent': 1024, jema: 1152, 'slack-agents': 1024, diettalk: 1088, empty: 832, attic: 1088,
  cuepilates: 1024, 'production-rescue': 1024, truecert: 1088, 'invoice-ai': 1024, shell: 832, yard: 640,
};

/** Zeeshan on their feet, talking with one hand. */
export function standing(): Room {
  const m = new Room('figure', 0, 0);
  m.rich = true;
  figure(m, ME, { lean: 0.02, head: [0.1, 0.02, 0.03], hands: [[0.2, 0.98, 0.25], [-0.23, 0.79, 0.05]], fingers: [[-0.15, 0.35, 1], [0.05, -1, 0.12]], palms: [[-0.55, 0.8, 0], [1, 0, -0.35]], curl: [0.3, 0.42] });
  return m;
}
export type { Look };

/** Where Zeeshan stands in each room, and which way he faces. In the attic he sits. */
export const SPOT: Partial<Record<RoomId, [number, number, number]>> = {
  cuepilates: [1.8, 0.8, -0.6], 'dr-aigent': [1.93, 1.0, -0.5], truecert: [-0.62, 0.95, 0.6], 'production-rescue': [-0.42, 0.75, 0.35],
  jema: [1.75, 0.95, -0.5], 'slack-agents': [0.42, 1.02, 0.2], diettalk: [0.15, 1.0, -0.1], 'invoice-ai': [1.92, 1.05, -0.5],
  empty: [-0.62, 0.85, 0.3], attic: [0.15, 0.4, 0.3],
};
/** Towards the sun. */
export const SUN: [number, number, number] = [-0.46, 0.6, 0.655];
/** Light map values are stored as sqrt(v / RANGE). */
export const RANGE = 4;
