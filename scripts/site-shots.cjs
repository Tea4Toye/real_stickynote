// Real product screenshots for the download page (site/img).
//   npm run site:shots              every still, plus the crush and Daily Burn clips
//   npm run site:shots -- board     only the scenes named (main, live, ghost, support, burn, crush)
// Every run uses throwaway data folders in your temp directory; your own notes are never opened.
// Stills are rendered at 2x and keep the windows' transparent squircle corners, so they sit on any page colour.
// The pin picker shows a short list of well-known apps from this PC's real app list (with their real icons).
const { _electron: electron, expect } = require('playwright/test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const domain = require('../src/shared/domain.cjs');
const { defaults } = require('../src/main/store.cjs');

const ROOT = path.resolve(__dirname, '..');
// Raw captures (not published). scripts/site-images.py turns them into the light WebP files in site/img.
const OUT = path.join(ROOT, 'site', 'shots', 'app');
const SCALE = 2;
const BOARD_SIZE = { width: 524, height: 940 };
const wanted = new Set(process.argv.slice(2));
const runs = name => !wanted.size || wanted.has(name);
const written = [];
const folders = [];

// ---------- data ----------
const now = new Date();
const at = (hours, minutes = 0, daysAgo = 0) => { const d = new Date(now); d.setDate(d.getDate() - daysAgo); d.setHours(hours, minutes, 0, 0); return d; };
const dayOffset = days => { const d = new Date(now); d.setDate(d.getDate() + days); return domain.dayKey(d); };
const nextFriday = () => { const d = new Date(now); d.setDate(d.getDate() + (((5 - d.getDay()) + 7) % 7 || 7)); return domain.dayKey(d); };
const items = list => list.map(([text, done]) => ({ text, done: Boolean(done) }));
// createNote always makes an active, floating note: the extras after it are applied on top.
function note(text, extra = {}, created = at(8, 30)) {
  const { status, completedAt, burnedAt, burnedBy, appBinding, ...input } = extra;
  const n = { ...domain.createNote({ text, floating: false, ...input }, created) };
  if (appBinding) n.appBinding = { offset: null, ...appBinding };
  if (status) Object.assign(n, { status, completedAt: completedAt || null, burnedAt: burnedAt || null, burnedBy: burnedBy || null });
  return n;
}
const done = (text, color, when, extra = {}) => note(text, { color, status: 'done', completedAt: when.toISOString(), ...extra }, at(8, 0, 0) > when ? when : at(8, 0, 0));
const ashes = (text, color, by, extra = {}) => note(text, { color, status: 'ashes', burnedAt: at(0, 0).toISOString(), burnedBy: by, ...extra }, at(15, 0, 1));
const settings = extra => ({ ...defaults().settings, dailyBurn: true, sound: false, firstUsedAt: at(9, 0, 21).toISOString(), supportAsked: true, ...extra });

// The floating notes are placed apart so no window covers another while it's captured.
const IDS = {};
function mainData() {
  const call = note('Before Friday’s call', { color: 'yellow', board: 'Work', dueDate: nextFriday(), floating: true, bounds: { x: 24, y: 40, width: 340, height: 336 },
    items: items([['Send the agenda', 1], ['Book a meeting room', 1], ['Pull last month’s numbers'], ['Draft three questions for the client']]) });
  const dentist = note('Call the dentist to move Thursday’s check-up', { color: 'mint', board: 'Personal', floating: true, bounds: { x: 24, y: 420, width: 340, height: 250 } });
  const groceries = note('Groceries for Saturday', { color: 'blue', board: 'Personal', floating: true, bounds: { x: 1310, y: 40, width: 330, height: 320 },
    items: items([['Oat milk', 1], ['Lemons'], ['Fresh basil'], ['Coffee beans', 1]]) });
  const invoice = note('Send the November invoice to Brightside Studio', { color: 'rose', board: 'Work', dueDate: dayOffset(1) });
  const ideas = note('Newsletter ideas', { color: 'lavender', board: 'Ideas', items: items([['A week of tiny wins', 1], ['My desk setup, honestly'], ['Tools I can’t work without']]) });
  const plants = note('Water the plants', { color: 'orange', board: 'Personal', repeat: 'weekly', dueDate: domain.dayKey(now) });
  const maya = note('Reply to Maya about the logo drafts', { color: 'mint', board: 'Focus', appBinding: { name: 'ms-teams', family: 'MSTeams_8wekyb3d8bbwe', label: 'Microsoft Teams' } });
  const reading = note('Finish the article on four-day weeks', { color: 'blue', board: 'Reading' });
  Object.assign(IDS, { call: call.id, dentist: dentist.id, groceries: groceries.id, invoice: invoice.id });
  // Two per row, paired by height: checklists together, plain notes together.
  const notes = [call, ideas, invoice, maya, groceries, plants, dentist, reading,
    done('Send the proposal to Brightside', 'yellow', at(10, 20), { board: 'Work' }),
    done('Prep the slides for Thursday', 'lavender', at(11, 45), { board: 'Work', items: items([['Outline', 1], ['Charts', 1], ['Speaker notes', 1]]) }),
    done('Renew the domain', 'blue', at(13, 5), { board: 'Work' }),
    done('30 minute walk', 'mint', at(14, 30), { board: 'Personal' }),
    done('Inbox to zero', 'orange', at(16, 10), { board: 'Work' }),
    done('Back up the laptop', 'rose', at(17, 40), { board: 'General' }),
    done('Plan next week', 'lavender', at(16, 0, 1), { board: 'Focus' }),
    done('Clean up the shared drive', 'mint', at(15, 0, 2), { board: 'Work' }),
    done('Pay the electricity bill', 'yellow', at(12, 0, 3), { board: 'Personal' }),
    ashes('Look into standing desks', 'orange', 'you'),
  ];
  const wraps = { [domain.dayKey(now)]: { journal: 'Got the proposal out before lunch and the slides are ready for Thursday. Walked at two, which made the afternoon so much easier.', win: 'Brightside said yes to the proposal!', tomorrow: 'Pull last month’s numbers for the call', mood: 'Great', focusMinutes: 95 } };
  return { version: 1, notes, links: [], wraps, settings: settings() };
}
function ghostData() {
  const talk = note('Talking points: budget, timeline, next steps', { color: 'lavender', board: 'Work', floating: true, ghost: true, bounds: { x: 24, y: 40, width: 340, height: 280 } });
  IDS.ghost = talk.id;
  return { version: 1, notes: [talk, note('Water the plants', { color: 'orange', board: 'Personal' })], links: [], wraps: {}, settings: settings() };
}
function supportData() {
  const notes = [
    note('Before Friday’s call', { color: 'yellow', board: 'Work', items: items([['Send the agenda', 1], ['Pull last month’s numbers'], ['Draft three questions']]) }),
    note('Water the plants', { color: 'orange', board: 'Personal', repeat: 'weekly', dueDate: domain.dayKey(now) }),
    note('Book a haircut', { color: 'blue', board: 'Personal' }),
    note('Ask Sam for the brand fonts', { color: 'mint', board: 'Work' }),
    ...['Send the proposal', 'Renew the domain', '30 minute walk', 'Inbox to zero', 'Back up the laptop', 'Plan next week'].map((t, i) => done(t, domain.COLORS[i % 6], at(9 + i, 10))),
  ];
  return { version: 1, notes, links: [], wraps: {}, settings: settings({ firstUsedAt: at(9, 0, 9).toISOString(), supportAsked: false }) };
}
function burnData() {
  const notes = [
    ashes('Return the library books', 'rose', 'daily'),
    ashes('Look into standing desks', 'lavender', 'daily'),
    ashes('Sort the holiday photos', 'orange', 'daily'),
    note('Before Friday’s call', { color: 'yellow', board: 'Work', items: items([['Send the agenda', 1], ['Pull last month’s numbers'], ['Draft three questions']]) }),
    note('Water the plants', { color: 'mint', board: 'Personal', repeat: 'weekly', dueDate: domain.dayKey(now) }),
    note('Send the November invoice', { color: 'blue', board: 'Work', dueDate: dayOffset(1) }),
    note('Book a haircut', { color: 'lavender', board: 'Personal' }),
    ashes('Old idea: a podcast intro', 'blue', 'you', { board: 'Ideas' }),
    ashes('Fix the squeaky chair', 'yellow', 'you', { board: 'Personal' }),
  ];
  return { version: 1, notes, links: [], wraps: {}, settings: settings() };
}
function crushData() {
  const n = note('Before Friday’s call', { color: 'yellow', board: 'Work', dueDate: nextFriday(), floating: true, bounds: { x: 24, y: 40, width: 370, height: 372 },
    items: items([['Send the agenda', 1], ['Book a meeting room', 1], ['Pull last month’s numbers', 1], ['Draft three questions for the client']]) });
  IDS.crush = n.id;
  return { version: 1, notes: [n], links: [], wraps: {}, settings: settings({ sound: false }) };
}

// ---------- app driving ----------
function folder(data, library) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'real-sticky-shots-'));
  folders.push(dir);
  fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify(data, null, 2));
  if (library) fs.writeFileSync(path.join(dir, 'app-library.json'), JSON.stringify({ apps: library, at: Date.now() }));
  return dir;
}
// hiDpi: the whole app renders at 2x (for clips; screencast frames ignore an emulated pixel ratio).
// It also shrinks the screen in app pixels, which only matters for the board, so stills don't use it.
async function launch(data, { library, hiDpi } = {}) {
  const env = { ...process.env, STICKY_TEST: '1', STICKY_DATA_DIR: folder(data, library) }; delete env.ELECTRON_RUN_AS_NODE;
  const app = await electron.launch({ args: [ROOT, ...(hiDpi ? ['--force-device-scale-factor=' + SCALE] : [])], env, cwd: ROOT, timeout: 30000 });
  const errors = [];
  app.on('window', page => page.on('pageerror', error => errors.push(error.message)));
  const board = await windowFor(app, 'view=board');
  board.on('pageerror', error => errors.push(error.message));
  await board.waitForSelector('h1');
  await expect.poll(() => board.evaluate(() => !document.querySelector('.splash')), { timeout: 10000 }).toBe(true);
  await blockDesktopMouse(app);
  return { app, board, errors };
}
// The windows pop up on top of whatever you're doing: a real click or hover there would tick a box or leave a hover
// state in the shots. Windows' own mouse input is switched off; the script's input goes in through DevTools.
// (Note windows exist from startup and the app only re-sets this when a note's ghost mode changes.)
async function blockDesktopMouse(app) {
  await app.evaluate(({ BrowserWindow }) => { for (const win of BrowserWindow.getAllWindows()) win.setIgnoreMouseEvents(true); });
}
async function untouched(page) {
  assert.equal((await page.evaluate(() => window.sticky.snapshot())).runtime.canUndo, false, 'something changed the sample notes (a stray click?); run again');
}
async function windowFor(app, part) {
  await expect.poll(() => app.windows().find(p => p.url().includes(part)), { timeout: 15000 }).toBeTruthy();
  return app.windows().find(p => p.url().includes(part));
}
async function sizeBoard(app, size = BOARD_SIZE) {
  await app.evaluate(({ BrowserWindow, screen }, size) => {
    const win = BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('view=board'));
    const area = screen.getPrimaryDisplay().workArea;
    win.setBounds({ x: area.x + Math.round((area.width - size.width) / 2), y: area.y + Math.max(0, Math.round((area.height - size.height) / 2)), ...size });
  }, size);
  await new Promise(r => setTimeout(r, 400));
}
// Wait until nothing moves: no splash, toast, view transition, picker closing or finite animation still running.
async function settle(page, extra = 250) {
  await page.mouse.move(2, 2).catch(() => {});
  await expect.poll(() => page.evaluate(() => {
    if (document.querySelector('.splash, #toast.visible, .picker-menu.closing') || document.documentElement.dataset.vt) return false;
    return document.getAnimations().every(a => a.playState !== 'running' || !Number.isFinite(a.effect?.getComputedTiming().endTime));
  }), { timeout: 15000 }).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(extra);
}
const sessions = new WeakMap();
async function capture(page, clip) {
  let session = sessions.get(page);
  if (!session) { session = await page.context().newCDPSession(page); sessions.set(page, session); }
  const m = await page.evaluate(() => ({ dpr: devicePixelRatio, w: innerWidth, h: innerHeight }));
  const area = clip || { x: 0, y: 0, width: m.w, height: m.h };
  await session.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const { data } = await session.send('Page.captureScreenshot', { format: 'png', clip: { ...area, scale: SCALE / m.dpr } });
  return Buffer.from(data, 'base64');
}
// opacity: a ghost note's window is see-through; the page itself is opaque, so the same opacity is applied to the image.
async function shot(app, page, name, { clip, opacity, settleMs } = {}) {
  await settle(page, settleMs);
  const file = path.join(OUT, name);
  const info = await app.evaluate(({ nativeImage }, [png, opacity]) => {
    let image = nativeImage.createFromBuffer(Buffer.from(png, 'base64'));
    const size = image.getSize();
    if (opacity) {
      // Bitmaps are premultiplied BGRA, so every channel scales with the alpha.
      const bitmap = image.toBitmap();
      for (let i = 0; i < bitmap.length; i++) bitmap[i] = Math.round(bitmap[i] * opacity);
      image = nativeImage.createFromBitmap(bitmap, size);
    }
    return { ...size, corner: image.toBitmap()[3], png: image.toPNG().toString('base64') };
  }, [(await capture(page, clip)).toString('base64'), opacity || 0]);
  fs.writeFileSync(file, Buffer.from(info.png, 'base64'));
  const expected = Math.round((clip?.width || (await page.evaluate(() => innerWidth))) * SCALE);
  assert.ok(Math.abs(info.width - expected) <= 2, `${name}: ${info.width}px wide, expected about ${expected}`);
  if (!clip) assert.equal(info.corner, 0, `${name}: the corner should be transparent`);
  written.push({ name, width: info.width, height: info.height });
  console.log(`  ${name}  ${info.width}x${info.height}`);
}
const noteWindow = (app, id) => windowFor(app, 'id=' + id);
async function sizeNote(app, page, id, height) {
  await app.evaluate(({ BrowserWindow }, [id, height]) => { const win = BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('id=' + id)); win.setSize(win.getBounds().width, height); }, [id, height]);
  await page.waitForTimeout(400);
}
async function readyNote(page) { await page.waitForSelector('#floating-paper'); await page.waitForTimeout(700); }
async function scrollMain(page, to, gap = 24) {
  await page.evaluate(([to, gap]) => { const main = document.querySelector('.board-main, .page-main'); main.scrollTop = typeof to === 'number' ? to : to === 'end' ? main.scrollHeight : document.querySelector(to).offsetTop - gap; }, [to, gap]);
}

