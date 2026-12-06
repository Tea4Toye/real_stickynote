const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Watches the foreground app, Alt (for ghost notes) and the microphone (for auto privacy), and lists the installed
// apps for "Pin to app". Prefers the compiled observer.exe (about 8 MB of memory); falls back to the PowerShell
// script (about 70 MB), which can't list apps.
function observeWindows(onUpdate, onError) {
  if (process.platform !== 'win32') return { watch() {}, listLibrary: async () => null, stop() {} };
  const unpacked = file => path.join(__dirname, file).replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
  const exe = unpacked('observer.exe');
  const compiled = fs.existsSync(exe);
  const child = compiled
    ? spawn(exe, [], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })
    : spawn('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', unpacked('observe-windows.ps1')], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  let pending = '';
  const watching = {};
  let libraryRequests = [];
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => {
    pending += chunk;
    const lines = pending.split(/\r?\n/); pending = lines.pop();
    for (const line of lines) {
      let update;
      try { update = JSON.parse(line); } catch { continue; }
      if (Array.isArray(update.library)) { const waiting = libraryRequests; libraryRequests = []; for (const resolve of waiting) resolve(update.library); continue; }
      try { onUpdate(update); } catch (error) { onError(`Could not update note windows: ${error.message}`); }
    }
    // The app list (with icons) is one line of about 400 KB; anything far bigger is garbage.
    if (pending.length > 8000000) pending = '';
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
    // Installed apps from the Start menu, A to Z: [{ label, name, family, icon }]. Takes a few seconds.
    // Resolves null when the list can't be read, so a saved list is kept.
    listLibrary() {
      if (!compiled || child.stdin.destroyed) return Promise.resolve(null);
      return new Promise(resolve => {
        const done = apps => { clearTimeout(timer); resolve(apps); };
        const timer = setTimeout(() => { libraryRequests = libraryRequests.filter(r => r !== done); resolve(null); }, 45000);
        libraryRequests.push(done);
        if (libraryRequests.length === 1) child.stdin.write(JSON.stringify({ type: 'library', on: true }) + '\n');
      });
    },
    stop() { try { child.stdin.end(); } catch {} child.kill(); },
  };
}
module.exports = { observeWindows };
