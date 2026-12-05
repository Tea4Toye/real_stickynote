// Launches the app with N floating notes in a throwaway data folder and reports memory per process.
// Usage: node scripts/memory-probe.cjs [notes=3] [seconds=10]
const { _electron: electron } = require('playwright');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const count = Number(process.argv[2] || 3), seconds = Number(process.argv[3] || 10);
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'real-sticky-mem-'));
  const env = { ...process.env, STICKY_TEST: '1', STICKY_DATA_DIR: dir }; delete env.ELECTRON_RUN_AS_NODE;
  const app = await electron.launch({ args: [path.resolve(__dirname, '..')], env, timeout: 30000 });
  const board = await app.firstWindow(); await board.waitForSelector('h1');
  for (let i = 0; i < count; i++) await board.evaluate(i => window.sticky.action('create', { text: 'Memory probe note ' + (i + 1), color: ['yellow', 'mint', 'rose', 'blue'][i % 4] }), i);
  await new Promise(r => setTimeout(r, seconds * 1000));
  const metrics = await app.evaluate(({ app }) => app.getAppMetrics().map(m => ({ type: m.type, pid: m.pid, privateMB: +(m.memory.privateBytes / 1024).toFixed(1), workingSetMB: +(m.memory.workingSetSize / 1024).toFixed(1) })));
  const pid = await app.evaluate(() => process.pid);
  let observer = null;
  try { const { execSync } = require('node:child_process'); const out = execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter 'ParentProcessId=${pid}' | Where-Object { $_.Name -notmatch 'electron' } | ForEach-Object { '{0} {1} {2}' -f $_.Name,$_.ProcessId,[math]::Round($_.PrivatePageCount/1MB,1) }"`).toString().trim(); observer = out; } catch {}
  const total = metrics.reduce((s, m) => s + m.privateMB, 0);
  console.log(JSON.stringify({ notes: count, windows: app.windows().length, metrics, helperProcesses: observer, totalPrivateMB: +total.toFixed(1) }, null, 2));
  await app.close(); fs.rmSync(dir, { recursive: true, force: true });
})().catch(e => { console.error(e); process.exit(1); });