// ---------- scenes ----------
// The pin picker lists every installed app; a short list of familiar ones reads better on a web page.
const FAMILIAR = ['Calculator', 'Clock', 'Figma', 'Google Chrome', 'Google Drive', 'Media Player', 'Microsoft Edge', 'Microsoft Teams', 'Microsoft To Do', 'Notepad', 'OneDrive', 'Outlook', 'Paint', 'Photos', 'Slack', 'Snipping Tool', 'Spotify', 'Terminal', 'Weather', 'WhatsApp', 'Word', 'Excel', 'Zoom', 'Notion'];
async function appLibrary() {
  console.log('Reading this PC’s app list (takes about 20 seconds)…');
  const { app, board } = await launch({ version: 1, notes: [], links: [], wraps: {}, settings: settings() });
  try {
    const result = await board.evaluate(() => window.sticky.action('library'));
    const apps = Array.isArray(result.value) ? result.value : [];
    const familiar = apps.filter(a => a.icon && FAMILIAR.some(name => name.toLowerCase() === a.label.toLowerCase()));
    return familiar.length >= 8 ? familiar : apps.filter(a => a.icon).slice(0, 24);
  } finally { await app.close(); }
}

async function mainScene(library) {
  console.log('Board, notes, composer, picker, wrap, settings');
  const { app, board, errors } = await launch(mainData(), { library });
  try {
    await sizeBoard(app);
    await untouched(board);
    await shot(app, board, 'board.png', { settleMs: 600 });

    // Floating notes.
    const call = await noteWindow(app, IDS.call); await readyNote(call);
    await shot(app, call, 'note-checklist.png');
    const groceries = await noteWindow(app, IDS.groceries); await readyNote(groceries);
    await shot(app, groceries, 'note-second.png');
    const dentist = await noteWindow(app, IDS.dentist); await readyNote(dentist);
    await untouched(board);
    await shot(app, dentist, 'note-plain.png');
    // The snooze sheet opens inside the note, so the note gets a little taller for it.
    await sizeNote(app, dentist, IDS.dentist, 380);
    await dentist.locator('[data-menu="snooze"]').click();
    await dentist.waitForSelector('.note-menu');
    await dentist.evaluate(() => document.activeElement?.blur());
    await shot(app, dentist, 'snooze.png');
    await dentist.keyboard.press('Escape');

    // Crushed tab.
    await board.bringToFront();
    await board.locator('[data-tab="done"]').click();
    await shot(app, board, 'crushed.png', { settleMs: 500 });
    await board.locator('[data-tab="active"]').click();
    await settle(board);

    // The board's foot: the coffee link under the notes.
    await scrollMain(board, 'end');
    const height = await board.evaluate(() => innerHeight);
    await shot(app, board, 'support.png', { clip: { x: 0, y: height - 300, width: await board.evaluate(() => innerWidth), height: 300 } });
    await scrollMain(board, 0);

    // Pin a card to an app: the searchable list of installed apps.
    await board.locator(`[data-note="${IDS.invoice}"] [data-picker="pin-${IDS.invoice}"]`).click();
    await board.waitForSelector('.picker-menu:not(.closing) .picker-search input');
    await expect.poll(() => board.locator('.picker-menu:not(.closing) [data-pick]').count(), { timeout: 45000 }).toBeGreaterThan(5);
    await board.evaluate(() => document.activeElement?.blur());
    await shot(app, board, 'pin-picker.png', { settleMs: 400 });
    await board.keyboard.press('Escape');
    await settle(board);

    // A new note, typed in the composer.
    await board.locator('.fab').click();
    await board.waitForSelector('#note-title');
    await settle(board);
    await board.locator('#note-title').pressSequentially('Before the new site goes live', { delay: 15 });
    await board.locator('label.toggle-chip').click();
    await board.waitForSelector('#checklist-lines');
    await settle(board);
    await board.locator('#checklist-lines').pressSequentially('Test the contact form\nCompress the hero images\nSet up the redirects', { delay: 10 });
    await board.locator('.color-dot.mint').click();
    await board.locator('#note-board').click(); await board.locator('.picker-menu:not(.closing) [data-pick="Work"]').click(); await settle(board);
    await board.locator('#note-date').click(); await board.locator(`.picker-menu:not(.closing) [data-pick="${dayOffset(1)}"]`).first().click(); await settle(board);
    await board.locator('#note-app').click();
    await board.waitForSelector('.picker-menu:not(.closing) .picker-search input');
    const chrome = library?.find(a => /chrome|edge/i.test(a.label));
    if (chrome) { await board.keyboard.type(chrome.label.split(' ').pop()); await board.locator('.picker-menu:not(.closing) [data-pick]:not([hidden])').first().click(); }
    else await board.keyboard.press('Escape');
    await settle(board);
    await board.locator('#checklist-lines').click();
    await board.keyboard.press('Control+End');
    await shot(app, board, 'composer.png', { settleMs: 400 });
    await board.locator('[data-action="cancel"]').click();
    await settle(board);

    // Daily Wrap, top and the share card.
    await board.locator('.bottom-nav [data-action="wrap"]').click();
    await board.waitForSelector('body[data-view="wrap"]');
    await board.waitForTimeout(800);
    await shot(app, board, 'wrap.png', { settleMs: 500 });
    await scrollMain(board, '.share-heading');
    await shot(app, board, 'wrap-card.png', { settleMs: 500 });
    fs.writeFileSync(path.join(OUT, 'share-card.png'), Buffer.from((await board.evaluate(() => document.querySelector('#card-preview').toDataURL('image/png'))).split(',')[1], 'base64'));

    // Settings.
    await board.locator('[data-action="board"]').click();
    await board.waitForSelector('body[data-view="board"]');
    await settle(board);
    await board.locator('[data-action="settings"]').click();
    await board.waitForSelector('body[data-view="settings"]');
    await settle(board);
    await scrollMain(board, '.group-label', 6);
    await shot(app, board, 'settings.png');
    assert.deepEqual(errors, []);
  } finally { await app.close(); }
}

