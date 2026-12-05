// Opens Real Sticky Note on a throwaway copy of sample data so you can watch the effects without touching your notes.
//   npm run demo            board: last night's Daily Burn plays after the splash, then crush a note yourself
//   npm run demo -- wrap    Daily Wrap with a finished day, ready to copy or save the share card
// Your real notes are never opened: the demo uses its own folder in your temp directory, deleted when you quit.
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const domain = require('../src/shared/domain.cjs');

function seed(directory, now = new Date()) {
  const at = (hours, minutes = 0) => { const d = new Date(now); d.setHours(hours, minutes, 0, 0); return d; };
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1); yesterday.setHours(15, 0, 0, 0);
  const note = (text, extra = {}, created = now) => ({ ...domain.createNote({ text, ...extra }, created), ...extra.state });
  const burned = (text, color) => ({ ...note(text, { color, floating: false }, yesterday), status: 'ashes', burnedAt: at(0, 0).toISOString(), burnedBy: 'daily' });
  const done = (text, color, hour) => ({ ...note(text, { color, floating: false }, at(8)), status: 'done', completedAt: at(hour, 20).toISOString() });
  const notes = [
    burned('Reply to the landlord', 'rose'),
    burned('Look into that course', 'lavender'),
    burned('Clean the desk drawer', 'orange'),
    note('Send the invoice to Studio North', { color: 'yellow', board: 'Work', floating: true, bounds: { x: 80, y: 120, width: 330, height: 300 } }),
    note('Call Mum back', { color: 'mint', board: 'Personal', floating: false }),
    note('Sketch three logo ideas', { color: 'blue', board: 'Ideas', floating: false }),
    done('Finish the pitch deck', 'yellow', 10), done('Book the dentist', 'mint', 11), done('Review Sam’s pull request', 'blue', 13),
    done('Plan next week', 'lavender', 15), done('30 minute walk', 'rose', 17), done('Inbox to zero', 'orange', 18),
  ];
  for (let d = 1; d <= 3; d++) { const day = new Date(now); day.setDate(now.getDate() - d); day.setHours(16, 0, 0, 0); notes.push({ ...note(`Earlier win ${d}`, { floating: false }, day), status: 'done', completedAt: day.toISOString() }); }
  const wraps = { [domain.dayKey(now)]: { journal: 'Got the deck out the door before lunch and still had time for a walk.', win: 'The pitch deck is finished and sent!', tomorrow: 'Prep questions for the client call', mood: 'Great', focusMinutes: 95 } };
  const settings = { dailyBurn: true, sound: true, effect: 'crush', hideAll: false, protectCapture: false, autoPrivacy: false, ghostOpacity: 0.65, linkCatcher: false, launchAtLogin: false, tuckAppNotes: true, morningTime: '08:00', eveningTime: '18:00', dailyPrompts: false };
  fs.writeFileSync(path.join(directory, 'notes.json'), JSON.stringify({ version: 1, notes, links: [], wraps, settings }, null, 2));
}

if (require.main === module) {
  const view = process.argv[2] || 'board';
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'real-sticky-demo-'));
  seed(directory);
  const env = { ...process.env, STICKY_DATA_DIR: directory, STICKY_DEMO: '1', STICKY_DEMO_VIEW: view }; delete env.ELECTRON_RUN_AS_NODE;
  const args = [path.resolve(__dirname, '..')];
  console.log(`Demo data: ${directory}\nQuit from the tray icon when you're done.`);
  const child = spawn(require('electron'), args, { env, stdio: 'inherit', windowsHide: true });
  child.on('exit', code => { fs.rmSync(directory, { recursive: true, force: true }); process.exitCode = code ?? 0; });
}
module.exports = { seed };
