// Renders the crumpled paper balls on the page with the app's own crumple effect, frozen just before the ball fades.
// Usage: node scripts/site-balls.mjs   (after scripts/site-shots.cjs)
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(R,'site/shots/balls');
fs.mkdirSync(out,{recursive:true});
const s=http.createServer((q,r)=>{const p=q.url.split('?')[0];if(p==='/'){r.setHeader('content-type','text/html');return r.end('<!doctype html><body style="margin:0;background:transparent">');}
 const f=p==='/crumple.js'?R+'/src/renderer/crumple.js':R+'/site/shots/app'+p;if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
 r.setHeader('content-type',p.endsWith('.js')?'text/javascript':'image/png');fs.createReadStream(f).pipe(r);});
await new Promise(r=>s.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome'});const p=await (await b.newContext({viewport:{width:500,height:500},deviceScaleFactor:2})).newPage();
p.on('pageerror',e=>console.log(e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/`);
const jobs=[['yellow','note-checklist-done.png','#f3d97a',326.5,323,11],['mint','note-plain.png','#a9d9ae',326.5,236.5,5],['blue','note-second.png','#a5c8e8',317,307.5,23],['lavender','pin-figma.png','#beb0ec',317,223.5,42],['rose','','#eba9b8',317,280,77],['orange','','#eeb884',317,250,91]];
for(const [n,src,back,w,h,seed] of jobs){
 await p.evaluate(async([src,back,w,h,seed,n])=>{
  const m=await import('/crumple.js');document.querySelectorAll('canvas').forEach(c=>c.remove());
  const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');
  if(src){const i=new Image();i.src='/'+src;await i.decode();x.drawImage(i,20,20,w*2,h*2,0,0,w*2,h*2);}
  else{x.scale(2,2);x.beginPath();x.roundRect(0,0,w,h,26);x.fillStyle=n==='rose'?'#f9cfd8':'#fcd6b0';x.fill();x.fillStyle='#26281f';x.font='20px "Segoe Print"';x.fillText(n==='rose'?'Send the November':'Water the plants',20,80);x.fillText(n==='rose'?'invoice':'',20,112);}
  const now=performance.now.bind(performance);const raf=window.requestAnimationFrame.bind(window);
  let fn;window.requestAnimationFrame=f=>{fn=f;return 1;};performance.now=()=>0;
  m.crumple({canvas:c,dpr:2,width:w,height:h},{x:250-w/2,y:250-h/2,width:w,height:h},{duration:1000,backColor:back,seed});
  fn(779);performance.now=now;window.requestAnimationFrame=raf;
 },[src,back,w,h,seed,n]);
 await p.waitForTimeout(80);await p.screenshot({path:`${out}/${n}.png`,omitBackground:true});
}
await b.close();s.close();