async function ghostScene() {
  console.log('Ghost note');
  const { app, board, errors } = await launch(ghostData());
  try {
    const page = await noteWindow(app, IDS.ghost); await readyNote(page);
    const opacity = await app.evaluate(({ BrowserWindow }, id) => BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('id=' + id)).getOpacity(), IDS.ghost);
    assert.ok(opacity < 0.9, 'the ghost note window is see-through');
    await shot(app, page, 'ghost.png', { opacity });
    assert.deepEqual(errors, []);
  } finally { await app.close(); }
}

async function supportScene() {
  console.log('Support note');
  const { app, board, errors } = await launch(supportData());
  try {
    await sizeBoard(app, { width: 524, height: 800 });
    await board.waitForSelector('.support-ask');
    await board.waitForTimeout(1500);
    await shot(app, board, 'support-ask.png', { settleMs: 600 });
    assert.deepEqual(errors, []);
  } finally { await app.close(); }
}

// The interactive parts of the page: the hero checklist in every tick state, the board before and after it's crushed,
// the board on each filter, one note per pinned app, and the ghost note solid (as when Alt is held).
async function liveScene() {
  console.log('Interactive states for the page');
  const data = mainData();
  const pins = [
    note('Ask Maya which logo we’re going with', { color: 'mint', board: 'Work', floating: true, bounds: { x: 420, y: 40, width: 330, height: 236 } }),
    note('Before I close these tabs', { color: 'blue', board: 'Reading', floating: true, bounds: { x: 420, y: 320, width: 330, height: 290 }, items: items([['Save the flight times', 1], ['Reply to the landlord']]) }),
    note('Round the corners on the pricing cards', { color: 'lavender', board: 'Focus', floating: true, bounds: { x: 800, y: 40, width: 330, height: 236 } }),
  ];
  const tall = data.notes.find(n => n.id === IDS.call);
  const first = await launch({ ...data, notes: [...data.notes, ...pins] });
  try {
    for (const [i, name] of ['pin-teams', 'pin-chrome', 'pin-figma'].entries()) {
      const page = await noteWindow(first.app, pins[i].id); await readyNote(page); await shot(first.app, page, name + '.png');
    }
  } finally { await first.app.close(); }
  const { app, board } = await launch(data);
  try {
    await sizeBoard(app);
    for (const name of ['Focus', 'Work', 'Personal', 'Ideas', 'General', 'Reading']) {
      await board.locator(`[data-board="${name}"]`).click(); await board.evaluate(() => document.activeElement?.blur());
      await shot(app, board, `board-${name.toLowerCase()}.png`, { settleMs: 500 });
    }
    await board.locator('[data-board="All"]').click(); await settle(board);
    const call = await noteWindow(app, IDS.call); await readyNote(call);
    const tick = (label, on) => call.getByLabel(label, { exact: true }).setChecked(on);
    const boxes = await call.evaluate(() => [...document.querySelectorAll('input[type=checkbox]')].map(i => { const r = (i.closest('label') || i).getBoundingClientRect(); return [r.x / innerWidth, r.y / innerHeight, r.width / innerWidth, r.height / innerHeight].map(v => Math.round(v * 1e4) / 100); }));
    console.log('  checkbox rows (% of note):', JSON.stringify(boxes));
    await tick('Pull last month’s numbers', true); await call.evaluate(() => document.activeElement?.blur());
    await shot(app, call, 'note-checklist-a.png', { settleMs: 500 });
    await tick('Pull last month’s numbers', false); await tick('Draft three questions for the client', true); await call.evaluate(() => document.activeElement?.blur());
    await shot(app, call, 'note-checklist-b.png', { settleMs: 500 });
    await tick('Pull last month’s numbers', true);
    await call.waitForEvent('close', { timeout: 8000 }).catch(() => {});
    await board.waitForTimeout(1500);
    await shot(app, board, 'board-after.png', { settleMs: 800 });
  } finally { await app.close(); }
  // Every box ticked, still flat: the frame the crumple starts from. The app itself crushes at this point, so it's
  // drawn from the same note with the last tick held back from the store.
  const last = await launch(data);
  try {
    const call = await noteWindow(last.app, IDS.call); await readyNote(call);
    await call.getByLabel('Pull last month’s numbers', { exact: true }).check();
    await call.evaluate(() => { const box = [...document.querySelectorAll('input[type=checkbox]')].at(-1); box.addEventListener('change', e => e.stopImmediatePropagation(), true); document.addEventListener('change', e => e.stopImmediatePropagation(), true); window.addEventListener('change', e => e.stopImmediatePropagation(), true); box.checked = true; });
    await shot(last.app, call, 'note-checklist-done.png', { settleMs: 500 });
  } finally { await last.app.close(); }
  const solid = ghostData(); solid.notes[0].ghost = false;
  const g = await launch(solid);
  try { const page = await noteWindow(g.app, IDS.ghost); await readyNote(page); await shot(g.app, page, 'ghost-solid.png'); } finally { await g.app.close(); }
}

