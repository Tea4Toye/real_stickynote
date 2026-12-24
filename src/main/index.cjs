const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, globalShortcut, screen, shell, dialog, clipboard, Notification, powerMonitor } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { Store, validate } = require('./store.cjs');
const domain = require('../shared/domain.cjs');
const { observeWindows } = require('./windows.cjs');
const { applyNativeState } = require('./note-presentation.cjs');

const testMode = process.env.STICKY_TEST === '1';
// The maker's tip page. The app only opens this one address, and only when someone clicks a coffee button.
const SUPPORT_URL = 'https://ko-fi.com/teastudio'; // Tea Studio's Ko-fi page: the one place to change the tip link in the app.
let supportOpened = 0;
// The Microsoft Store copy: Windows owns its startup switch, link handler, taskbar identity and data folder.
const storeBuild = Boolean(process.windowsStore) || (testMode && process.env.STICKY_STORE === '1');
const demoMode = process.env.STICKY_DEMO === '1'; // npm run demo: sample data, leaves the installed app's link handler alone
if (process.env.STICKY_DATA_DIR) app.setPath('userData', path.resolve(process.env.STICKY_DATA_DIR));
// Dev and demo runs get their own taskbar identity: sharing the installed app's would group them under one
// taskbar button, which then shows electron.exe's logo instead of the sticky-note icon.
if(!process.windowsStore)app.setAppUserModelId(app.isPackaged?'com.realstickynote.desktop':'com.realstickynote.desktop.dev');
// Memory: software rendering avoids a 200-300 MB GPU process (the windows are small and mostly still), and
// process-per-site lets the board and every floating note share one renderer instead of one process each.
if(process.env.STICKY_GPU!=='1')app.disableHardwareAcceleration();
app.commandLine.appendSwitch('process-per-site');
let store, tray, observer, quitting = false;
let external = null, nativeState = { alt:false, microphone:false }, observerError = null;
let lastClipboard = '', lastSchedule = '', lastBurnCheck=0, readingClipboard=false, undo = [];
const windows = new Map(), noteWindows = new Map(), closingNotes = new Set();
const shortcuts = {};
const uiFile = path.join(__dirname, '../renderer/index.html');
const iconFile = path.join(__dirname, '../../assets/icon.png');
// On Windows the .ico (16 to 256 px) lets the tray and taskbar pick a sharp size for the display scaling.
const windowsIcon = path.join(__dirname, '../../assets/icon.ico');
const appIcon = process.platform==='win32' && fs.existsSync(windowsIcon) ? windowsIcon : iconFile;

