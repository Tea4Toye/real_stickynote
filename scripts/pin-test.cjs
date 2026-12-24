// Pin to app.
// - A floating note's pin button pins to the app you were just in (here: Character Map, opened by the test).
// - On the board, the card's pin button and the note sheet's "Pin to app" field list every installed app, with
//   icons and a search box.
// Run with: npm run test:pin (opens and closes Character Map; the app list takes a few seconds the first time).
const { _electron: electron, expect } = require('playwright/test');
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createNote } = require('../src/shared/domain.cjs');
const { defaults } = require('../src/main/store.cjs');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sticky-pin-'));
const shots = process.env.STICKY_SHOTS;
const data = defaults();
const floating = createNote({ text: 'Reply to the design review', floating: true, bounds: { x: 120, y: 120, width: 340, height: 360 } });
const card = createNote({ text: 'Check the build log', floating: false });
data.notes = [floating, card];
fs.writeFileSync(path.join(dir, 'notes.json'), JSON.stringify(data));
let app, charmap;
const state = page => page.evaluate(() => window.sticky.snapshot());
const binding = async (page, id) => (await state(page)).notes.find(n => n.id === id).appBinding;
const noteVisible = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('view=note'))?.isVisible());
// Windows only lets the app in use bring a window forward, so switch with Alt held, the way a person would.
const bringForward = name => execFileSync('powershell.exe', ['-NoProfile', '-Command', `
  Add-Type 'using System;using System.Runtime.InteropServices;public class F{[DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);[DllImport("user32.dll")]public static extern void keybd_event(byte a,byte b,uint c,UIntPtr d);}'
  foreach($i in 1..40){ Start-Sleep -Milliseconds 250; $p=Get-Process ${name} -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1; if($p){break} }
  [F]::keybd_event(0x12,0,0,[UIntPtr]::Zero); [void][F]::SetForegroundWindow($p.MainWindowHandle); [F]::keybd_event(0x12,0,2,[UIntPtr]::Zero)`], { windowsHide: true, timeout: 25000 });