// Clips: ffmpeg ships with Playwright, but only reads JPEG frames and writes VP9 (or VP8), so the clips are opaque WebM.
// They are drawn on the app's own background colour (or cropped inside the board) so they still look like the app.
const APP_BG = { r: 246, g: 243, b: 236 };
function ffmpeg() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  let exe;
  try { exe = fs.readdirSync(base).filter(d => d.startsWith('ffmpeg')).sort().reverse().map(d => path.join(base, d, 'ffmpeg-win64.exe')).find(f => fs.existsSync(f)); } catch {}
  if (!exe) return null;
  const encoders = execFileSync(exe, ['-hide_banner', '-encoders'], { encoding: 'utf8' });
  if (/libvpx-vp9/.test(encoders)) return { exe, codec: ['-c:v', 'libvpx-vp9', '-crf', '22', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1'] };
  return { exe, codec: ['-c:v', 'libvpx', '-b:v', '5M', '-crf', '6', '-qmin', '0', '-qmax', '32', '-deadline', 'good', '-cpu-used', '0', '-auto-alt-ref', '0'] };
}
// Frames arrive whenever the page repaints, with wall-clock timestamps. Launch with hiDpi for 2x frames.
async function record(page) {
  const session = await page.context().newCDPSession(page);
  const m = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
  // Transparent windows composite onto black in a screencast, so the page backdrop is painted for the recording.
  await page.evaluate(bg => { const style = document.createElement('style'); style.id = 'clip-backdrop'; style.textContent = `html { background: ${bg} !important; }`; document.head.append(style); }, `rgb(${APP_BG.r}, ${APP_BG.g}, ${APP_BG.b})`);
  const frames = [];
  session.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { frames.push({ data, t: metadata.timestamp }); session.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); });
  await session.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: Math.round(m.w * SCALE), maxHeight: Math.round(m.h * SCALE), everyNthFrame: 1 });
  return async () => {
    await session.send('Page.stopScreencast').catch(() => {});
    await page.evaluate(() => document.getElementById('clip-backdrop')?.remove()).catch(() => {});
    await session.detach().catch(() => {});
    return frames;
  };
}
// crop is in CSS pixels. Output frames are resampled to a steady rate, each showing the latest repaint.
function encode(frames, name, { fps = 30, hold = 0.6, crop } = {}) {
  const tool = ffmpeg();
  if (!tool || frames.length < 5) { console.log(`  ${name}: skipped (${tool ? 'too few frames' : 'no ffmpeg found'})`); return; }
  const start = frames[0].t, end = frames[frames.length - 1].t + hold, stream = [];
  for (let t = start, i = 0; t <= end; t += 1 / fps) { while (i + 1 < frames.length && frames[i + 1].t <= t) i++; stream.push(Buffer.from(frames[i].data, 'base64')); }
  const even = v => Math.floor(v * SCALE / 2) * 2;
  const filter = crop ? ['-vf', `crop=${even(crop.width)}:${even(crop.height)}:${even(crop.x)}:${even(crop.y)}`] : ['-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0'];
  const file = path.join(OUT, name);
  execFileSync(tool.exe, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0', ...filter,
    ...tool.codec, '-pix_fmt', 'yuv420p', file], { input: Buffer.concat(stream), maxBuffer: 1 << 28 });
  const mb = fs.statSync(file).size / 1048576;
  console.log(`  ${name}  ${stream.length} frames at ${fps} fps, ${mb.toFixed(2)} MB`);
  writtenClips.push({ name, mb });
}
const writtenClips = [];

