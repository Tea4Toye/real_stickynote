// The sliding highlight on tabs and chip rows: it really slides, its copied labels line up with the real ones
// (also after the window is resized), clicks reach the real buttons, and keyboard focus stays on the chosen chip.
const { _electron:electron, expect } = require('playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {seed}=require('./demo.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sticky-segment-'));seed(dir);
(async()=>{let app;const errors=[];try{
  const env={...process.env,STICKY_TEST:'1',STICKY_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
  app=await electron.launch({args:[path.resolve(__dirname,'..')],env});
  await expect.poll(()=>app.windows().find(p=>p.url().includes('view=board'))).toBeTruthy();
  const board=app.windows().find(p=>p.url().includes('view=board'));
  board.on('pageerror',e=>errors.push(e.message));board.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await board.waitForSelector('h1');await board.waitForTimeout(3500);
  // Records the highlight's x on every frame for 600 ms after a click.
  const track=async(row,click)=>{
    await board.evaluate(row=>{window.trail=[];const t0=performance.now();const tick=()=>{const i=document.querySelector(row+' > .seg-ind');if(i)window.trail.push(Math.round(i.getBoundingClientRect().x));if(performance.now()-t0<600)requestAnimationFrame(tick);};requestAnimationFrame(tick);},row);
    await board.click(click);await board.waitForTimeout(800);return board.evaluate(()=>[...new Set(window.trail)]);
  };
  // Every copied label inside the highlight sits exactly over its real label.
  const aligned=row=>board.evaluate(row=>{const r=document.querySelector(row);const real=[...r.querySelectorAll(':scope > button .label')],copy=[...r.querySelectorAll(':scope > .seg-ind .label')];return real.length===copy.length&&real.every((el,i)=>{const a=el.getBoundingClientRect(),b=copy[i].getBoundingClientRect();return Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1;});},row);
  const sizeBoard=w=>app.evaluate(({BrowserWindow},w)=>BrowserWindow.getAllWindows().find(x=>x.webContents.getURL().includes('view=board')).setSize(w,764),w);

  await board.click('[data-tab="ashes"]');await board.waitForTimeout(900);
  const tabTrail=await track('.tabs','[data-tab="active"]');
  assert.ok(tabTrail.length>=5,`tab highlight should slide, saw positions ${tabTrail}`);
  assert.equal(await board.locator('.tabs > button.selected').getAttribute('data-tab'),'active');
  assert.ok(await aligned('.tabs'),'tab labels misaligned');
  const lastChip=await board.locator('.board-filters > button').last().getAttribute('data-board');
  const chipTrail=await track('.board-filters',`[data-board="${lastChip}"]`);
  assert.equal(await board.locator('.board-filters > button.selected').getAttribute('data-board'),lastChip);
  assert.ok(await aligned('.board-filters'),'chip labels misaligned');
  if(chipTrail.length<2)console.log('note: last chip is on another row, the highlight settles in place');
  await board.click('[data-board="All"]');await board.waitForTimeout(800);
  const workTrail=await track('.board-filters','[data-board="Work"]');
  assert.ok(workTrail.length>=5,`chip highlight should slide, saw positions ${workTrail}`);

  // Resizing keeps the highlight and its copied labels on the chosen tab and chip.
  await board.click('[data-tab="ashes"]');await board.waitForTimeout(900);
  for(const w of [900,414,524]){await sizeBoard(w);await board.waitForTimeout(500);
    assert.ok(await aligned('.tabs'),`tab labels misaligned at ${w}px`);assert.ok(await aligned('.board-filters'),`chip labels misaligned at ${w}px`);
    const off=await board.evaluate(()=>{const i=document.querySelector('.tabs > .seg-ind').getBoundingClientRect(),s=document.querySelector('.tabs > .selected').getBoundingClientRect();return Math.abs(i.x-s.x)+Math.abs(i.width-s.width);});
    assert.ok(off<1.5,`tab highlight off its tab at ${w}px`);}

  // Keyboard: choosing a size chip with Enter keeps focus on it.
  await board.click('[data-action="wrap"]');await board.waitForSelector('.size-chips');await board.waitForTimeout(800);
  await board.focus('[data-size="story"]');await board.keyboard.press('Enter');await board.waitForTimeout(500);
  assert.equal(await board.evaluate(()=>document.activeElement?.dataset?.size),'story','focus left the size chip');
  assert.equal(await board.locator('.size-chips > button.selected').getAttribute('data-size'),'story');
  await board.focus('[data-mood="Tough"]');await board.keyboard.press('Enter');await board.waitForTimeout(500);
  assert.equal(await board.evaluate(()=>document.activeElement?.dataset?.mood),'Tough','focus left the mood chip');
  assert.ok(await aligned('.mood-row'),'mood labels misaligned');
  assert.deepEqual(errors,[]);
  console.log('Segment test passed: tabs and chips slide, labels line up, resize and keyboard focus hold.');
}catch(error){console.error(error);process.exitCode=1;}finally{await app?.close();fs.rmSync(dir,{recursive:true,force:true});}})();
