// A bare page with only the house on it, for scripts/render-house.mjs and for checking a room by eye.
import '@fontsource/young-serif';
import '@fontsource-variable/schibsted-grotesk';
import type { Camera, Group, Scene, WebGLRenderer } from 'three';
import { House, type Shot } from '../../src/house/House';
import { DAY, NIGHT } from '../../src/house/sky';

const c = document.getElementById('c') as HTMLCanvasElement;
await Promise.all([document.fonts.load("40px 'Young Serif'"), document.fonts.load("600 20px 'Schibsted Grotesk Variable'")]);
const q = new URLSearchParams(location.search);
const house = new House(c, { night: q.get('night') ?? NIGHT, day: q.get('day') ?? DAY, reduced: true, onReady: () => (window.ready = true) });
house.resize();
declare global {
  interface Window {
    ready: boolean;
    title: (t: { title: string; size: number; text?: string; sky: 'night' | 'day'; wall?: boolean } | null) => void;
    solo: (s: Shot, sky: number, room: string, names: string[]) => string;
    shoot: (s: Shot, sky: number, box?: number[], words?: string) => void;
  }
}
/** Words over the picture, for the share images. */
window.title = (t) => {
  document.getElementById('copy')!.hidden = !t;
  document.body.dataset.sky = t?.sky ?? '';
  document.body.toggleAttribute('data-wall', !!t?.wall);
  if (!t) return;
  document.querySelector('h1')!.textContent = t.title;
  document.querySelector('h1')!.style.fontSize = `${t.size}px`;
  document.querySelector('p')!.textContent = t.text ?? '';
};
window.shoot = (s, sky, box, words) => {
  if (words !== undefined) house.say(words);
  const [w, h] = [innerWidth, innerHeight];
  const b = box ?? [0, 0, 1, 1];
  house.setSky(sky);
  house.aim(s, { x: b[0] * w, y: b[1] * h, w: b[2] * w, h: b[3] * h });
  house.settle();
};

/** Only these parts of a room, cut out, as a PNG data address. `zeeshan` is the figure that walks about. */
window.solo = (s, sky, room, names) => {
  window.shoot(s, sky);
  window.shoot(s, sky);
  const h = house as unknown as { live: Map<string, { parts: Record<string, Group> }>; z: Group; scene: Scene; cam: Camera; r: WebGLRenderer };
  const parts = h.live.get(room)!.parts;
  const lost = names.filter((n) => n !== 'zeeshan' && !parts[n]);
  if (lost.length) throw new Error(`no such part in ${room}: ${lost}`);
  const keep = names.map((n) => (n === 'zeeshan' ? h.z : parts[n]));
  const was = h.scene.children.map((k) => k.visible);
  for (const k of h.scene.children) k.visible = keep.includes(k as Group);
  const [w, t] = [c.width, c.height];
  const flat = new OffscreenCanvas(w, t).getContext('2d', { willReadFrequently: true })!;
  const on = (back: string) => {
    h.r.setClearColor(back, 1);
    h.r.render(h.scene, h.cam);
    flat.drawImage(c, 0, 0);
    return flat.getImageData(0, 0, w, t).data;
  };
  // the same picture on black and on white: what differs is see-through
  const [b, q] = [on('#000000'), on('#ffffff')];
  h.scene.children.forEach((k, i) => (k.visible = was[i]));
  let [x0, y0, x1, y1] = [w, t, 0, 0];
  for (let i = 0; i < b.length; i += 4) {
    const a = 255 - Math.max(0, Math.min(q[i] - b[i], q[i + 1] - b[i + 1], q[i + 2] - b[i + 2]));
    for (let k = 0; k < 3; k++) b[i + k] = a ? Math.min(255, Math.round((b[i + k] * 255) / a)) : 0;
    b[i + 3] = a;
    if (a > 2) {
      const [x, y] = [(i / 4) % w, Math.floor(i / 4 / w)];
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  }
  const cut = document.createElement('canvas');
  [cut.width, cut.height] = [x1 - x0 + 1, y1 - y0 + 1];
  cut.getContext('2d')!.putImageData(new ImageData(b, w, t), -x0, -y0);
  return cut.toDataURL('image/png');
};