// The board in a phone-sized window, so its writing stays readable on a phone. Prints where the tabs and boards sit.
async function narrowScene() {
  console.log('Narrow board');
  const size = { width: 400, height: 760 };
  const where = page => page.evaluate(() => [...document.querySelectorAll('[data-tab],[data-board]')].filter(b => b.matches('button')).map(b => { const r = b.getBoundingClientRect(); return [b.dataset.tab || b.dataset.board, ...[r.x / innerWidth, r.y / innerHeight, r.width / innerWidth, r.height / innerHeight].map(v => +(v * 100).toFixed(1))]; }));
  const { app, board } = await launch(mainData());
  try {
    await sizeBoard(app, size); await settle(board);
    console.log('  hot spots:', JSON.stringify(await where(board)));
    await shot(app, board, 'm-board.png', { settleMs: 500 });
    for (const name of ['Focus', 'Work', 'Personal', 'Ideas', 'General', 'Reading']) {
      await board.locator(`[data-board="${name}"]`).click(); await board.evaluate(() => document.activeElement?.blur());
      await shot(app, board, `m-board-${name.toLowerCase()}.png`, { settleMs: 450 });
    }
    await board.locator('[data-board="All"]').click(); await board.locator('[data-tab="done"]').click(); await board.evaluate(() => document.activeElement?.blur());
    await shot(app, board, 'm-crushed.png', { settleMs: 600 });
  } finally { await app.close(); }
  const second = await launch(burnData());
  try {
    await sizeBoard(second.app, size);
    await second.board.waitForSelector('#toast.visible', { timeout: 20000 }); await second.board.waitForTimeout(1400);
    await second.board.locator('[data-tab="ashes"]').click();
    await shot(second.app, second.board, 'm-ashes.png', { settleMs: 700 });
  } finally { await second.app.close(); }
}

