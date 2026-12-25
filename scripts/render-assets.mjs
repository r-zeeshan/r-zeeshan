// Pictures of the house to build graphics from (LinkedIn posts, covers), drawn with the site's own engine:
//   rooms/<room>-before.png, <room>-after.png    a room edge to edge, 2400 px wide
//   rooms/house-night.png, house-day.png         the whole house
//   cutouts/<name>.png                           people and things on a transparent background
//   index.html                                   everything on one page
// Usage: node scripts/render-assets.mjs <folder> [rooms] [cutouts]
// Run it after scripts/bake-house.mjs. Needs Google Chrome installed and Node 23.6+.
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error('Say where the pictures go: node scripts/render-assets.mjs <folder>');
const out = (...p) => join(resolve(folder), ...p);
const want = (k) => !asked.length || asked.includes(k);

const ROOMS = ['dr-aigent', 'jema', 'slack-agents', 'diettalk', 'cuepilates', 'production-rescue', 'truecert', 'invoice-ai', 'empty'];
/** File name, room, before (0) or after (1), and the groups in world.ts. */
const CUTOUTS = [
  ['zeeshan-standing', 'empty', 1, ['zeeshan']],
  ['zeeshan-at-desk', 'attic', 1, ['me', 'seat-me']],
  ['clinic-doctor', 'dr-aigent', 1, ['doctor', 'chair']],
  ['clinic-doctor-typing', 'dr-aigent', 0, ['doctor', 'chair']],
  ['clinic-patient', 'dr-aigent', 1, ['who-patient', 'seat-patient']],
  ['microphone-and-button', 'dr-aigent', 1, ['scribe']],
  ['korean-medicine-doctor', 'jema', 1, ['who-jema-doctor', 'seat-doctor', 'stand']],
  ['korean-medicine-patient', 'jema', 1, ['who-jema-patient', 'seat-patient']],
  ['korean-medicine-doctor-typing', 'jema', 0, ['who-jema-typing']],
  ['herbs-and-report', 'jema', 1, ['herbs']],
  ['korean-medicine-pulse', 'jema', 1, ['who-jema-doctor', 'seat-doctor', 'who-jema-patient', 'seat-patient', 'stand']],
  ['robots', 'slack-agents', 1, ['robots', 'goodeyes']],
  ['robots-loose', 'slack-agents', 0, ['robots', 'badeyes']],
  ['robots-contained', 'slack-agents', 1, ['robots', 'goodeyes', 'cage1', 'cage2']],
  ['approver', 'slack-agents', 1, ['who-yes']],
  ['diet-patient-photo', 'diettalk', 1, ['who-photo', 'seat-patient']],
  ['diet-patient-writing', 'diettalk', 0, ['who-write', 'seat-patient']],
  ['diet-doctor', 'diettalk', 1, ['who-diet-doctor', 'seat-doctor']],
  ['diet-phone', 'diettalk', 1, ['phone']],
  ['pilates-teacher', 'cuepilates', 1, ['who-teacher']],
  ['pilates-class', 'cuepilates', 1, ['who-class', 'reformers']],
  ['founder-stuck', 'production-rescue', 0, ['who-stuck']],
  ['founder-glad', 'production-rescue', 1, ['who-glad']],
  ['database-guarded', 'production-rescue', 1, ['database', 'guard']],
  ['database', 'production-rescue', 1, ['database']],
  ['bug-list', 'production-rescue', 0, ['bugs']],
  ['bug-list-done', 'production-rescue', 1, ['bugsdone']],
  ['staff-busy', 'truecert', 0, ['who-busy', 'seat-staff']],
  ['staff-calm', 'truecert', 1, ['who-calm', 'seat-staff']],
  ['staff-with-client', 'truecert', 0, ['who-busy', 'seat-staff', 'who-client']],
  ['client-on-sofa', 'truecert', 1, ['tidy']],
  ['waste-bins', 'truecert', 1, ['bins']],
  ['paper-piles', 'truecert', 0, ['stacks']],
  ['clerk-buried', 'invoice-ai', 0, ['who-buried']],
  ['clerk-scanning', 'invoice-ai', 1, ['who-feed']],
  ['invoice-trays', 'invoice-ai', 1, ['trays']],
];

const server = await createServer({ configFile: false, root, server: { port: 5189 }, resolve: { alias: { '@': join(root, 'src') } }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const open = async (width, height, scale) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.goto('http://localhost:5189/scripts/house/studio.html');
  await page.waitForFunction('window.ready');
  await page.waitForTimeout(500); // the pictures on the screens
  return page;
};
try {
  if (want('rooms')) {
    await mkdir(out('rooms'), { recursive: true });
    const save = async (page, shot, sky, name) => {
      for (let i = 0; i < 2; i++) await page.evaluate((a) => window.shoot(a.shot, a.sky), { shot, sky });
      await sharp(await page.screenshot()).png({ compressionLevel: 9 }).toFile(out('rooms', `${name}.png`));
    };
    const room = await open(1200, 791, 2);
    for (const id of ROOMS) for (const done of [0, 1]) await save(room, { room: id, exact: true, done, tilt: 0.02 }, done, `${id}-${done ? 'after' : 'before'}`);
    await room.close();
    const all = await open(1200, 1200, 2);
    await save(all, { room: 'all', turn: -0.1, tilt: 0.03 }, 0, 'house-night');
    await save(all, { room: 'all', turn: 0.12, tilt: 0.05 }, 1, 'house-day');
    await all.close();
    console.log('rooms');
  }
  if (want('cutouts')) {
    await mkdir(out('cutouts'), { recursive: true });
    const page = await open(1980, 1305, 2);
    for (const [name, room, done, parts] of CUTOUTS) {
      const shot = room === 'attic' ? { room, done, tilt: 0.02, zoom: 1.25 } : { room, exact: true, done, tilt: 0.02 };
      const png = await page.evaluate((a) => window.solo(a.shot, a.done, a.room, a.parts), { shot, done, room, parts });
      await writeFile(out('cutouts', `${name}.png`), Buffer.from(png.split(',')[1], 'base64'));
    }
    console.log(`${CUTOUTS.length} cutouts`);
  }
} finally {
  await browser.close();
  await server.close();
}
const list = async (d) => (await readdir(out(d)).catch(() => [])).filter((f) => f.endsWith('.png')).sort();
const cards = (d, files) => files.map((f) => `<figure><img loading="lazy" src="${d}/${f}" alt=""><figcaption>${d}/${f}</figcaption></figure>`).join('');
await writeFile(out('index.html'), `<!doctype html><meta charset="utf-8"><title>House pictures</title><style>body{margin:32px;font:16px system-ui;background:#d3e3eb;color:#1d2136}div{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px}figure{margin:0}img{width:100%;height:240px;object-fit:contain}</style><h1>House pictures</h1><h2>Cut-outs</h2><div>${cards('cutouts', await list('cutouts'))}</div><h2>Rooms</h2><div>${cards('rooms', await list('rooms'))}</div>\n`);
