// A bare page with only the house on it, for scripts/render-house.mjs and for checking a room by eye.
import '@fontsource/young-serif';
import '@fontsource-variable/schibsted-grotesk';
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