// The Ashes tab at the same window size as the other tabs, so the page can switch between them without a jump.
async function ashesScene() {
  console.log('Ashes tab');
  const { app, board } = await launch(burnData());
  try {
    await sizeBoard(app);
    await board.waitForSelector('#toast.visible', { timeout: 20000 }); await board.waitForTimeout(1400);
    await board.locator('[data-tab="ashes"]').click();
    await shot(app, board, 'ashes-tall.png', { settleMs: 700 });
  } finally { await app.close(); }
}

async function burnScene() {
  console.log('Daily Burn and Ashes');
  // Last night's burn plays by itself just after the splash, so recording starts as soon as the board exists.
  const env = { ...process.env, STICKY_TEST: '1', STICKY_DATA_DIR: folder(burnData()) }; delete env.ELECTRON_RUN_AS_NODE;
  const app = await electron.launch({ args: [ROOT, '--force-device-scale-factor=' + SCALE], env, cwd: ROOT, timeout: 30000 });
  try {
    const board = await windowFor(app, 'view=board');
    await board.waitForSelector('.paper-card.burn-pending');
    await blockDesktopMouse(app);
    await sizeBoard(app, { width: 524, height: 800 });
    const stop = await record(board);
    await board.waitForSelector('.paper-card.burning', { timeout: 15000 });
    const burning = Date.now() / 1000;
    await board.waitForSelector('#toast.visible', { timeout: 15000 });
    await board.waitForTimeout(1400);
    const frames = await stop();
    // Inside the board, from just above the notes to the bottom bar: no corners, so an opaque clip is fine.
    const crop = await board.evaluate(() => { const app = document.querySelector('#app').getBoundingClientRect(), search = document.querySelector('.search-field').getBoundingClientRect(), nav = document.querySelector('.bottom-nav').getBoundingClientRect(); return { x: app.x, y: search.bottom + 4, width: app.width, height: nav.y - search.bottom - 4 }; });
    encode(frames.filter(f => f.t >= burning - 0.7), 'burn.webm', { crop });
    await board.locator('[data-tab="ashes"]').click();
    await shot(app, board, 'ashes.png', { settleMs: 500 });
  } finally { await app.close(); }
}

