// Draws the house with three.js. The light is baked (scripts/bake-house.mjs), so this only mixes the
// baked lamp, daylight and screen light for each room, moves the camera and hops Zeeshan about.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, LinearFilter, Mesh, MeshBasicMaterial, NoColorSpace,
  BoxGeometry, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { pack, type Glow, type Patch, type Room } from './kit.ts';
import { buildRoom, centreOf, D, H, MAP, RANGE, ROOM_IDS, SLAB, SPOT, standing, SUN, TOP, W, WALL, type RoomId } from './world.ts';
import { paint } from './screens.ts';
import { SURFACE } from './surface.ts';

export interface Shot {
  /** What to look at: a room, or the whole house. */
  room: RoomId | 'all';
  /** Frame the room edge to edge, so stills of neighbours tile. */
  exact?: boolean;
  /** 0 is the night before, 1 is the day after. Applies to `room`. */
  done?: number;
  /** Zoom on the room, 1 fills the box. */
  zoom?: number;
  /** Turn of the camera around the subject, in radians. */
  turn?: number;
  tilt?: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The brightest glow. It is stored as a share of this. */
const GLOW_MAX = 6;

const VERT = /* glsl */ `
attribute vec3 tint; attribute vec4 glow;
varying vec2 vUv; varying vec3 vTint; varying vec4 vGlow; varying vec3 vN;
void main(){ vUv = uv; vTint = tint; vGlow = glow * vec4(vec3(${GLOW_MAX.toFixed(1)}), 1.); vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;

const RICH_VERT = /* glsl */ `
attribute vec3 tint; attribute vec4 glow; attribute vec3 surf;
varying vec2 vUv; varying vec3 vTint; varying vec4 vGlow; varying vec3 vN; varying vec3 vSurf; varying vec3 vPos;
void main(){ vUv = uv; vTint = tint; vGlow = glow * vec4(vec3(${GLOW_MAX.toFixed(1)}), 1.); vSurf = surf; vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

const TONE = /* glsl */ `
vec3 tone(vec3 c){ c = 1. - exp(-c * uExpo); c = c * c * (.32 * (3. - 2. * c)) + c * .68;
  c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform float uLamp, uDay, uScr, uExpo, uHas, uDim; uniform vec3 uNight, uFlat, uPane;
varying vec2 vUv; varying vec3 vTint; varying vec4 vGlow;
${TONE}
float lm(float k){ float v = texture2D(uMap, vec2(vUv.x, (vUv.y + 2. - k) / 3.)).r; return v * v * ${RANGE.toFixed(1)}; }
void main(){
  vec3 L = uHas > .5 ? vec3(lm(0.), lm(1.), lm(2.)) : uFlat;
  vec3 lampC = vec3(1.3, .93, .56), dayC = vec3(1.06, 1.0, .93), scrC = vec3(.72, .9, 1.18);
  vec3 light = lampC * L.r * uLamp + dayC * L.g * uDay + scrC * L.b * uScr + uNight * L.g;
  // what bounces takes some of the colour with it: dark corners go warm, not grey
  vec3 c = vTint * light * mix(vec3(1.), vTint / max(.08, dot(vTint, vec3(.333))), .16 * exp(-2. * (L.r * uLamp + L.g * uDay)));
  // lamps and lights shine; windows show the sky
  c = mix(c + vGlow.rgb, uPane, vGlow.a);
  gl_FragColor = vec4(tone(c * uDim), 1.);
}`;

/** The same light as FRAG, on surfaces that have a grain and a shine. */
const RICH_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform float uLamp, uDay, uScr, uExpo, uHas, uDim; uniform vec3 uNight, uFlat, uPane, uLampP, uSun;
varying vec2 vUv; varying vec3 vTint; varying vec4 vGlow; varying vec3 vN; varying vec3 vSurf; varying vec3 vPos;
${TONE}
${SURFACE}
float lm(float k){ float v = texture2D(uMap, vec2(vUv.x, (vUv.y + 2. - k) / 3.)).r; return v * v * ${RANGE.toFixed(1)}; }
void main(){
  vec3 L = uHas > .5 ? vec3(lm(0.), lm(1.), lm(2.)) : uFlat;
  vec3 light = vec3(1.3, .93, .56) * L.r * uLamp + vec3(1.06, 1.0, .93) * L.g * uDay + vec3(.72, .9, 1.18) * L.b * uScr + uNight * L.g;
  vec3 c = shade(vTint, L, light, normalize(vN), vPos, 1.);
  c = mix(c + vGlow.rgb, uPane, vGlow.a);
  gl_FragColor = vec4(tone(c * uDim), 1.);
}`;

/** Zeeshan walks from room to room, so the light comes from six directions, with his own shadows from me.webp. */
const RICH_FIG_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform float uLamp, uDay, uScr, uExpo, uDim, uAlpha, uHas; uniform vec3 uNight, uLampP, uSun; uniform vec3 uProbe[6];
varying vec2 vUv; varying vec3 vTint; varying vec3 vN; varying vec4 vGlow; varying vec3 vSurf; varying vec3 vPos;
${TONE}
${SURFACE}
void main(){
  vec3 n = normalize(vN); vec3 q = n * n;
  vec3 L = q.x * (n.x > 0. ? uProbe[0] : uProbe[1]) + q.y * (n.y > 0. ? uProbe[2] : uProbe[3]) + q.z * (n.z > 0. ? uProbe[4] : uProbe[5]);
  float ao = uHas > .5 ? texture2D(uMap, vUv).r : 1.; ao *= ao;
  // turned towards the lamp or the open front, or away from it
  float key = dot(n, normalize(uLampP - vPos)), sun = dot(n, normalize(uSun));
  L.r *= ao * (.78 + .42 * key); L.g *= ao * (.86 + .3 * sun); L.b *= ao;
  vec3 light = vec3(1.3,.93,.56) * L.r * uLamp + vec3(1.06,1.,.93) * L.g * uDay + vec3(.72,.9,1.18) * L.b * uScr + uNight * L.g;
  gl_FragColor = vec4(tone(shade(vTint, L, light, n, vPos, ao) * uDim), uAlpha);
}`;

const GROUND_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uMap; uniform float uLamp, uDay; uniform vec3 uSky;
varying vec2 vUv; varying vec3 vTint;
float lm(float k){ float v = texture2D(uMap, vec2(vUv.x, (vUv.y + 2. - k) / 3.)).r; return v * v * ${RANGE.toFixed(1)}; }
uniform vec2 uR0, uR1;
void main(){
  vec2 q = (vUv - uR0) / (uR1 - uR0);
  float open = 2.36;
  float s = clamp(lm(1.) / open, 0., 1.);
  float edge = smoothstep(0., .2, q.x) * smoothstep(1., .8, q.x) * smoothstep(0., .12, q.y);
  float shade = mix(1., mix(.42, 1., s), edge);
  vec3 c = uSky * shade + vec3(1., .66, .3) * lm(0.) * uLamp * .16 * edge;
  gl_FragColor = vec4(c, 1.);
}`;

const GLOW: Record<Glow, [number, number, number]> = {
  lamp: [6, 4.2, 2.1], day: [1.5, 1.9, 2.2], screen: [1, 1, 1], good: [0.25, 1.9, 0.6], bad: [3, 0.35, 0.12],
};

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

interface Live {
  id: RoomId;
  mats: ShaderMaterial[];
  shapes: BufferGeometry[];
  screens: MeshBasicMaterial[];
  windows: ShaderMaterial[];
  parts: Record<string, Group>;
  pivots: Room['pivots'];
  when: Room['when'];
  /** Where the lights are, and where they are going. */
  now: number;
  goal: number;
  /** How far the change from before to after has come. */
  swap: number;
}

export interface Options {
  /** Background as sRGB hex, night and day. */
  night: string;
  day: string;
  reduced?: boolean;
  /** Load only these rooms (the closing section needs one). */
  only?: RoomId[];
  onReady?: () => void;
  /** Screen positions of the rooms, for labels, after each drawn frame. */
  onFrame?: (at: (id: RoomId) => { x: number; y: number; w: number; h: number }) => void;
}

export class House {
  private r: WebGLRenderer;
  private scene = new Scene();
  private cam = new PerspectiveCamera(21, 1, 1, 200);
  private live = new Map<RoomId, Live>();
  private z = new Group();
  private zMat!: ShaderMaterial;
  private zBody!: BufferGeometry;
  private zAt: RoomId = 'attic';
  private zFrom: RoomId = 'attic';
  private zT = 1;
  private blob!: Mesh;
  private probes: Record<string, number[][]> = {};
  private sizes: Record<string, number> = { ...MAP };
  private raf = 0;
  private last = 0;
  private w = 1;
  private h = 1;
  private shot: Shot = { room: 'all' };
  private box: Box = { x: 0, y: 0, w: 1, h: 1 };
  private look = { x: 0, y: 6, half: 9, turn: 0, tilt: 0.06, cx: 0.5, cy: 0.5, dim: 0 };
  private first = true;
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  private hover: RoomId | null = null;
  private bg = new Color();
  private words: CanvasTexture;
  private wordsText = '';
  private ground?: ShaderMaterial;
  private frame3?: MeshBasicMaterial;
  private sky = { now: 0, goal: 0 };
  private time = 0;
  private wake = 1;
  private dead = false;
  private slow = 0;

  constructor(private canvas: HTMLCanvasElement, private o: Options) {
    this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    this.r.outputColorSpace = SRGBColorSpace;
    this.words = paint('words', '');
    this.load();
  }

  private async load() {
    const loader = new TextureLoader();
    try {
      const light = await (await fetch('/house/light.json')).json();
      this.probes = light.probes;
      Object.assign(this.sizes, light.sizes);
    } catch {
      // the house still draws, only flatly lit
    }
    if (this.dead) return;
    const waits: Promise<unknown>[] = [];
    for (const id of this.o.only ?? ROOM_IDS) {
      // one room at a time, so the page stays responsive meanwhile
      await new Promise((r) => setTimeout(r));
      if (this.dead) return;
      const m = buildRoom(id);
      pack(m.patches, this.sizes[id]);
      const blank = new Texture();
      const map: { t: Texture } = { t: blank };
      const L: Live = { id, mats: [], shapes: [], screens: [], windows: [], parts: {}, pivots: m.pivots, when: m.when, now: 0, goal: 0, swap: 0 };
      const byGroup = new Map<string, Patch[]>();
      let list = m.patches;
      if (id === 'yard') {
        this.addGround(list[0], map);
        list = list.slice(1);
      }
      for (const p of list) (byGroup.get(p.group) ?? byGroup.set(p.group, []).get(p.group)!).push(p);
      for (const [name, ps] of byGroup) {
        const g = new Group();
        const pv = m.pivots[name] ?? [0, 0, 0];
        g.position.set(...pv);
        const mat = this.material(m);
        L.mats.push(mat);
        const plain = ps.filter((p) => !p.tex);
        if (plain.length) {
          const shape = this.geometry(plain, this.sizes[id], pv);
          L.shapes.push(shape);
          g.add(new Mesh(shape, mat));
        }
        for (const p of ps.filter((q) => q.tex)) {
          const t = p.tex === 'words' ? this.words : paint(p.tex!, '');
          const lit = p.tex !== 'words' && !['award', 'chart', 'rules'].includes(p.tex!);
          const mm = new MeshBasicMaterial({ map: t, transparent: p.tex === 'words', side: DoubleSide });
          mm.userData = { lit, words: p.tex === 'words', before: m.when[name] === 'before' };
          L.screens.push(mm);
          g.add(new Mesh(this.geometry([p], 1, pv), mm));
        }
        L.parts[name] = g;
        this.scene.add(g);
      }
      this.live.set(id, L);
      waits.push(
        loader.loadAsync(`/house/${id}.webp`).then((t) => {
          t.colorSpace = NoColorSpace;
          t.minFilter = LinearFilter;
          t.magFilter = LinearFilter;
          t.generateMipmaps = false;
          for (const mat of L.mats) {
            mat.uniforms.uMap.value = t;
            mat.uniforms.uHas.value = 1;
          }
          if (id === 'yard' && this.ground) this.ground.uniforms.uMap.value = t;
        }),
      );
    }
    if (this.o.only) this.addFrame(this.o.only[0]);
    this.addZeeshan();
    await Promise.allSettled(waits);
    if (this.dead) return;
    await this.r.compileAsync(this.scene, this.cam);
    if (this.dead) return;
    this.ready = true;
    this.poke();
    this.o.onReady?.();
  }
  private ready = false;

  private material(m: Room) {
    return new ShaderMaterial({
      vertexShader: m.rich ? RICH_VERT : VERT, fragmentShader: m.rich ? RICH_FRAG : FRAG,
      uniforms: {
        uMap: { value: null }, uHas: { value: 0 }, uLamp: { value: 1 }, uDay: { value: 0 }, uScr: { value: 0 }, uExpo: { value: 1 }, uDim: { value: 1 },
        uNight: { value: new Color(0, 0, 0) }, uFlat: { value: new Vector3(0.3, 0.3, 0) }, uPane: { value: new Vector3() },
        uLampP: { value: new Vector3(...(m.lamps[0]?.p ?? [0, 3, 1])) }, uSun: { value: new Vector3(...SUN) },
      },
    });
  }

  private geometry(ps: Patch[], size: number, pv: number[]) {
    let [nv, ni] = [0, 0];
    for (const p of ps) {
      nv += (p.nu + 1) * (p.nv + 1);
      ni += p.nu * p.nv * 6;
    }
    // small number types where the eye can't tell: this is most of what a phone has to hold
    const [pos, nor, uv, tint, glow] = [new Float32Array(nv * 3), new Int16Array(nv * 4), new Uint16Array(nv * 2), new Uint16Array(nv * 4), new Uint8Array(nv * 4)];
    const idx = new Uint32Array(ni);
    // the same shapes with every second row and column left out, for when they are small on screen
    const far: number[] = [];
    const put16 = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 65535);
    const surf = new Float32Array(nv * 3);
    let [v, i] = [0, 0];
    for (const p of ps) {
      const s = p.nu + 1;
      const [X, Y, w, h] = p.rect ?? [0, 0, 1, 1];
      const len = (a: number, b: number) => Math.hypot(p.P[a] - p.P[b], p.P[a + 1] - p.P[b + 1], p.P[a + 2] - p.P[b + 2]);
      const us = [0];
      const vs = [0];
      const [mv, mu] = [p.nv >> 1, p.nu >> 1];
      for (let a = 1; a <= p.nu; a++) us.push(us[a - 1] + len((mv * s + a) * 3, (mv * s + a - 1) * 3));
      for (let b = 1; b <= p.nv; b++) vs.push(vs[b - 1] + len((b * s + mu) * 3, ((b - 1) * s + mu) * 3));
      const start = v;
      // the grain runs along the longer side, and no two pieces are cut from the same place
      const [gu, gv, turn] = [us[p.nu], vs[p.nv], p.mat === 2 && us[p.nu] < vs[p.nv]];
      const cut = ((Math.round((p.P[0] + p.P[1] * 7 + p.P[2] * 13) * 97) % 53) + 53) * 0.37;
      for (let b = 0; b <= p.nv; b++)
        for (let a = 0; a <= p.nu; a++, v++) {
          const k = (b * s + a) * 3;
          for (let c = 0; c < 3; c++) {
            pos[v * 3 + c] = p.P[k + c] - pv[c];
            nor[v * 4 + c] = Math.round(p.N[k + c] * 32767);
            tint[v * 4 + c] = put16(p.color[c] * (p.tones ? p.tones[k + c] : 1));
            glow[v * 4 + c] = p.glow ? Math.round((GLOW[p.glow][c] / GLOW_MAX) * 255) : 0;
          }
          glow[v * 4 + 3] = p.glow === 'day' ? 255 : 0;
          const [fu, fv] = [us[a] / (us[p.nu] || 1), vs[b] / (vs[p.nv] || 1)];
          surf.set([(turn ? fv * gv : fu * gu) + cut, (turn ? fu * gu : fv * gv) + (p.mat === 2 ? cut * 1.7 : 0), p.mat], v * 3);
          if (p.tex) uv.set([put16(fu), put16(fv)], v * 2);
          else uv.set([put16((X + 0.5 + fu * (w - 1)) / size), put16(1 - (Y + 0.5 + fv * (h - 1)) / size)], v * 2);
        }
      for (let b = 0; b < p.nv; b++)
        for (let a = 0; a < p.nu; a++) {
          const q = start + b * s + a;
          idx.set([q, q + 1, q + s + 1, q, q + s + 1, q + s], i);
          i += 6;
        }
      const [ju, jv] = [p.nu > 7 ? 2 : 1, p.nv > 7 ? 2 : 1];
      for (let b = 0; b < p.nv; b += jv)
        for (let a = 0; a < p.nu; a += ju) {
          const [b1, a1] = [Math.min(p.nv, b + jv), Math.min(p.nu, a + ju)];
          const [q0, q1, q2, q3] = [start + b * s + a, start + b * s + a1, start + b1 * s + a1, start + b1 * s + a];
          far.push(q0, q1, q2, q0, q2, q3);
        }
    }
    const both = new Uint32Array(ni + far.length);
    both.set(idx);
    both.set(far, ni);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 4, true));
    g.setAttribute('uv', new BufferAttribute(uv, 2, true));
    g.setAttribute('tint', new BufferAttribute(tint, 4, true));
    g.setAttribute('glow', new BufferAttribute(glow, 4, true));
    g.setAttribute('surf', new BufferAttribute(surf, 3));
    g.setIndex(new BufferAttribute(both, 1));
    g.setDrawRange(0, ni);
    g.userData = { near: ni, far: far.length };
    return g;
  }

  private addGround(p: Patch, _map: unknown) {
    const [X, Y, w, h] = p.rect!;
    const S = this.sizes.yard;
    this.ground = new ShaderMaterial({
      vertexShader: VERT, fragmentShader: GROUND_FRAG,
      uniforms: {
        uMap: { value: null }, uLamp: { value: 1 }, uDay: { value: 0 }, uSky: { value: new Vector3() },
        uR0: { value: new Vector2(X / S, 1 - Y / S) }, uR1: { value: new Vector2((X + w) / S, 1 - (Y + h) / S) },
      },
    });
    this.scene.add(new Mesh(this.geometry([p], S, [0, 0, 0]), this.ground));
  }

  /** One room by itself still gets the cut walls of the house around it. */
  private addFrame(id: RoomId) {
    const [x, y] = centreOf(id);
    this.frame3 = new MeshBasicMaterial();
    const bar = (w: number, h: number, cx: number, cy: number) => {
      const m = new Mesh(new BoxGeometry(w, h, D), this.frame3);
      m.position.set(x + cx, y + cy, 0.01);
      this.scene.add(m);
    };
    for (const s of [-1, 1]) {
      bar(WALL, H + SLAB * 2, s * (W / 2 + WALL / 2), 0);
      bar(W + WALL * 2, SLAB, 0, s * (H / 2 + SLAB / 2));
    }
  }

  private addZeeshan() {
    const g0 = standing();
    this.zMat = new ShaderMaterial({
      vertexShader: RICH_VERT, fragmentShader: RICH_FIG_FRAG,
      uniforms: {
        uMap: { value: null }, uHas: { value: 0 }, uLampP: { value: new Vector3(0, 3, 1) }, uSun: { value: new Vector3(...SUN) },
        uLamp: { value: 1 }, uDay: { value: 0 }, uScr: { value: 0 }, uExpo: { value: 1 }, uDim: { value: 1 }, uAlpha: { value: 1 }, uNight: { value: new Color(0, 0, 0) },
        uProbe: { value: Array.from({ length: 6 }, () => new Vector3(0.4, 0.4, 0.05)) },
      },
    });
    const size = this.sizes.me ?? 512;
    pack(g0.patches, size);
    const body = new Mesh(this.geometry(g0.patches, size, [0, 0, 0]), this.zMat);
    this.z.add(body);
    this.zBody = body.geometry;
    if (this.sizes.me)
      new TextureLoader().loadAsync('/house/me.webp').then((t) => {
        t.colorSpace = NoColorSpace;
        t.minFilter = LinearFilter;
        t.generateMipmaps = false;
        this.zMat.uniforms.uMap.value = t;
        this.zMat.uniforms.uHas.value = 1;
        this.poke();
      }, () => {});
    this.scene.add(this.z);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const q = g.createRadialGradient(32, 32, 6, 32, 32, 32);
    q.addColorStop(0, 'rgba(20,14,24,.62)');
    q.addColorStop(0.55, 'rgba(20,14,24,.3)');
    q.addColorStop(1, 'rgba(20,14,24,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 64);
    this.blob = new Mesh(new PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
    this.scene.add(this.blob);
  }

  /** Drawn pixels per page pixel: fewer on a device that cannot keep up. */
  private ratio(w: number) {
    const [fine, coarse] = w < 720 ? [2, 1.4] : [1.75, 1];
    return Math.min(devicePixelRatio || 1, this.slow > 1 ? coarse : fine);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.w = w;
    this.h = h;
    this.r.setPixelRatio(this.ratio(w));
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.poke();
  }

  /** Go to a shot. `box` is the part of the canvas, in CSS pixels, the subject should fill. */
  aim(shot: Shot, box: Box) {
    this.shot = shot;
    this.box = box;
    if (shot.room !== 'all') {
      const L = this.live.get(shot.room);
      if (L) L.goal = shot.done ?? 1;
    }
    const to: RoomId = shot.room === 'all' ? 'attic' : (shot.done ?? 1) > 0.3 && SPOT[shot.room] ? shot.room : 'attic';
    if (to !== this.zAt) {
      this.zFrom = this.zAt;
      this.zAt = to;
      this.zT = 0;
    }
    this.poke();
  }

  /** The sky, and with it the house as a whole: 0 night, 1 day. */
  setSky(v: number) {
    this.sky.goal = v;
    this.poke();
  }
  point(x: number, y: number) {
    this.mouse.tx = x;
    this.mouse.ty = y;
    this.poke();
  }
  highlight(id: RoomId | null) {
    this.hover = id;
    this.poke();
  }
  say(text: string) {
    if (text === this.wordsText) return;
    this.wordsText = text;
    paint('words', text, this.words);
    this.poke();
  }
  jump() {
    this.first = true;
    this.poke();
  }

  private poke() {
    this.wake = 1.6;
    if (!this.raf && this.ready && !this.dead) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }
  private visible = true;
  show(v: boolean) {
    this.visible = v;
    if (v) this.poke();
    else {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (this.dead || !this.visible) return;
    const raw = (now - this.last) / 1000;
    const dt = Math.min(0.05, raw);
    this.last = now;
    this.time += dt;
    if (raw > 0.034 && raw < 0.5) this.slow += 0.02;
    else this.slow = Math.max(0, this.slow - 0.01);
    if (this.slow > 1 && this.r.getPixelRatio() > this.ratio(this.w)) this.resize();
    this.step(dt);
    this.r.render(this.scene, this.cam);
    this.o.onFrame?.(this.screenOf);
    this.wake -= dt;
    // screens and people have small loops, so keep drawing while on show unless motion is reduced
    if (!this.o.reduced || this.wake > 0) this.raf = requestAnimationFrame(this.frame);
  };

  /** Draw one settled frame (used for reduced motion and by the still renderer). */
  settle() {
    this.first = true;
    for (let i = 0; i < 3; i++) this.step(0.05);
    for (const L of this.live.values()) L.now = L.swap = L.goal;
    this.sky.now = this.sky.goal;
    this.zT = 1;
    this.first = true;
    this.step(0.0001);
    this.r.render(this.scene, this.cam);
    this.o.onFrame?.(this.screenOf);
  }

  private step(dt: number) {
    const k = this.o.reduced || this.first ? 1 : 1 - Math.exp(-dt * 3.4);
    const ks = this.o.reduced || this.first ? 1 : 1 - Math.exp(-dt * 2.6);
    this.sky.now += (this.sky.goal - this.sky.now) * ks;
    const all = this.shot.room === 'all';

    /* camera */
    const phone = this.w < 720;
    let [tx, ty, bw, bh] = [0, TOP / 2 + 1.75, 15.6, TOP + 5.4];
    if (!all) {
      const c = centreOf(this.shot.room as RoomId);
      [tx, ty] = c;
      [bw, bh] = this.shot.room === 'attic' ? [6.4, 3.4] : [W + 0.5, H + 0.45];
      if (this.shot.exact) [bw, bh] = [W + 0.02, H + 0.01];
    }
    const zoom = this.shot.zoom ?? 1;
    // half height of the view at the subject so that it fits the box
    const half = Math.max((bh / 2) * (this.h / this.box.h), (bw / 2) * (this.w / this.box.w) * (this.h / this.w)) / zoom;
    const L = this.look;
    const cx = (this.box.x + this.box.w / 2) / this.w;
    const cy = (this.box.y + this.box.h / 2) / this.h;
    const turn = this.shot.turn ?? 0;
    const tilt = this.shot.tilt ?? 0.05;
    for (const [key, v] of [['x', tx], ['y', ty], ['turn', turn], ['tilt', tilt], ['cx', cx], ['cy', cy]] as const) L[key] += (v - L[key]) * k;
    L.half = Math.exp(Math.log(L.half) + (Math.log(half) - Math.log(L.half)) * k);
    this.mouse.x += (this.mouse.tx - this.mouse.x) * (1 - Math.exp(-dt * 5));
    this.mouse.y += (this.mouse.ty - this.mouse.y) * (1 - Math.exp(-dt * 5));
    const sway = this.o.reduced ? 0 : phone ? 0 : 1;
    const a = L.turn + this.mouse.x * 0.1 * sway;
    const b = L.tilt - this.mouse.y * 0.045 * sway;
    const dist = L.half / Math.tan((this.cam.fov * Math.PI) / 360);
    const zc = all ? D / 2 : D / 2;
    const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
    this.cam.position.set(L.x + sa * cb * dist, L.y + sb * dist, zc + ca * cb * dist);
    this.cam.lookAt(L.x, L.y, zc);
    this.cam.near = Math.max(0.5, dist - 14);
    this.cam.far = dist + 60;
    // slide the picture so the subject sits in its box
    this.cam.setViewOffset(this.w, this.h, (0.5 - L.cx) * this.w, (0.5 - L.cy) * this.h, this.w, this.h);
    this.first = false;

    // full detail only for the room the camera is at, and only when it is large enough to see
    const big = (this.h * this.r.getPixelRatio()) / (2 * L.half) > 110;
    const detail = (g: BufferGeometry, full: boolean) => (full ? g.setDrawRange(0, g.userData.near) : g.setDrawRange(g.userData.near, g.userData.far));

    /* rooms */
    const sky = this.sky.now;
    const target = this.shot.room;
    for (const id of ROOM_IDS) {
      const R = this.live.get(id);
      if (!R) continue;
      const outside = id === 'shell' || id === 'yard';
      if (!outside) {
        const [x, y] = centreOf(id);
        const full = big && Math.hypot(x - L.x, y - L.y) < 3;
        for (const g of R.shapes) detail(g, full);
      }
      // unlit rooms go dark while another room is the subject
      const goal = outside ? sky : all ? 1 : id === target ? this.shot.done ?? 1 : R.goal;
      R.goal = goal;
      R.now += (goal - R.now) * ks;
      R.swap += (goal - R.swap) * (this.o.reduced ? 1 : 1 - Math.exp(-dt * 3));
      const day = outside ? sky : R.now;
      // the lamps barely reach the outside of the house
      let lamp = outside ? (1 - sky) * (id === 'shell' ? 0.22 : 1) : 1;
      let dayI = outside ? sky : R.now * (all ? 0.25 + 0.75 * sky : 1);
      let dim = 1;
      if (all && !outside) {
        const on = this.hover === null || this.hover === id;
        dim = 1;
        lamp = id === 'empty' ? (this.hover === 'empty' ? 1.1 : 0.03) : on ? (this.hover === id ? 1.45 : 1) : 0.5;
        dayI = 0.95 * sky;
      } else if (!outside) {
        if (id === target) {
          lamp = 0.66 - 0.04 * day;
          dayI = day;
          if (id === 'empty') [lamp, dayI] = [0.09 + 1.03 * day, 0.05 + 0.75 * day];
        } else [lamp, dayI] = [0.35, 0.12];
      }
      const night = 0.075 * (1 - (outside ? sky : Math.min(1, day + (all ? sky : 0))));
      for (const m of R.mats) {
        const u = m.uniforms;
        u.uLamp.value = damp(u.uLamp.value, lamp, ks);
        u.uDay.value = damp(u.uDay.value, dayI, ks);
        u.uScr.value = damp(u.uScr.value, all ? 0.9 : id === target ? 0.35 + 0.65 * day : 0.3, ks);
        u.uExpo.value = 1.12;
        u.uDim.value = dim;
        const pane = id === target ? day : sky;
        u.uPane.value.set(0.03 + 0.72 * pane, 0.05 + 0.95 * pane, 0.13 + 1.15 * pane);
        u.uNight.value.setRGB(night * 0.62, night * 0.78, night * 1.5).multiplyScalar(id === 'shell' ? 2.6 : 1);
      }
      const lit = clamp(R.now * 1.4 - 0.2);
      for (const s of R.screens) {
        if (s.userData.words) s.opacity = clamp(R.now * 1.4 - 0.2);
        else if (s.userData.before) s.color.setScalar(0.8); // what was on the screen before the work
        else if (s.userData.lit) s.color.setScalar(id === 'attic' ? 0.95 : 0.13 + 0.82 * lit);
        else s.color.setScalar(0.25 + 0.6 * day * (all ? 0.7 : 1));
      }
      /* before and after */
      const q = ease(clamp(R.swap));
      for (const [name, g] of Object.entries(R.parts)) {
        if (name === 'me') {
          g.visible = this.zAt === 'attic';
          continue;
        }
        const when = R.when[name] ?? 'always';
        if (when === 'always') continue;
        const before = when === 'before';
        if (name.startsWith('who')) {
          // people are simply there or not
          g.visible = before === q < 0.5;
          if (name === 'who-class' && !this.o.reduced) g.position.y = R.pivots[name][1] + Math.max(0, Math.sin(this.time * 1.7)) * 0.012;
          continue;
        }
        const v = before ? 1 - clamp(q * 1.7) : clamp(q * 1.7 - 0.7);
        g.visible = v > 0.01;
        const pop = v >= 1 ? 1 : v * (1 + 0.25 * Math.sin(v * Math.PI));
        if (name === 'badlights') g.visible = v > 0.5 && (this.o.reduced || Math.sin(this.time * 7) > -0.3);
        else if (name === 'goodlights') g.visible = v > 0.5;
        else if (name === 'stacks') g.scale.set(1, Math.max(0.01, pop), 1);
        else g.scale.setScalar(Math.max(0.01, pop));
      }
      // the doctor turns from the keyboard to the patient
      for (const n of ['doctor', 'chair']) if (R.parts[n]) R.parts[n].rotation.y = -3.3 + 3.3 * q;
    }

    /* Zeeshan */
    this.zT = this.o.reduced ? 1 : Math.min(1, this.zT + dt / 1.15);
    const from = this.spot(this.zFrom);
    const to = this.spot(this.zAt);
    let p = to;
    let hop = 0;
    if (this.zT < 1) {
      // out through the side of the room, in again from the next one's
      const t = this.zT;
      const near = target === this.zAt || this.zAt === 'attic';
      const start = near ? { ...to, x: to.x + 1.9, y: centreOf(this.zAt)[1] - H / 2 } : from;
      const e = ease(t);
      if (this.zAt === 'attic') p = to;
      else {
        p = { x: start.x + (to.x - start.x) * e, y: to.y, z: to.z, ry: to.ry - (1 - e) * 1.4 };
        hop = Math.abs(Math.sin(t * Math.PI * 4)) * 0.2 * (1 - t * 0.4);
      }
    }
    const idle = this.o.reduced ? 0 : Math.sin(this.time * 1.3) * 0.05;
    this.z.position.set(p.x, p.y + hop, p.z);
    this.z.rotation.set(0, p.ry + idle + this.mouse.x * 0.25, 0);
    this.z.scale.set(1, 1 + hop * 0.12, 1);
    this.blob.position.set(p.x, p.y + (this.zAt === 'attic' ? -0.49 : 0.012), p.z);
    this.z.visible = this.zAt !== 'attic' && this.live.has(this.zAt);
    this.blob.visible = this.zAt !== 'attic' && this.z.visible;
    this.blob.scale.setScalar(1 - hop * 0.8);
    detail(this.zBody, big);
    const home = this.live.get(this.zAt);
    const pr = this.probes[this.zAt];
    if (home) {
      const u = this.zMat.uniforms;
      const v = home.mats[0].uniforms;
      for (const n of ['uLamp', 'uDay', 'uScr', 'uExpo', 'uDim']) u[n].value = v[n].value;
      u.uNight.value.copy(v.uNight.value);
      u.uLampP.value.copy(v.uLampP.value);
      if (pr) pr.forEach((c, i) => u.uProbe.value[i].set(c[0], c[1], c[2]));
    }

    /* sky and ground */
    if (this.frame3) this.frame3.color.set('#8d3030').lerp(TMP.set('#f5835f'), 0.55 * (this.live.get(this.o.only![0])?.now ?? 0));
    this.bg.set(this.o.night).lerp(TMP.set(this.o.day), sky);
    this.r.setClearColor(this.bg, 1);
    if (this.ground) {
      const c = TMP.copy(this.bg).convertLinearToSRGB();
      this.ground.uniforms.uSky.value.set(c.r, c.g, c.b);
      this.ground.uniforms.uLamp.value = 1 - sky;
    }
  }

  private spot(id: RoomId) {
    const [cx, cy] = id === 'attic' ? [0, TOP + H / 2] : centreOf(id);
    const s = SPOT[id] ?? [0, 0, 0];
    return { x: cx + s[0], y: cy - H / 2 + (id === 'attic' ? 0.5 : 0), z: s[1], ry: s[2] };
  }

  /** Where a room's opening is on the canvas, in CSS pixels. */
  private screenOf = (id: RoomId) => {
    const [x, y] = centreOf(id);
    const w = id === 'attic' ? 3 : W / 2;
    const h = id === 'attic' ? 1.4 : H / 2;
    const a = V.set(x - w, y + h, D / 2).project(this.cam);
    const [ax, ay] = [a.x, a.y];
    const b = V.set(x + w, y - h, D / 2).project(this.cam);
    return { x: ((ax + 1) / 2) * this.w, y: ((1 - ay) / 2) * this.h, w: ((b.x - ax) / 2) * this.w, h: ((ay - b.y) / 2) * this.h };
  };

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.scene.traverse((o) => {
      if (o instanceof Mesh) {
        o.geometry.dispose();
        const m = o.material as ShaderMaterial;
        m.uniforms?.uMap?.value?.dispose?.();
        (m as unknown as MeshBasicMaterial).map?.dispose?.();
        m.dispose();
      }
    });
    this.r.dispose();
  }
}

const TMP = new Color();
const V = new Vector3();
const damp = (a: number, b: number, k: number) => a + (b - a) * k;
