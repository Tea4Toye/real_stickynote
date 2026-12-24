// Microsoft Store screenshots (1920 x 1080), built from the website's real app captures and paper backgrounds.
// Run with: node scripts/store-shots.mjs   → release/store/screenshot-*.png
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const site = path.resolve('site'), out = path.resolve('release/store'); fs.mkdirSync(out, { recursive: true });
const type = { '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const img = (f, w, x, y, r = 0) => `<img src="/img/${f}.webp" style="position:absolute;width:${w}px;left:${x}px;top:${y}px;rotate:${r}deg">`;
const ball = (c, w, x, y, r) => `<img src="/img/ball-${c}.webp" style="position:absolute;width:${w}px;left:${x}px;top:${y}px;rotate:${r}deg;filter:drop-shadow(0 12px 10px rgba(38,40,31,.24))">`;
const title = (t, s, x, y, w) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px"><h1 class="display" style="font-size:92px">${t}<span class="dot">.</span></h1><p style="font-size:33px;line-height:1.4;margin-top:28px;opacity:.8">${s}</p></div>`;
const row = (a, b, c) => `<p><b>${a}</b><i></i><b>${b}</b><span>${c}</span></p>`;
const scenes = {
  '1-board': ['hero', title('Sticky notes that stay in sight until they’re done', 'They float over your work, then crumple away.', 110, 250, 700) + img('board', 560, 1310, 38) + img('note-plain', 400, 925, 70, -3) + img('note-checklist', 560, 880, 440, -2.5)],
  '2-crush': ['ruled', title('Tick the last box. Watch it crumple', 'Every finished note is kept, so you can bring it back.', 130, 330, 800) + img('note-checklist-done', 640, 1060, 70, 3) + ball('mint', 250, 930, 830, 12) + ball('orange', 290, 1120, 800, -18) + ball('rose', 250, 1590, 825, 8) + ball('blue', 300, 1360, 790, 30) + ball('lavender', 220, 1270, 660, 40)],
  '3-pin': ['graph', title('Pin a note to an app', 'It appears when you open that app, and hides when you leave.', 130, 330, 590)
    + `<div class="win" style="opacity:1;scale:1.5;transform-origin:0 0;translate:0;visibility:visible;left:780px;top:130px;width:640px;height:470px"><div class="win-bar"><b class="tab on" style="margin-left:0">Flights to Lisbon</b><b class="tab">Rent, January</b><span class="ctl"></span></div><b class="addr">flights / lisbon</b><div class="page"><h4>Lisbon, one way</h4><div class="rows">${row('07:40', '12:15', 'Direct')}${row('11:05', '15:50', 'Direct')}${row('16:30', '23:10', '1 stop')}</div></div></div>` + img('pin-chrome', 500, 1375, 500, 3)],
  '4-quiet': ['vellum', title('Out of the way, never out of mind', 'Turn a note see-through, or snooze it for later.', 130, 300, 640)
    + `<div class="doc" style="inset:auto;left:780px;top:90px;width:700px;height:600px;scale:1;padding:52px"><b style="font-size:40px">The year so far</b><div class="bars" style="inset:52px 52px 44px;gap:16px">${[['b', 26], ['m', 34], ['y', 30], ['o', 48], ['r', 58], ['b', 52], ['m', 74], ['y', 92]].map(([c, h]) => `<i class="${c}" style="--h:${h}%"></i>`).join('')}</div></div>` + img('ghost', 500, 965, 170) + img('snooze', 460, 1400, 510, 2)],
  '5-wrap': ['dusk', title('End the day with something to show', 'Daily Wrap turns your finished notes into a card.', 130, 310, 760) + img('crushed', 560, 1010, 90, -3) + `<img src="/img/share-card.webp" style="position:absolute;width:560px;left:1290px;top:290px;rotate:4deg;border-radius:44px;corner-shape:superellipse(1.6);box-shadow:0 40px 90px rgba(0,0,0,.5)">`],
};
const page = ([paper, body]) => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><body style="overflow:hidden"><section class="sheet ${paper}" style="margin:0;padding:0;width:1920px;height:1080px;border-radius:0;box-shadow:none;text-align:left">${body}</section>`;
const server = http.createServer((q, r) => {
  const name = q.url.slice(1); if (scenes[name]) { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(page(scenes[name])); }
  const file = path.join(site, name); if (!file.startsWith(site) || !fs.existsSync(file)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': type[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(Object.keys(scenes).map(async name => {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(`http://127.0.0.1:${server.address().port}/${name}`, { waitUntil: 'networkidle' });
  await p.screenshot({ path: path.join(out, `screenshot-${name}.png`) });
}));
await browser.close(); server.close();