function snapshot() {
  return { ...store.state, runtime: { foreground: external, observerError, shortcuts, dataPath:app.getPath('userData'), version:app.getVersion(), store:storeBuild, warning:store.warning, microphone:nativeState.microphone, canUndo:undo.length>0, supportUrl:SUPPORT_URL, supportOpened } };
}
function broadcast() {
  const data = snapshot();
  const globalProtection=Boolean(store.state.settings.protectCapture || (store.state.settings.autoPrivacy&&nativeState.microphone));
  const containsPrivate=store.state.notes.some(n=>n.private||n.ghost);
  for(const win of windows.values())if(!win.isDestroyed())applyNativeState(win,{protection:globalProtection||containsPrivate});
  for (const win of BrowserWindow.getAllWindows()) if (!win.isDestroyed()) win.webContents.send('state', data);
  observer?.watch('ghost',store.state.notes.some(n=>n.status==='active'&&n.ghost));
  observer?.watch('mic',Boolean(store.state.settings.autoPrivacy));
}
function persist() { store.save(); syncNotes(); refreshTray(); broadcast(); }
function remember() { undo.push(JSON.stringify(store.state.notes)); if (undo.length > 30) undo.shift(); }
function findNote(id) { const n = store.state.notes.find(n=>n.id === id); if (!n) throw new Error('This note no longer exists.'); return n; }
function notify(title, body, click) {
  if (!testMode && Notification.isSupported()) { const notification = new Notification({title,body,icon:iconFile}); if (click) notification.on('click',click); notification.show(); }
}
function safeBounds(saved, width=330, height=310) {
  const fallback = screen.getPrimaryDisplay().workArea;
  const candidate = saved && ['x','y','width','height'].every(k=>Number.isFinite(saved[k])) ? saved : {x:fallback.x+fallback.width-width-40,y:fallback.y+80,width,height};
  const area = screen.getDisplayMatching(candidate).workArea;
  const w = Math.min(area.width, Math.max(290, Math.round(candidate.width)));
  const h = Math.min(area.height, Math.max(210, Math.round(candidate.height)));
  return {x:Math.max(area.x,Math.min(area.x+area.width-w,Math.round(candidate.x))),y:Math.max(area.y,Math.min(area.y+area.height-h,Math.round(candidate.y))),width:w,height:h};
}
function createWindow(view, options={}) {
  const win = new BrowserWindow({
    width:500,height:740,minWidth:390,minHeight:500,show:false,frame:false,
    backgroundColor:'#f0f1ef',autoHideMenuBar:true,icon:appIcon,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}, ...options,
  });
  win.setMenu(null);
  if(store){const n=options.noteId?store.state.notes.find(n=>n.id===options.noteId):null;win.setContentProtection(Boolean(store.state.settings.protectCapture||(store.state.settings.autoPrivacy&&nativeState.microphone)||(n?(n.private||n.ghost):store.state.notes.some(n=>n.private||n.ghost))));}
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',event=>event.preventDefault());
  win.webContents.on('will-attach-webview',event=>event.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
  // If the shared renderer ever dies, bring every window back instead of leaving blank or vanished notes.
  win.webContents.on('render-process-gone',(_event,details)=>{
    console.error('Renderer gone:',details.reason);
    if(details.reason==='clean-exit'||quitting)return;
    setTimeout(()=>{if(!win.isDestroyed())win.webContents.reload();},400);
  });
  // A window that joins the shared renderer after startup can lose its transparent background and paint a white box
  // behind the note's rounded corners, so the transparent colour is applied again once the page exists.
  if(options.transparent)win.webContents.on('dom-ready',()=>{if(!win.isDestroyed())win.setBackgroundColor('#00000000');});
  win.loadFile(uiFile,{query:{view,...(options.noteId ? {id:options.noteId}: {})}});
  return win;
}
// Fade a window's native opacity: the renderer adds a spring pop on top.
// A new fade cancels the previous one (settling its promise) and starts from the current opacity, so show/hide reverse cleanly.
function fadeWindow(win,to,ms){
  try{if(require('electron').systemPreferences.getAnimationSettings?.().prefersReducedMotion)ms=0;}catch{}
  clearInterval(win.fadeTimer);win.fadeSettle?.();
  return new Promise(resolve=>{
    win.fadeSettle=resolve;
    if(win.isDestroyed())return resolve();
    if(ms<=0){win.setOpacity(to);return resolve();}
    const from=win.getOpacity(),start=Date.now();
    win.fadeTimer=setInterval(()=>{
      if(win.isDestroyed()){clearInterval(win.fadeTimer);return resolve();}
      const p=Math.min(1,(Date.now()-start)/ms),eased=1-Math.pow(1-p,3);
      win.setOpacity(from+(to-from)*eased);
      if(p>=1){clearInterval(win.fadeTimer);resolve();}
    },16);
  });
}
function revealWindow(win){
  win.visibilityToken=(win.visibilityToken||0)+1;
  const shown=win.isVisible()&&!win.isMinimized();
  if(win.isMinimized())win.restore();
  if(!shown){win.setOpacity(0);win.show();win.webContents.send('command',{type:'enter'});fadeWindow(win,1,190);}
  else if(win.getOpacity()<1){fadeWindow(win,1,140);win.webContents.send('command',{type:'enter'});} // a hide was in progress: reverse it
  win.focus();
}
async function concealWindow(win){
  if(!win||win.isDestroyed()||!win.isVisible())return;
  const token=win.visibilityToken=(win.visibilityToken||0)+1;
  win.webContents.send('command',{type:'leave'});
  await fadeWindow(win,0,150);
  if(!win.isDestroyed()&&win.visibilityToken===token){win.hide();win.setOpacity(1);}
}
// The board, Daily Wrap, Saved links and Settings share one window so pages can slide between each other.
function showPage(view='board', command) {
  let win = windows.get('board');
  const send=()=>{if(view!=='board')win.webContents.send('command',{type:'navigate',view});else if(!command)win.webContents.send('command',{type:'navigate',view:'board'});if(command)win.webContents.send('command',command);};
  if (!win || win.isDestroyed()) {
    // Transparent so the board can have the same squircle corners as the notes; 12px is left for its shadow.
    win = createWindow('board',{width:524,height:764,minWidth:414,minHeight:524,transparent:true,backgroundColor:'#00000000'});
    windows.set('board',win);
    win.on('close',event=>{ if (!quitting) {event.preventDefault();concealWindow(win);} });
    win.once('ready-to-show',()=>{revealWindow(win);send();});
  } else {
    revealWindow(win);send();
  }
  return win;
}
function toggleBoard() { const win=windows.get('board'); if(win?.isVisible()&&!win.isMinimized()) concealWindow(win); else showPage(); }
function changeWindowGeometry(win, change) {
  clearTimeout(win.geometryTimer);
  win.programmaticMove=true;
  change();
  win.geometryTimer=setTimeout(()=>{if(!win.isDestroyed())win.programmaticMove=false;},400);
}
// A note gets a desktop window only while it is active, floating and not snoozed (snoozed and scheduled notes wait on the board).
function wantsWindow(n){return n.status==='active'&&n.floating&&!domain.isSnoozed(n);}
function applyNoteWindow(win,n) {
  if(closingNotes.has(n.id))return;
  const settings=store.state.settings;
  const ghost = Boolean(n.ghost && !nativeState.alt);
  applyNativeState(win,{
    protection:Boolean(n.private || n.ghost || settings.protectCapture || (settings.autoPrivacy && nativeState.microphone)),
    ignoreMouse:ghost,opacity:ghost?settings.ghostOpacity:1,topmost:true,
  });
  let visible = !settings.hideAll;
  if(n.appBinding) visible = visible && sameApp(n.appBinding, external);
  // Never show a note window before its first paint: Windows fills a transparent window shown early with white,
  // and with software rendering that white can stay behind the note as a box.
  if(visible && !win.isVisible() && win.painted) win.showInactive();
  if(!visible && win.isVisible()) win.hide();
}
function syncNotes() {
  for(const n of store.state.notes) {
    if(!wantsWindow(n)) continue;
    let win=noteWindows.get(n.id);
    if(!win || win.isDestroyed()) {
      const offset = noteWindows.size*26;
      const bounds = safeBounds(n.bounds || { ...safeBounds(null), x:screen.getPrimaryDisplay().workArea.x+65+offset, y:screen.getPrimaryDisplay().workArea.y+100+offset });
      win=createWindow('note',{...bounds,minWidth:290,minHeight:56,skipTaskbar:true,alwaysOnTop:true,noteId:n.id,transparent:true,backgroundColor:'#00000000'});
      win.fullWidth=bounds.width;
      win.fullHeight=bounds.height;
      win.setAlwaysOnTop(true,'screen-saver');
      win.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:true});
      noteWindows.set(n.id,win);
      win.once('ready-to-show',()=>{ if(win.isDestroyed())return; win.painted=true; const current=store.state.notes.find(x=>x.id===n.id); if(current&&wantsWindow(current))applyNoteWindow(win,current); });
      let boundsTimer;
      const saveBounds=(resized=false)=>{if(win.programmaticMove)return;clearTimeout(boundsTimer);boundsTimer=setTimeout(()=>{if(win.isDestroyed()||win.programmaticMove)return;const current=findNote(n.id);const actual=win.getBounds();if(resized&&!win.tucked){win.fullWidth=Math.max(290,actual.width);win.fullHeight=Math.max(210,actual.height);}current.bounds={...actual,width:win.fullWidth,height:win.fullHeight};if(current.appBinding && external)current.appBinding.offset={x:actual.x-external.x,y:actual.y-external.y};store.save();},300);};
      win.on('moved',()=>saveBounds(false));win.on('resized',()=>saveBounds(true));
      win.on('will-resize',()=>{clearTimeout(win.geometryTimer);win.programmaticMove=false;});
      win.on('closed',()=>{clearTimeout(boundsTimer);clearTimeout(win.geometryTimer);noteWindows.delete(n.id);});
      win.on('close',event=>{const current=store.state.notes.find(x=>x.id===n.id);if(!quitting && current && wantsWindow(current)){event.preventDefault();showPage();}});
    }
    applyNoteWindow(win,n);
  }
  for(const [id,win] of noteWindows) {
    const n=store.state.notes.find(n=>n.id===id);
    if(!n || !wantsWindow(n)) {
      if(closingNotes.has(id))continue;
      closingNotes.add(id);
      const effect=n?.status==='ashes'?'ash':n?.status==='active'?(domain.isSnoozed(n)?'snooze':'hide'):store.state.settings.effect;
      win.webContents.send('command',{type:'finish',effect,sound:store.state.settings.sound});
      // The crumple is a little longer than the other exits.
      setTimeout(()=>{closingNotes.delete(id);const current=store.state.notes.find(n=>n.id===id);if(current&&wantsWindow(current)){win.webContents.send('command',{type:'unfinish'});applyNoteWindow(win,current);return;}if(!win.isDestroyed())win.destroy();},effect==='crush'?1300:650);
    }
  }
}
function refreshTray() {
  if(!tray)return;
  const count=store.state.notes.filter(n=>n.status==='active').length;
  tray.setToolTip(`Real Sticky Note · ${count} unfinished`);
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Open board',click:()=>showPage()},
    {label:'New note',accelerator:'Ctrl+Shift+T',click:()=>showPage('board',{type:'new'})},
    {type:'separator'},
    {label:'Daily Wrap',click:()=>showPage('wrap')},{label:'Saved links',click:()=>showPage('links')},
    {label:'Hide floating notes',type:'checkbox',checked:store.state.settings.hideAll,click:()=>{store.state.settings.hideAll=!store.state.settings.hideAll;persist();}},
    {label:'Hide notes from screen capture',type:'checkbox',checked:store.state.settings.protectCapture,click:()=>{store.state.settings.protectCapture=!store.state.settings.protectCapture;persist();}},
    {label:'Turn off ghost mode',click:releaseGhosts},
    {label:'Settings',click:()=>showPage('settings')},
    {label:'Buy the maker a coffee',click:()=>{openSupport();broadcast();}}, {type:'separator'},
    {label:'Quit Real Sticky Note',click:()=>{quitting=true;app.quit();}},
  ]));
}
// A Store app's roaming folder is redirected into its package folder, which File Explorer has to be pointed at directly.
function dataFolder(){
  const plain=app.getPath('userData');if(!process.windowsStore)return plain;
  const family=/WindowsApps[\\/]([^\\/_]+)_[^\\/]*__([a-z0-9]+)[\\/]/i.exec(process.execPath);
  const packaged=family&&path.join(process.env.LOCALAPPDATA||'','Packages',`${family[1]}_${family[2]}`,'LocalCache','Roaming',path.basename(plain));
  return packaged&&fs.existsSync(packaged)?packaged:plain;
}
function openSupport(){supportOpened++;if(!testMode)shell.openExternal(SUPPORT_URL);}
function releaseGhosts(){for(const n of store.state.notes)n.ghost=false;persist();}
function finish(n) {
  const completed=domain.completeNote(n);
  Object.assign(n,completed);
  const next=domain.nextOccurrence(n);
  if(next)store.state.notes.unshift(domain.scheduleNote(next));
}
async function captureLink(){
  if(readingClipboard||!store.state.settings.linkCatcher)return;
  readingClipboard=true;
  try{
    const items=await clipboard.read();
    const concealed=items.some(item=>item.types.some(format=>/ExcludeClipboardContentFromMonitorProcessing|concealed|password|keepass|1password|bitwarden/i.test(format)));
    if(concealed)return;
    const item=items.find(item=>item.types.includes('text/plain'));
    if(!item)return;
    const blob=await item.getType('text/plain');
    if(blob.size>4096)return;
    const text=await blob.text();
    if(!store.state.settings.linkCatcher||text===lastClipboard)return;
    lastClipboard=text;
    const url=domain.cleanUrl(text);
    if(url&&!store.state.links.some(l=>l.url===url)){
      const title=new URL(url).hostname;
      store.state.links.unshift({id:randomUUID(),url,title,createdAt:new Date().toISOString()});
      store.state.notes.unshift(domain.createNote({text:url,board:'Reading',floating:false}));persist();
    }
  }catch(error){console.error('Link Catcher could not read the clipboard:',error.message);}
  finally{readingClipboard=false;}
}
function runMaintenance() {
  let changed=false;
  if(store.state.settings.dailyBurn && Date.now()-lastBurnCheck>30000){lastBurnCheck=Date.now();const notes=domain.burnNotes(store.state.notes);if(JSON.stringify(notes)!==JSON.stringify(store.state.notes)){store.state.notes=notes;changed=true;}}
  const now=Date.now();
  for(const n of store.state.notes)if(n.status==='active'&&n.snoozedUntil&&Date.parse(n.snoozedUntil)<=now){
    const scheduled=domain.isScheduled(n,new Date(Date.parse(n.snoozedUntil)-1));
    Object.assign(n,domain.wakeNote(n));
    notify(scheduled?'Today’s note is on your screen':'Your snoozed note is back',n.text.slice(0,100),()=>{noteWindows.get(n.id)?.show();});changed=true;
  }
  for(const n of store.state.notes) if(n.status==='active' && n.focus && !n.focus.notified && n.focus.endAt<=now){
    n.focus.notified=true;
    const key=domain.dayKey(); const wrap=store.state.wraps[key] ||= {};
    wrap.focusMinutes=(wrap.focusMinutes||0)+n.focus.durationMinutes;
    notify('Focus time’s up',n.text.slice(0,100),()=>{noteWindows.get(n.id)?.show();});changed=true;
  }
  if(changed)persist();
  if(store.state.settings.dailyPrompts){
    const date=new Date();const key=`${domain.dayKey()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
    if(lastSchedule!==key){lastSchedule=key; const time=key.slice(-5);if(time===store.state.settings.morningTime)showPage();if(time===store.state.settings.eveningTime)showPage('wrap');}
  }
  if(store.state.settings.linkCatcher)captureLink();
}

// App pinning. An app is known by its exe name ("chrome") and, for Store apps, its package family
// ("5319275A.WhatsAppDesktop_…"); either one matching means it's the same app.
const lower=value=>String(value||'').toLowerCase();
function sameApp(a,b){
  if(!a||!b)return false;
  if(a.family&&b.family&&lower(a.family)===lower(b.family))return true;
  return Boolean(a.name&&b.name&&lower(a.name)===lower(b.name));
}
const appKey=a=>a?(a.family?'pkg:'+lower(a.family):'exe:'+lower(a.name)):'';
function appBinding(app){
  if(!app||typeof app!=='object')return null;
  const name=typeof app.name==='string'?app.name.trim().slice(0,260):'', family=typeof app.family==='string'?app.family.trim().slice(0,200):'';
  if(!name&&!family)return null;
  const label=typeof app.label==='string'&&app.label.trim()?app.label.trim().slice(0,60):(name||family).slice(0,60);
  return {name,family,label,offset:null};
}
// Every installed app (the Start menu's All apps), for the board's "Pin to app" list. Listing takes the observer a
// few seconds, so the list is saved next to the notes and refreshed in the background at most every ten minutes.
const isOwnApp=a=>['real sticky note','electron'].includes(lower(a.name));
let library=null, libraryLoad=null;
const libraryFile=()=>path.join(app.getPath('userData'),'app-library.json');
function readLibrary(){
  if(library)return library;
  try{const saved=JSON.parse(fs.readFileSync(libraryFile(),'utf8'));if(Array.isArray(saved.apps))library={apps:saved.apps,at:Number(saved.at)||0};}catch{}
  return library;
}
function refreshLibrary(){
  if(libraryLoad)return libraryLoad;
  libraryLoad=(async()=>{
    const list=await observer?.listLibrary();
    if(Array.isArray(list)){
      const apps=list.filter(a=>a&&typeof a.label==='string'&&(a.name||a.family)&&!isOwnApp(a)).map(a=>({label:a.label.slice(0,80),name:String(a.name||''),family:String(a.family||''),icon:typeof a.icon==='string'&&a.icon.startsWith('data:image/png;base64,')?a.icon:''})).sort((a,b)=>a.label.localeCompare(b.label));
      library={apps,at:Date.now()};
      try{fs.writeFileSync(libraryFile(),JSON.stringify(library));}catch{}
    }
    return readLibrary()?.apps||[];
  })().finally(()=>{libraryLoad=null;});
  return libraryLoad;
}
async function installedApps(){
  const saved=readLibrary();
  if(!saved)return refreshLibrary();
  if(Date.now()-saved.at>10*60*1000)refreshLibrary().catch(()=>{});
  return saved.apps;
}
// What the note's pin button pins to: the app you were in before clicking the note (its friendliest name).
function appLabel(a){
  if(!a)return '';
  const listed=readLibrary()?.apps.find(x=>sameApp(x,a));
  if(listed)return listed.label;
  // Some apps describe themselves oddly (ChatGPT's file says "Codex"); a window titled like the exe wins.
  if(a.title&&lower(a.title)===lower(a.name))return a.title;
  return a.label||a.name||'';
}

async function action(type,payload,win) {
  const data=payload && typeof payload==='object' ? payload : {};
  switch(type){
    case 'library': return installedApps();
    case 'foreground': {if(!external)return null;const listed=readLibrary()?.apps.find(x=>sameApp(x,external));return {label:appLabel(external),icon:listed?.icon||''};}
    case 'create': {remember();const note=domain.scheduleNote(domain.createNote(data));if('app' in data)note.appBinding=appBinding(data.app);store.state.notes.unshift(note);persist();return note.id;}
    case 'update': {
      const n=findNote(data.id);if(n.status!=='active')throw new Error('Revive this note before editing.');remember();
      const input={...n,...data};const clean=domain.createNote(input);const wasScheduled=domain.isScheduled(n),oldDue=n.dueDate;
      for(const key of ['text','items','board','color','dueDate','repeat','private','ghost','floating'])n[key]=clean[key];
      if('app' in data&&appKey(appBinding(data.app))!==appKey(n.appBinding))n.appBinding=appBinding(data.app);
      // Moving the date later keeps the note off screen until then; moving it to today brings a scheduled note back.
      if(n.dueDate!==oldDue){if(n.dueDate&&n.dueDate>domain.dayKey())Object.assign(n,domain.scheduleNote(n));else if(wasScheduled)Object.assign(n,domain.wakeNote(n));}
      n.updatedAt=new Date().toISOString();if(n.items.length&&domain.canComplete(n))finish(n);persist();return n.id;
    }
    case 'check': {const n=findNote(data.id);if(n.status!=='active')return;remember();const item=n.items.find(i=>i.id===data.itemId);if(!item)throw new Error('Checklist item not found.');item.done=Boolean(data.done);n.updatedAt=new Date().toISOString();if(domain.canComplete(n))finish(n);persist();return;}
    case 'complete': {const n=findNote(data.id);if(n.status!=='active')return;remember();finish(n);persist();return;}
    case 'archive': {const n=findNote(data.id);remember();n.status='ashes';n.burnedAt=new Date().toISOString();n.burnedBy='you';n.focus=null;persist();return;}
    case 'restore': {const n=findNote(data.id);remember();Object.assign(n,domain.restoreNote(n));persist();return;}
    case 'undo': {const previous=undo.pop();if(previous){store.state.notes=JSON.parse(previous);persist();}return;}
    case 'float': {const n=findNote(data.id);n.floating=data.value!==false;if(n.floating&&n.snoozedUntil)Object.assign(n,domain.wakeNote(n));persist();if(n.floating)noteWindows.get(n.id)?.focus();return;}
    case 'snooze': {const n=findNote(data.id);remember();Object.assign(n,domain.snoozeNote(n,Number(data.minutes)));persist();return n.snoozedUntil;}
    case 'wake': {const n=findNote(data.id);Object.assign(n,domain.wakeNote(n));persist();return;}
    case 'releaseGhosts': {releaseGhosts();return;}
    case 'private': {const n=findNote(data.id);n.private=!n.private;persist();return;}
    case 'ghost': {const n=findNote(data.id);n.ghost=!n.ghost;persist();return;}
    // From the board you pick an app from the list; from a floating note it's the app you were just in.
    case 'bind': {const n=findNote(data.id);if(data.clear){n.appBinding=null;persist();return null;}
      const binding=appBinding(data.app||(external&&{name:external.name,family:external.family,label:appLabel(external)}));
      if(!binding)throw new Error('Click the app you want this note to stay with, then press pin again.');
      n.appBinding=binding;persist();return binding.label;}
    case 'tuck': {const n=findNote(data.id);const noteWin=noteWindows.get(n.id);if(!noteWin)return;const tucked=Boolean(data.value&&n.appBinding&&store.state.settings.tuckAppNotes&&!domain.isSnoozed(n));if(noteWin.tucked===tucked)return;noteWin.tucked=tucked;changeWindowGeometry(noteWin,()=>noteWin.setSize(noteWin.fullWidth,tucked?56:noteWin.fullHeight));return;}
    case 'focus': {const n=findNote(data.id);const minutes=Number(data.minutes);if(!Number.isFinite(minutes)||minutes<1||minutes>180)throw new Error('Choose a focus time between 1 and 180 minutes.');n.focus={endAt:Date.now()+minutes*60000,durationMinutes:minutes,notified:false};persist();return;}
    case 'stopFocus': {findNote(data.id).focus=null;persist();return;}
    case 'settings': {
      const merged=validate({...store.state,settings:{...store.state.settings,...data}}).settings;
      const catcherJustEnabled=merged.linkCatcher&&!store.state.settings.linkCatcher;
      if(catcherJustEnabled)lastClipboard=await clipboard.readText();
      store.state.settings=merged;
      lastBurnCheck=0;
      if(!testMode && !storeBuild && process.platform==='win32')app.setLoginItemSettings({openAtLogin:merged.launchAtLogin,path:app.getPath('exe')});
      persist();return;
    }
    case 'wrap': {if(!/^\d{4}-\d{2}-\d{2}$/.test(data.date))throw new Error('Choose a valid date.');const existing=store.state.wraps[data.date]||{};for(const key of ['journal','win','tomorrow','mood'])if(typeof data[key]==='string')existing[key]=data[key].slice(0,20000);store.state.wraps[data.date]=existing;persist();return;}
    case 'tomorrow': {
      const text=String(data.text||'').trim();if(!text)throw new Error('Add tomorrow\u2019s one thing first.');
      const date=new Date();date.setDate(date.getDate()+1);const dueDate=domain.dayKey(date);
      // It waits in Focus and only appears on screen tomorrow. Pressing the button twice doesn't add it twice.
      if(store.state.notes.some(n=>n.status==='active'&&n.dueDate===dueDate&&n.text===text))return dueDate;
      remember();store.state.notes.unshift(domain.scheduleNote(domain.createNote({text,board:'Focus',dueDate})));persist();return dueDate;
    }
    case 'capture': {
      // A snapshot of a note so the renderer can crumple the real paper. The rect is in page (DIP) coordinates.
      const r=data.rect||{};const rect={x:Math.max(0,Math.floor(r.x)),y:Math.max(0,Math.floor(r.y)),width:Math.ceil(r.width),height:Math.ceil(r.height)};
      if(!Object.values(rect).every(Number.isFinite)||rect.width<1||rect.height<1||rect.width>4000||rect.height>4000)throw new Error('Invalid capture area.');
      const image=await win.webContents.capturePage(rect);return image.isEmpty()?null:image.toDataURL();
    }
    case 'copyCard': {
      if(typeof data.png!=='string'||!data.png.startsWith('data:image/png;base64,')||data.png.length>12000000)throw new Error('Could not create the image.');
      const image=nativeImage.createFromDataURL(data.png);if(image.isEmpty())throw new Error('Could not create the image.');clipboard.writeImage(image);return true;
    }
    case 'open': {const url=domain.cleanUrl(data.url);if(!url)throw new Error('Can’t open that link. Only public web addresses can be opened.');await shell.openExternal(url);return;}
    case 'copy': {await clipboard.writeText(String(data.text||'').slice(0,20000));return;}
    case 'saveLink': {const url=domain.cleanUrl(data.url);if(!url)throw new Error('Can’t save that link. Paste a public web address (https://…) with no password or key in it.');if(!store.state.links.some(l=>l.url===url))store.state.links.unshift({id:randomUUID(),url,title:new URL(url).hostname,createdAt:new Date().toISOString()});persist();return;}
    case 'page': {if(!['board','settings','wrap','links'].includes(data.view))throw new Error('Unknown page.');showPage(data.view,data.command);return;}
    case 'hide': {await concealWindow(win);return;}
    case 'minimize': {win.minimize();return;}
    case 'dragWindow': {
      // The board drags itself while its top bar is held (see app.js). The main process follows the real cursor,
      // so the window never runs away from the pointer, and keeps enough of the window on a screen to grab it again.
      const place=(x,y)=>{const {width,height}=win.dragSize||win.getBounds(),area=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
        // On a scaled display Windows rounds every move up a pixel or two, so the window would slowly grow while dragged.
        // Ask for the size minus the error measured on the previous move, so it stays exactly the size it started at.
        const fix=win.dragFix||(win.dragFix={w:0,h:0});
        win.setBounds({x:Math.round(Math.max(area.x-width+140,Math.min(area.x+area.width-140,x))),y:Math.round(Math.max(area.y-12,Math.min(area.y+area.height-80,y))),width:width-fix.w,height:height-fix.h});
        const got=win.getBounds();fix.w+=got.width-width;fix.h+=got.height-height;};
      const stop=()=>{clearInterval(win.dragTimer);clearTimeout(win.dragLimit);win.dragTimer=null;};
      if(data.phase==='start'){
        stop();const cursor=screen.getCursorScreenPoint(),{x:wx,y:wy,width:w0,height:h0}=win.getBounds();win.dragSize={width:w0,height:h0};let last=cursor.x+','+cursor.y;
        win.dragStep=()=>{if(win.isDestroyed())return stop();const c=screen.getCursorScreenPoint(),key=c.x+','+c.y;if(key===last)return;last=key;place(wx+c.x-cursor.x,wy+c.y-cursor.y);};
        win.dragTimer=setInterval(win.dragStep,8);win.dragLimit=setTimeout(stop,120000);
      }else{if(win.dragTimer)win.dragStep();stop();}
      return;}
    case 'support': {
      // answer: the one-time coffee note was answered (either button), so it never shows again.
      if(data?.answer){store.state.settings.supportAsked=true;persist();}
      if(data?.open){openSupport();broadcast();}
      return;
    }
    case 'dataFolder': {await shell.openPath(dataFolder());return;}
    case 'startupSettings': {if(!testMode)await shell.openExternal('ms-settings:startupapps');return;}
    case 'export': {
      const target=testMode?{filePath:path.join(app.getPath('userData'),'export.json')}:await dialog.showSaveDialog(win,{defaultPath:'Real Sticky Note backup.json',filters:[{name:'JSON backup',extensions:['json']}]});
      if(target.filePath){fs.writeFileSync(target.filePath,JSON.stringify(store.state,null,2));return target.filePath;}return null;
    }
    case 'import': {
      const picked=await dialog.showOpenDialog(win,{filters:[{name:'JSON backup',extensions:['json']}],properties:['openFile']});if(picked.canceled)return;
      const file=picked.filePaths[0];if(fs.statSync(file).size>25*1024*1024)throw new Error('Backup exceeds 25 MB.');
      const imported=validate(JSON.parse(fs.readFileSync(file,'utf8')));remember();
      const ids=new Set(store.state.notes.map(n=>n.id));for(const n of imported.notes)if(!ids.has(n.id))store.state.notes.push(n);
      const urls=new Set(store.state.links.map(l=>l.url));for(const l of imported.links)if(!urls.has(l.url))store.state.links.push(l);
      store.state.wraps={...imported.wraps,...store.state.wraps};persist();return;
    }
    case 'saveCard': {
      if(typeof data.png!=='string'||!data.png.startsWith('data:image/png;base64,')||data.png.length>12000000)throw new Error('Could not create the image.');
      const buffer=Buffer.from(data.png.slice(22),'base64');if(buffer.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw new Error('Invalid PNG.');
      const target=testMode?{filePath:path.join(app.getPath('userData'),'daily-wrap.png')}:await dialog.showSaveDialog(win,{defaultPath:`Daily Wrap ${domain.dayKey()}.png`,filters:[{name:'PNG image',extensions:['png']}]});
      if(target.filePath){fs.writeFileSync(target.filePath,buffer);return target.filePath;}return null;
    }
    default:throw new Error('Unknown action.');
  }
}
function commandUrl(raw){
  try{const url=new URL(raw);if(url.protocol!=='realsticky:')return;const text=url.searchParams.get('text')||'';
    if(url.hostname==='add'){store.state.notes.unshift(domain.createNote({text,board:url.searchParams.get('board')}));persist();}
    if(url.hostname==='plan')showPage();if(url.hostname==='wrap')showPage('wrap');
    if(url.hostname==='privacy'){store.state.settings.protectCapture=url.searchParams.get('on')==='1';persist();}
    if(['crush','focus'].includes(url.hostname)){if(!text)throw new Error('A text query is required.');const n=store.state.notes.find(n=>n.status==='active'&&n.text.toLowerCase().includes(text.toLowerCase()));if(n){if(url.hostname==='crush'){remember();finish(n);persist();}else action('focus',{id:n.id,minutes:Number(url.searchParams.get('minutes')||25)}).catch(e=>notify('Could not start focus',e.message));}}
  }catch(e){notify('Couldn’t run that note command',e.message);}
}

if(!app.requestSingleInstanceLock()){app.quit();}else{
  app.on('second-instance',(_event,args)=>{const url=args.find(a=>a.startsWith('realsticky://'));if(url&&store)commandUrl(url);else showPage();});
  app.on('open-url',(event,url)=>{event.preventDefault();if(store)commandUrl(url);});
  app.whenReady().then(()=>{
    store=new Store(app.getPath('userData'));
    if(!store.state.settings.firstUsedAt){store.state.settings.firstUsedAt=new Date().toISOString();store.save();}
    if(!testMode&&!demoMode&&!storeBuild){if(app.isPackaged)app.setAsDefaultProtocolClient('realsticky');else app.setAsDefaultProtocolClient('realsticky',process.execPath,[path.resolve(process.argv[1])]);}
    ipcMain.handle('snapshot',event=>{if(!BrowserWindow.fromWebContents(event.sender))throw new Error('Unknown window.');return snapshot();});
    ipcMain.handle('action',async(event,type,payload)=>{try{const win=BrowserWindow.fromWebContents(event.sender);if(!win)throw new Error('Unknown window.');return {ok:true,value:await action(type,payload,win)};}catch(error){broadcast();return{ok:false,error:error.message};}});
    if(fs.existsSync(appIcon)){tray=new Tray(appIcon===windowsIcon?appIcon:nativeImage.createFromPath(iconFile).resize({width:20,height:20}));tray.on('click',toggleBoard);refreshTray();}
    for(const [key,callback]of [['Control+Shift+T',()=>showPage('board',{type:'new'})],['Control+Shift+Space',toggleBoard],['Control+Alt+G',releaseGhosts]])shortcuts[key]=globalShortcut.register(key,callback);
    observer=observeWindows(raw=>{
      const origin=screen.screenToDipPoint({x:Math.round(raw.x),y:Math.round(raw.y)});
      const corner=screen.screenToDipPoint({x:Math.round(raw.x+raw.width),y:Math.round(raw.y+raw.height)});
      const update={...raw,...origin,width:corner.x-origin.x,height:corner.y-origin.y};
      const changed=nativeState.microphone!==update.microphone;
      nativeState=update;
      if(update.pid!==process.pid && update.name && !['powershell','pwsh','explorer'].includes(update.name.toLowerCase()))external=update;
      for(const n of store.state.notes){const win=noteWindows.get(n.id);if(!win||win.isDestroyed()||!wantsWindow(n)||closingNotes.has(n.id))continue;
        // Own note/editor windows retain the previous app so editing doesn't hide the note.
        const own=update.pid===process.pid;
        const active=own?external:update;
        if(n.appBinding && sameApp(n.appBinding,active) && !own){
          const offset=n.appBinding.offset || {x:active.width-win.getBounds().width-14,y:42};
          const bounds=safeBounds({...win.getBounds(),x:active.x+offset.x,y:active.y+offset.y});
          if(win.getBounds().x!==bounds.x||win.getBounds().y!==bounds.y)changeWindowGeometry(win,()=>win.setPosition(bounds.x,bounds.y));
        }
        if(n.appBinding&&!own&&!sameApp(n.appBinding,active))win.hide();else applyNoteWindow(win,n);
      }
      if(changed)broadcast();
    },message=>{observerError=message;broadcast();});
    runMaintenance();syncNotes();
    // First run: list the installed apps quietly in the background, so "Pin to app" opens instantly later.
    if(!testMode&&!readLibrary())setTimeout(()=>refreshLibrary().catch(()=>{}),8000).unref();
    const startUrl=process.argv.find(a=>a.startsWith('realsticky://'));if(startUrl)commandUrl(startUrl);
    if(!app.getLoginItemSettings().wasOpenedAtLogin || testMode)showPage(demoMode&&['wrap','settings','links'].includes(process.env.STICKY_DEMO_VIEW)?process.env.STICKY_DEMO_VIEW:'board');
    setInterval(runMaintenance,1000).unref();
    powerMonitor.on('resume',()=>{runMaintenance();syncNotes();});
    screen.on('display-removed',()=>{for(const win of noteWindows.values())win.setBounds(safeBounds(win.getBounds()));});
  }).catch(error=>{dialog.showErrorBox('Real Sticky Note could not start',error.message);quitting=true;app.quit();});
}
app.on('window-all-closed',()=>{});
app.on('before-quit',()=>{quitting=true;observer?.stop();globalShortcut.unregisterAll();tray?.destroy();});