const openMenu = '.picker-menu:not(.closing)';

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

    // 1. Floating note: open Character Map so it's the app you're in, then press the note's pin.
    charmap = spawn('charmap.exe', [], { detached: false, stdio: 'ignore' });
    bringForward('charmap');
    await expect.poll(async () => (await state(board)).runtime.foreground?.name?.toLowerCase(), { timeout: 10000 }).toBe('charmap');
    const pin = paper.locator('[data-action="bind-note"]');
    await pin.hover();
    await expect.poll(() => pin.getAttribute('title')).toBe('Pin to Character Map');
    await pin.click();
    await expect.poll(async () => (await binding(board, floating.id))?.name?.toLowerCase()).toBe('charmap');
    assert.equal((await binding(board, floating.id)).label, 'Character Map');
    await paper.waitForSelector('.note-tags >> text=Shows with Character Map');
    assert.equal(await pin.getAttribute('aria-pressed'), 'true');
    console.log('Floating note pinned to the app behind it: Character Map');

    // The pinned note shows while Character Map is in front and hides while another app is.
    assert.equal(await noteVisible(), true);
    const other = spawn('winver.exe', [], { stdio: 'ignore' }); bringForward('winver');
    await expect.poll(async () => (await state(board)).runtime.foreground?.name?.toLowerCase(), { timeout: 10000 }).toBe('winver');
    await expect.poll(noteVisible, { timeout: 5000 }).toBe(false);
    other.kill(); try { execFileSync('taskkill', ['/IM', 'winver.exe', '/F'], { stdio: 'ignore' }); } catch {}
    charmap.kill(); charmap = null;
    try { execFileSync('taskkill', ['/IM', 'charmap.exe', '/F'], { stdio: 'ignore' }); } catch {}
    await paper.evaluate(() => window.sticky.action('bind', { id: new URLSearchParams(location.search).get('id'), clear: true }));
    await expect.poll(() => binding(board, floating.id)).toBe(null);

    // 2. Board card: the pin button opens every installed app, searchable, with icons.
    await board.bringToFront();
    const cardPin = board.locator(`[data-note="${card.id}"] [data-picker="pin-${card.id}"]`);
    await cardPin.click();
    await board.waitForSelector(`${openMenu} .picker-search input`);
    assert.equal(await board.evaluate(() => document.activeElement?.closest('.picker-search') !== null), true, 'search box has focus');
    await expect.poll(() => board.locator(`${openMenu} [data-pick]`).count(), { timeout: 45000 }).toBeGreaterThan(30);
    const apps = await board.$$eval(`${'.picker-menu:not(.closing)'} [data-pick]`, els => els.map(el => ({ value: el.dataset.pick, label: el.textContent.trim(), icon: Boolean(el.querySelector('img.app-icon')) })));
    console.log(`App list: ${apps.length} apps, ${apps.filter(a => a.icon).length} with icons; e.g. ${apps.slice(0, 6).map(a => a.label).join(', ')}`);
    assert.ok(apps.filter(a => a.icon).length >= apps.length * 0.9, 'nearly every app has its icon');
    assert.ok(apps.some(a => a.value.startsWith('pkg:')), 'Store apps are listed');
    assert.ok(!apps.some(a => /real sticky note|^uninstall/i.test(a.label)), 'no own app or uninstallers');
    const sorted = apps.map(a => a.label.toLowerCase());
    assert.deepEqual(sorted, [...sorted].sort((a, b) => a.localeCompare(b)), 'A to Z');
    if (shots) { await board.waitForTimeout(400); await board.screenshot({ path: path.join(shots, 'pin-card-list.png') }); }

    // Typing filters; Enter picks the first match.
    await board.keyboard.type('character');
    // Count what's actually on screen, not just what's flagged hidden.
    const matches = await board.$$eval(`${openMenu} [data-pick]`, els => els.filter(el => el.getClientRects().length > 0).map(el => el.textContent.trim()));
    assert.deepEqual(matches, ['Character Map']);
    if (shots) await board.screenshot({ path: path.join(shots, 'pin-card-search.png') });
    await board.keyboard.press('Enter');
    await expect.poll(async () => (await binding(board, card.id))?.name?.toLowerCase()).toBe('charmap');
    await board.waitForSelector(`[data-note="${card.id}"] [data-action="unbind-note"]`);
    await board.locator(`[data-note="${card.id}"] [data-action="unbind-note"]`).click();
    await expect.poll(() => binding(board, card.id)).toBe(null);

    // A search with no matches says so; arrows move from the search box into the list and back.
    await board.waitForSelector(`[data-note="${card.id}"] [data-picker="pin-${card.id}"]`);
    await board.locator(`[data-note="${card.id}"] [data-picker="pin-${card.id}"]`).click();
    await board.waitForSelector(`${openMenu} .picker-search input`);
    await board.keyboard.type('zzqqxx');
    await board.waitForSelector(`${openMenu} .picker-empty`);
    for (let i = 0; i < 6; i++) await board.keyboard.press('Backspace');
    await board.keyboard.press('ArrowDown');
    assert.ok(await board.evaluate(() => document.activeElement?.matches('[data-pick]')), 'ArrowDown enters the list');
    await board.keyboard.type('g');
    assert.ok(await board.evaluate(() => document.activeElement?.matches('.picker-search input')), 'typing returns to search');
    await board.keyboard.press('Escape');
    await expect.poll(() => board.locator(openMenu).count()).toBe(0);

    // 3. New note: "Pin to app" uses the same searchable list; a Store app pins by its package.
    await board.locator('.fab').click();
    await board.waitForSelector('#note-title');
    await board.fill('#note-title', 'Reply on WhatsApp');
    await board.locator('#note-app').click();
    await board.waitForSelector(`${openMenu} .picker-search input`);
    const store = apps.find(a => a.value.startsWith('pkg:'));
    await board.keyboard.type(store.label);
    await board.locator(`${openMenu} [data-pick="${store.value}"]`).click();
    assert.equal(await board.locator('#note-app .picker-value').textContent(), store.label);
    if (shots) await board.screenshot({ path: path.join(shots, 'pin-composer.png') });
    await board.locator('[data-action="save"]').click();
    await expect.poll(async () => (await state(board)).notes.find(n => n.text === 'Reply on WhatsApp')?.appBinding?.family?.toLowerCase()).toBe(store.value.slice(4));
    const created = (await state(board)).notes.find(n => n.text === 'Reply on WhatsApp');
    console.log(`New note pinned to ${created.appBinding.label} (${created.appBinding.family})`);

    // 4. Editing shows the pin and can remove it.
    await expect.poll(() => board.locator('.composer').count()).toBe(0);
    await board.waitForTimeout(400);
    await board.locator(`[data-note="${created.id}"] .card-content`).click();
    await board.waitForSelector('#note-app');
    assert.equal(await board.locator('#note-app .picker-value').textContent(), created.appBinding.label);
    await board.locator('#note-app').click();
    await board.locator(`${openMenu} [data-pick=""]`).click();
    await board.locator('[data-action="save"]').click();
    await expect.poll(() => binding(board, created.id)).toBe(null);

    // 5. A note saved without choosing stays unpinned.
    await expect.poll(() => board.locator('.composer').count()).toBe(0);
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
    if (charmap) { charmap.kill(); try { execFileSync('taskkill', ['/IM', 'charmap.exe', '/F'], { stdio: 'ignore' }); } catch {} }
    await app?.close().catch(() => {});
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
