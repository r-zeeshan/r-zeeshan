// Tell Bing (and the other IndexNow engines: Yandex, Naver, Seznam) that pages changed.
// Run on the Mac AFTER a deploy is live:  npm run indexnow            (every URL in the live sitemap)
//                                        npm run indexnow -- /blog/x   (only these paths)
// The key file is public/b46edb1807264f80befb3eed78548dd4.txt; it must stay deployed for pings to be accepted.
const HOST = 'r-zeeshan.dev';
const KEY = 'b46edb1807264f80befb3eed78548dd4';

const args = process.argv.slice(2);
let urls;
if (args.length) {
  urls = args.map((p) => (p.startsWith('http') ? p : `https://${HOST}${p.startsWith('/') ? p : '/' + p}`));
} else {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`[indexnow] ${res.status} ${res.statusText} for ${urls.length} urls`);
if (res.status >= 300) process.exit(1);
