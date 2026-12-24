// Renders every picture of the house, with the site's own engine and baked light:
//   public/house/<room>-before.webp, <room>-after.webp   one room edge to edge, night and day
//   public/house/<room>-small.webp                       the same by day, for the list on phones
//   public/house/attic-still.webp, still-night.webp, still-day.webp
//   public/og-image.png, public/og/*.png   share images
//   public/favicon*, icons                 the house with the Z
// Usage: node scripts/render-house.mjs [stills] [og] [icons]   (all three by default)
// Run it after scripts/bake-house.mjs. Needs Google Chrome installed and Node 23.6+.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pngToIco from 'png-to-ico';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = (...p) => join(root, 'public', ...p);
const asked = process.argv.slice(2);
const want = (k) => !asked.length || asked.includes(k);

const { caseStudies } = await import('../src/lib/work.ts');
const { posts } = await import('../src/lib/blog.ts');

if (want('icons')) {
  const house = '<path d="M32 3 61 25v36H3V25z" fill="#dd5a40"/><path d="M17 28h30v7.5L29.4 47.5H47V55H17v-7.5l17.6-12H17z" fill="#fff8ea"/>';
  const mark = (pad, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${64 + pad * 2} ${64 + pad * 2}">${bg ? `<rect x="${-pad}" y="${-pad}" width="100%" height="100%" fill="#343b5e"/>` : ''}${house}</svg>`;
  const png = (size, pad, bg) => sharp(Buffer.from(mark(pad, bg)), { density: 900 }).resize(size, size).png().toBuffer();
  await writeFile(pub('favicon.svg'), mark(0) + '\n');
  const small = await Promise.all([16, 32, 48].map((s) => png(s, 0)));
  await writeFile(pub('favicon-16x16.png'), small[0]);
  await writeFile(pub('favicon-32x32.png'), small[1]);
  await writeFile(pub('favicon.ico'), await pngToIco(small));
  await writeFile(pub('apple-touch-icon.png'), await png(180, 14, true));
  await writeFile(pub('icon-192.png'), await png(192, 14, true));
  await writeFile(pub('icon-512.png'), await png(512, 14, true));
  console.log('icons');
}

if (want('stills') || want('og')) {
  const server = await createServer({ configFile: false, root, server: { port: 5188 }, resolve: { alias: { '@': join(root, 'src') } }, logLevel: 'error' });
  await server.listen();
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const open = async (width, height, scale) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.goto('http://localhost:5188/scripts/house/studio.html');
    await page.waitForFunction('window.ready');
    return async (shot, sky, { box, words = '', title = null } = {}) => {
      for (let i = 0; i < 2; i++) await page.evaluate((a) => (window.title(a.title), window.shoot(a.shot, a.sky, a.box, a.words)), { shot, sky, box, words, title });
      return page.screenshot();
    };
  };
  await mkdir(pub('og'), { recursive: true });

  if (want('stills')) {
    const save = async (buf, name, quality = 74) => {
      await sharp(buf).webp({ quality }).toFile(pub('house', `${name}.webp`));
      console.log(`house/${name}.webp`);
    };
    const room = await open(660, 435, 2);
    for (const { slug } of caseStudies)
      for (const done of [0, 1]) {
        const buf = await room({ room: slug, exact: true, done, tilt: 0.02 }, done);
        await save(buf, `${slug}-${done ? 'after' : 'before'}`);
        // the row in the phone list
        if (done) await save(await sharp(buf).resize(216, 142).toBuffer(), `${slug}-small`, 78);
      }
    await save(await room({ room: 'empty', exact: true, done: 0, tilt: 0.02 }, 0), 'empty-before');
    await save(await room({ room: 'empty', exact: true, done: 1, tilt: 0.02 }, 1), 'empty-after');
    const attic = await open(900, 560, 1.6);
    await save(await attic({ room: 'attic', done: 0.35, tilt: 0.03 }, 0, { box: [0.02, 0.04, 0.96, 0.92] }), 'attic-still');
    const all = await open(800, 860, 1.6);
    await save(await all({ room: 'all', turn: -0.1, tilt: 0.03 }, 0), 'still-night', 66);
    await save(await all({ room: 'all', turn: 0.12, tilt: 0.05 }, 1), 'still-day', 66);
  }

  if (want('og')) {
    const draw = await open(1200, 630, 1);
    const card = async (file, shot, sky, title, box) => {
      const buf = await draw(shot, sky, { box, title: { sky: sky ? 'day' : 'night', wall: shot.room !== 'all', ...title } });
      await writeFile(pub(file), await sharp(buf).png({ palette: true, quality: 90 }).toBuffer());
      console.log(file);
    };
    await card('og-image.png', { room: 'all', turn: -0.1, tilt: 0.03 }, 0, { title: 'Bring me the problem. I’ll build the software.', size: 60 }, [0.47, 0.02, 0.52, 0.96]);
    const side = [0.46, 0.13, 0.52, 0.74];
    for (const c of caseStudies)
      await card(`og/work-${c.slug}.png`, { room: c.slug, done: 1, turn: 0.12, tilt: 0.04 }, 1, { title: c.name, size: c.name.length > 11 ? 60 : 70, text: c.shortLine }, side);
    for (const p of posts) await card(`og/blog-${p.slug}.png`, { room: p.related?.[0] ?? 'attic', done: 1, turn: 0.12, tilt: 0.04 }, 1, { title: p.title, size: 46 }, side);
  }
  await browser.close();
  await server.close();
}
