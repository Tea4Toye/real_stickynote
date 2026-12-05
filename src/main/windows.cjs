const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Watches the foreground window, Alt (for ghost notes) and the microphone (for auto privacy).
// Prefers the compiled observer.exe (about 8 MB of memory); falls back to the PowerShell script (about 70 MB).
function observeWindows(onUpdate, onError) {
  if (process.platform !== 'win32') return { watch() {}, listApps: async () => [], stop() {} };
  const unpacked = file => path.join(__dirname, file).replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
  const exe = unpacked('observer.exe');
  const compiled = fs.existsSync(exe);
  const child = compiled
    ? spawn(exe, [], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })
    : spawn('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', unpacked('observe-windows.ps1')], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  let pending = '';
  const watching = {};
  let appRequests = [];
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    pending += chunk;
    const lines = pending.split(/\r?\n/); pending = lines.pop();
    for (const line of lines) {
      let update;
      try { update = JSON.parse(line); } catch { continue; }
      if (Array.isArray(update.apps)) { const waiting = appRequests; appRequests = []; for (const resolve of waiting) resolve(update.apps); continue; }
      try { onUpdate(update); } catch (error) { onError(`Could not update note windows: ${error.message}`); }
    }
    if (pending.length > 100000) pending = '';
  });
  child.on('error', error => onError(error.message));
  child.stderr.on('data', data => onError(String(data).slice(0, 1000)));
  child.on('exit', code => { if (code) onError(`Windows observer exited (${code}).`); });
  child.stdin.on('error', () => {});
  return {
    // type is 'ghost' (sample Alt quickly) or 'mic' (check the microphone every 2 s). Only changes are sent.
    watch(type, on) {
      if (child.stdin.destroyed || watching[type] === on) return;
      watching[type] = on;
      child.stdin.write(JSON.stringify({ type, on }) + '\n');
    },
    // Open apps, front-most first: [{ pid, name, label, path, title }]. Only the compiled observer can list them.
    listApps() {
      if (!compiled || child.stdin.destroyed) return Promise.resolve([]);
      return new Promise(resolve => {
        const done = apps => { clearTimeout(timer); resolve(apps); };
        const timer = setTimeout(() => { appRequests = appRequests.filter(r => r !== done); resolve([]); }, 2000);
        appRequests.push(done);
        if (appRequests.length === 1) child.stdin.write(JSON.stringify({ type: 'apps', on: true }) + '\n');
      });
    },
    stop() { try { child.stdin.end(); } catch {} child.kill(); },
  };
}
module.exports = { observeWindows };
