// Support the maker.
// - A new install records when it was first used and shows no coffee note.
// - After a week and five crushed notes the board shows the coffee note once; either answer hides it for good.
// - The coffee link in the board's foot line and the Settings row stay, and open the maker's Ko-fi page (counted, not opened, in tests).
// - Floating notes never show any of it.
// Run with: npm run test:support
const { _electron: electron, expect } = require('playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createNote } = require('../src/shared/domain.cjs');
const { defaults } = require('../src/main/store.cjs');

const shots = process.env.STICKY_SHOTS;
const state = page => page.evaluate(() => window.sticky.snapshot());

function dataDir({ daysAgo, crushed, floating = false }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sticky-support-'));
  const data = defaults();
  if (daysAgo != null) data.settings.firstUsedAt = new Date(Date.now() - daysAgo * 86400000).toISOString();
  const now = new Date().toISOString();
  data.notes = Array.from({ length: crushed }, (_, i) => ({ ...createNote({ text: `Done ${i + 1}`, floating: false }), status: 'done', completedAt: now }));
  data.notes.push(createNote({ text: 'Still to do', floating, bounds: { x: 120, y: 120, width: 340, height: 360 } }));
  fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify(data));
  return dir;
}

async function launch(dir) {
  const env = { ...process.env, STICKY_TEST: '1', STICKY_DATA_DIR: dir }; delete env.ELECTRON_RUN_AS_NODE;
  const app = await electron.launch({ args: [path.resolve('.')], env });
  await expect.poll(() => app.windows().find(p => p.url().includes('view=board'))).toBeTruthy();
  const board = app.windows().find(p => p.url().includes('view=board'));
  const errors = [];
  board.on('pageerror', error => errors.push(error.message));
  await board.waitForSelector('.burn-status');
  return { app, board, errors };
}

(async () => {
  let app, page;
  try {
    // 1. A new install: firstUsedAt is set, no coffee note, the quiet link is there.
    ({ app, board: page } = await launch(dataDir({ daysAgo: null, crushed: 9 })));
    let s = await state(page);
    assert.ok(Number.isFinite(Date.parse(s.settings.firstUsedAt)), 'first use is recorded');
    assert.equal(s.settings.supportAsked, false);
    assert.equal(await page.locator('.support-ask').count(), 0, 'no coffee note on day one');
    await expect(page.locator('.burn-status .support-link')).toHaveText(/Support the maker/);
    await page.locator('.burn-status .support-link').click();
    await expect.poll(async () => (await state(page)).runtime.supportOpened).toBe(1);
    await expect(page.locator('#toast')).toContainText('Thank you');
    assert.equal((await state(page)).settings.supportAsked, false, 'the foot link does not count as the one-time answer');
    await app.close(); app = null;

    // 2. A week in with only four crushed notes: still no note.
    ({ app, board: page } = await launch(dataDir({ daysAgo: 8, crushed: 4 })));
    assert.equal(await page.locator('.support-ask').count(), 0, 'no coffee note under five crushed notes');
    await app.close(); app = null;

    // 3. A week in with six crushed notes: the note shows once; "Buy a coffee" opens Ko-fi and hides it for good.
    let errors;
    ({ app, board: page, errors } = await launch(dataDir({ daysAgo: 8, crushed: 6, floating: true })));
    const ask = page.locator('.support-ask');
    await expect(ask).toBeVisible();
    await expect(ask).toContainText('6 notes crushed');
    if (shots) { await page.waitForTimeout(3500); await page.screenshot({ path: path.join(shots, 'support-ask.png') }); }
    const paper = app.windows().find(p => p.url().includes('view=note'));
    if (paper) assert.equal(await paper.locator('.support-ask, .support-link').count(), 0, 'floating notes never show it');
    await ask.getByRole('button', { name: 'Buy a coffee' }).click();
    await expect(ask).toHaveCount(0);
    s = await state(page);
    assert.equal(s.settings.supportAsked, true);
    assert.equal(s.runtime.supportOpened, 1);
    assert.match(s.runtime.supportUrl, /^https:\/\/(www\.)?ko-fi\.com\//);
    await page.reload(); await page.waitForSelector('.burn-status');
    assert.equal(await page.locator('.support-ask').count(), 0, 'answered: never again');

    // 4. Settings keeps a row for it.
    await page.locator('[data-action="settings"]').click();
    const row = page.locator('.support-row');
    await expect(row).toContainText('Buy the maker a coffee');
    if (shots) { await page.waitForTimeout(3500); await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await page.screenshot({ path: path.join(shots, 'support-settings.png') }); }
    await row.getByRole('button', { name: /Open Ko-fi/ }).click();
    await expect.poll(async () => (await state(page)).runtime.supportOpened).toBe(2);
    assert.deepEqual(errors, []);
    await app.close(); app = null;

    // 5. "Not now" hides it for good and opens nothing.
    ({ app, board: page } = await launch(dataDir({ daysAgo: 30, crushed: 12 })));
    await expect(page.locator('.support-ask')).toBeVisible();
    await page.getByRole('button', { name: 'Not now' }).click();
    await expect(page.locator('.support-ask')).toHaveCount(0);
    s = await state(page);
    assert.equal(s.settings.supportAsked, true);
    assert.equal(s.runtime.supportOpened, 0);
    await expect(page.locator('#toast')).toContainText('coffee cup stays');
    await app.close(); app = null;

    console.log('support test passed');
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (app) await app.close().catch(() => {});
  }
})();
