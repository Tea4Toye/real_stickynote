// Compiles src/main/observer.cs into src/main/observer.exe with the C# compiler that ships with Windows.
// If the compiler is missing the app falls back to the PowerShell observer, so this never fails a build.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

if (process.platform !== 'win32') process.exit(0);
const source = path.join(__dirname, '../src/main/observer.cs');
const output = path.join(__dirname, '../src/main/observer.exe');
const windir = process.env.WINDIR || 'C:\\Windows';
const compiler = ['Framework64', 'Framework'].map(dir => path.join(windir, 'Microsoft.NET', dir, 'v4.0.30319', 'csc.exe')).find(fs.existsSync);
if (!compiler) { console.warn('C# compiler not found; the PowerShell observer will be used.'); process.exit(0); }
if (fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(source).mtimeMs && !process.argv.includes('--force')) process.exit(0);
try {
  // winexe: no console window and no conhost.exe; stdin/stdout are the pipes the app passes in.
  execFileSync(compiler, ['/nologo', '/optimize+', '/target:winexe', '/platform:anycpu', '/r:System.Drawing.dll', `/out:${output}`, source], { stdio: 'inherit' });
  console.log('Built', path.relative(process.cwd(), output));
} catch (error) {
  console.warn('Could not build the observer; the PowerShell observer will be used.', error.message);
}
