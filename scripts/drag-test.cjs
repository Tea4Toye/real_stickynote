// The board window moves when its top bar or heading is held, keeps its exact size, stops on release and can't be lost off screen.
const root=require('node:path').resolve(__dirname,'..');
const { _electron:electron, expect } = require('playwright/test');
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert');
const {defaults}=require('../src/main/store.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sticky-jsdrag-'));fs.writeFileSync(path.join(dir,'notes.json'),JSON.stringify(defaults()));
(async()=>{let app;try{
 const env={...process.env,STICKY_TEST:'1',STICKY_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 app=await electron.launch({args:[root],env});
 await expect.poll(()=>app.windows().find(p=>p.url().includes('view=board'))).toBeTruthy();
 const board=app.windows().find(p=>p.url().includes('view=board'));await board.waitForSelector('h1');await board.waitForTimeout(1500);
 const B=()=>app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('view=board')).getBounds());
 // Stand-in for the physical mouse: the main process reads this cursor.
 await app.evaluate(({screen})=>{globalThis.fakeCursor={x:700,y:160};screen.getCursorScreenPoint=()=>({...globalThis.fakeCursor});});
 const setCursor=p=>app.evaluate((_e,p)=>{globalThis.fakeCursor=p;},p);
 const hold=async(sel,path)=>{const r=await board.locator(sel).first().boundingBox();await board.mouse.move(r.x+Math.min(150,r.width/2),r.y+r.height/2);await setCursor({x:700,y:160});await board.mouse.down();await board.waitForTimeout(100);for(const p of path){await setCursor(p);await board.waitForTimeout(40);}await board.mouse.up();await board.waitForTimeout(150);};
 const b0=await B();
 await hold('.window-header .brand',[{x:690,y:165},{x:650,y:180},{x:580,y:210}]);
 const b1=await B();console.log('top bar:',b0.x,b0.y,'->',b1.x,b1.y,'size',b1.width,b1.height);
 assert.equal(b1.x,b0.x-120);assert.equal(b1.y,b0.y+50);assert.equal(b1.width,b0.width);assert.equal(b1.height,b0.height);
 await setCursor({x:400,y:400});await board.waitForTimeout(200);assert.deepEqual(await B(),b1,'window kept following after release');
 await hold('.board-heading h1',[{x:760,y:150}]);const b2=await B();console.log('heading:',b1.x,b1.y,'->',b2.x,b2.y);assert.equal(b2.x,b1.x+60);assert.equal(b2.y,b1.y-10);
 // Buttons in the top bar still work and don't start a drag.
 await board.click('[data-action="settings"]');await board.waitForTimeout(700);assert.ok(await board.locator('text=Completion effect').count()>0,'settings did not open');assert.deepEqual(await B(),b2);
 await hold('.window-header',[{x:720,y:190}]);const b3=await B();console.log('settings page:',b2.x,b2.y,'->',b3.x,b3.y);assert.equal(b3.x,b2.x+20);
 // Keeps the window reachable when dragged far off screen.
 await hold('.window-header',[{x:700,y:-3000}]);const b4=await B();console.log('dragged off the top ->',b4.y);assert.ok(b4.y>=-12);
 console.log('PASS');
}catch(e){console.error(e);process.exitCode=1}finally{await app?.close();fs.rmSync(dir,{recursive:true,force:true});}})();
