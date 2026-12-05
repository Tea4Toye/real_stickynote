// Pin to an app: the note's pin button lists the apps open right now (with their icons) and pins to the one you pick,
// and the New note sheet has the same choice. Run with: npm run test:pin (needs a couple of other apps open).
const { _electron: electron, expect } = require('playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createNote } = require('../src/shared/domain.cjs');
const { defaults } = require('../src/main/store.cjs');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sticky-pin-'));
const shots = process.env.STICKY_SHOTS;
const data = defaults();
const note = createNote({ text: 'Reply to the design review', floating: true, bounds: { x: 120, y: 120, width: 340, height: 360 } });
data.notes = [note];
fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify(data));
let app;
const state = page => page.evaluate(() => window.sticky.snapshot());
const binding = async (page, id) => (await state(page)).notes.find(n => n.id === id).appBinding;

(async () => {
  try {
    const env = { ...process.env, STICKY_TEST: '1', STICKY_DATA_DIR: dir }; delete env.ELECTRON_RUN_AS_NODE;
    app = await electron.launch({ args: [path.resolve('.')], env });
    const errors = [];
    await expect.poll(() => app.windows().find(p => p.url().includes('view=note'))).toBeTruthy();
    await expect.poll(() => app.windows().find(p => p.url().includes('view=board'))).toBeTruthy();
    const board = app.windows().find(p => p.url().includes('view=board'));
    const paper = app.windows().find(p => p.url().includes('view=note'));
    for (const page of [board, paper]) page.on('pageerror', error => errors.push(error.message));
    await paper.waitForSelector('#floating-paper');

    // 1. The pin button opens a list of open apps instead of pinning to whatever was used last.
    const pin = paper.locator('[data-action="bind-note"]');
    assert.equal(await pin.getAttribute('aria-label'), 'Pin to an app');
    await pin.click();
    await paper.waitForSelector('.note-menu.pin');
    await expect.poll(() => paper.locator('.app-chip').count(), { timeout: 12000 }).toBeGreaterThan(1);
    const apps = await paper.$$eval('.app-chip', chips => chips.map(c => ({ name: c.dataset.app, label: c.textContent.trim(), icon: Boolean(c.querySelector('img.app-icon')?.src.startsWith('data:image')) })));
    console.log('Open apps offered:', apps.map(a => `${a.label} (${a.name})${a.icon ? '' : ' [no icon]'}`).join(', '));
    assert.ok(apps.every(a => a.name && a.label), 'every app has a name and a label');
    assert.ok(apps.filter(a => a.icon).length >= apps.length - 1, 'apps show their own icons');
    for (const hidden of ['electron', 'explorer', 'applicationframehost', 'real sticky note']) assert.ok(!apps.some(a => a.name.toLowerCase() === hidden), `${hidden} is not offered`);
    if (shots) { await paper.waitForTimeout(500); await paper.screenshot({ path: path.join(shots, 'pin-menu.png') }); }

    // 2. Picking an app that isn't the first one pins to exactly that app.
    const chosen = apps[1];
    await paper.locator(`.app-chip[data-app="${chosen.name}"]`).click();
    await expect.poll(async () => (await binding(board, note.id))?.name).toBe(chosen.name);
    assert.equal((await binding(board, note.id)).label, chosen.label);
    await expect.poll(() => paper.locator('.note-menu').count()).toBe(0);
    console.log(`Pinned to ${chosen.label}`);

    // 3. The board card says where it's pinned, and its button unpins.
    await board.waitForSelector(`[data-note="${note.id}"] [data-action="unbind-note"]`);
    assert.equal(await board.locator(`[data-note="${note.id}"] [data-action="unbind-note"]`).getAttribute('aria-label'), `Unpin from ${chosen.label}`);
    await board.locator(`[data-note="${note.id}"] [data-action="unbind-note"]`).click();
    await expect.poll(() => binding(board, note.id)).toBe(null);

    // 4. Escape closes the list and gives focus back to the pin button.
    await paper.bringToFront();
    await pin.click();
    await paper.waitForSelector('.note-menu.pin');
    await paper.keyboard.press('Escape');
    await expect.poll(() => paper.locator('.note-menu').count()).toBe(0);
    assert.equal(await paper.evaluate(() => document.activeElement?.dataset.action), 'bind-note');

    // 5. New note: the "Pin to app" field lists the same apps; the chosen one is saved with the note.
    await board.bringToFront();
    await board.locator('.fab').click();
    await board.waitForSelector('#note-title');
    await board.fill('#note-title', 'Check the build log');
    await expect.poll(async () => { await board.locator('#note-app').click(); const n = await board.locator('.picker-menu:not(.closing) [data-pick]').count(); await board.keyboard.press('Escape'); return n; }, { timeout: 5000 }).toBeGreaterThan(2);
    await board.locator('#note-app').click();
    const options = await board.$$eval('.picker-menu:not(.closing) [data-pick]', els => els.map(el => ({ value: el.dataset.pick, label: el.textContent.trim(), icon: Boolean(el.querySelector('img.app-icon')) })));
    assert.equal(options[0].label, 'Don’t pin');
    const target = options.find(o => o.value === chosen.name) || options[1];
    assert.ok(target.icon, 'app options carry their icons');
    if (shots) { await board.waitForTimeout(500); await board.screenshot({ path: path.join(shots, 'pin-composer.png') }); }
    await board.locator(`.picker-menu:not(.closing) [data-pick="${target.value}"]`).click();
    assert.equal(await board.locator('#note-app .picker-value').textContent(), target.label);
    await board.locator('[data-action="save"]').click();
    await expect.poll(async () => (await state(board)).notes.find(n => n.text === 'Check the build log')?.appBinding?.name).toBe(target.value);
    const created = (await state(board)).notes.find(n => n.text === 'Check the build log');

    // 6. Editing shows the current pin and can remove it.
    await expect.poll(() => board.locator('.composer').count()).toBe(0);
    await board.waitForSelector(`[data-note="${created.id}"] .card-content`);
    await board.waitForTimeout(600);
    await board.locator(`[data-note="${created.id}"] .card-content`).click();
    await board.waitForSelector('#note-app');
    assert.equal(await board.locator('#note-app .picker-value').textContent(), created.appBinding.label);
    await board.locator('#note-app').click();
    await board.locator('.picker-menu:not(.closing) [data-pick=""]').click();
    await board.locator('[data-action="save"]').click();
    await expect.poll(() => binding(board, created.id)).toBe(null);

    // 7. A note saved without choosing stays unpinned.
    await expect.poll(() => board.locator('.composer').count()).toBe(0);
    await board.waitForTimeout(400);
    await board.locator('.fab').click();
    await board.waitForSelector('#note-title');
    await board.fill('#note-title', 'Unpinned errand');
    await board.locator('[data-action="save"]').click();
    await expect.poll(async () => (await state(board)).notes.find(n => n.text === 'Unpinned errand')?.appBinding).toBe(null);

    assert.deepEqual(errors, []);
    console.log('Pin test passed.');
  } catch (error) {
    console.error(error); process.exitCode = 1;
  } finally {
    await app?.close().catch(() => {});
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
