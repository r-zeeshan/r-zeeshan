// Generate sitemap.xml from the prerendered output in dist/.
// Runs after `vite-react-ssg build`. Walks dist for index.html files (nested
// dirStyle), maps each to a route, and writes dist/sitemap.xml.

import { readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const SITE_URL = 'https://r-zeeshan.dev';

// Routes we never want in the sitemap (404 / dynamic fallbacks).
const EXCLUDE = new Set(['/404']);

if (!existsSync(DIST)) {
  console.error('[sitemap] dist/ not found; run the build first.');
  process.exit(1);
}

/** Recursively collect every index.html under dist. */
function collect(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const s = statSync(full);
    if (s.isDirectory()) collect(full, found);
    else if (name === 'index.html') found.push(full);
  }
  return found;
}

const routes = collect(DIST)
  .map((file) => {
    const rel = relative(DIST, file).split(sep).slice(0, -1).join('/'); // drop index.html
    return rel === '' ? '/' : `/${rel}`;
  })
  .filter((route) => !EXCLUDE.has(route))
  // Skip any leftover wildcard/star artifacts.
  .filter((route) => !route.includes('*') && !route.includes('['))
  .sort((a, b) => a.localeCompare(b));

const today = new Date().toISOString().slice(0, 10);

// lastmod = the last commit that touched the files a page is built from, so search engines
// see when a page really changed (not the build date). Falls back to the latest commit, then today.
function gitDate(paths = []) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    return out || null;
  } catch {
    return null;
  }
}
const SHARED = ['src/components', 'src/lib/site.ts', 'src/lib/seo.ts', 'src/index.css'];
function sourcesFor(route) {
  if (route === '/') return ['src/pages/Home.tsx', 'src/lib/home.ts', 'src/lib/testimonials.ts'];
  if (route === '/about') return ['src/pages/About.tsx', 'src/lib/testimonials.ts'];
  if (route === '/work') return ['src/pages/WorkIndex.tsx', 'src/lib/work.ts'];
  if (route.startsWith('/work/')) return ['src/pages/CaseStudy.tsx', 'src/lib/work.ts', 'src/lib/testimonials.ts'];
  if (route.startsWith('/blog')) return ['src/pages/BlogIndex.tsx', 'src/pages/BlogPost.tsx', 'src/lib/blog.ts'];
  return [];
}
function lastmodFor(route) {
  const own = gitDate(sourcesFor(route));
  const shared = gitDate(SHARED);
  const latest = [own, shared].filter(Boolean).sort().pop();
  return latest || gitDate() || today;
}

const body = routes
  .map((route) => {
    const priority = route === '/' ? '1.0' : route.startsWith('/work') ? '0.8' : '0.6';
    return `  <url>
    <loc>${SITE_URL}${route === '/' ? '/' : route}</loc>
    <lastmod>${lastmodFor(route)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

writeFileSync(join(DIST, 'sitemap.xml'), xml);
console.log(`[sitemap] wrote ${routes.length} urls:\n${routes.map((r) => `  ${r}`).join('\n')}`);