async function crushScene() {
  console.log('Crushing a checklist note');
  const { app } = await launch(crushData(), { hiDpi: true });
  try {
    const page = await noteWindow(app, IDS.crush); await readyNote(page);
    await settle(page, 600);
    const stop = await record(page);
    await page.waitForTimeout(900);
    await page.getByLabel('Draft three questions for the client', { exact: true }).check();
    // The window closes about 1.3 s later, once the paper is crumpled away.
    await page.waitForTimeout(1600).catch(() => {});
    encode(await stop(), 'crush.webm', { hold: 0.3 });
  } finally { await app.close(); }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  try {
    const library = runs('main') ? await appLibrary() : null;
    if (runs('main')) await mainScene(library);
    if (runs('live')) await liveScene();
    if (runs('ghost')) await ghostScene();
    if (runs('support')) await supportScene();
    if (runs('narrow')) await narrowScene();
    if (runs('ashes')) await ashesScene();
    if (runs('burn')) await burnScene();
    if (runs('crush')) await crushScene();
    console.log(`\nWrote ${written.length + writtenClips.length} files to ${OUT}`);
  } catch (error) {
    console.error(error); process.exitCode = 1;
  } finally {
    for (const dir of folders) fs.rmSync(dir, { recursive: true, force: true });
  }
})();
