import {logoMark,splashMark} from './logo.js';
const api=window.sticky;
const params=new URLSearchParams(location.search), noteId=params.get('id');
let view=params.get('view')||'board';
if(view==='note')document.body.classList.add('note-window');
const $=selector=>document.querySelector(selector);
const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const boards=['Focus','Work','Personal','Ideas','General','Reading'];
const colors=['yellow','rose','orange','mint','blue','lavender'];
// Material Symbols Rounded (Apache 2.0), via Iconify.
const paths={"plus":"M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z","close":"m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z","check":"m9.55 15.15l8.475-8.475q.3-.3.7-.3t.7.3t.3.713t-.3.712l-9.175 9.2q-.3.3-.7.3t-.7-.3L4.55 13q-.3-.3-.288-.712t.313-.713t.713-.3t.712.3z","pin":"M16 5v7l1.7 1.7q.15.15.225.338t.075.387V15q0 .425-.288.712T17 16h-4v5.85q0 .425-.288.713T12 22.85t-.712-.288T11 21.85V16H7q-.425 0-.712-.288T6 15v-.575q0-.2.075-.387T6.3 13.7L8 12V5q-.425 0-.712-.288T7 4t.288-.712T8 3h8q.425 0 .713.288T17 4t-.288.713T16 5m-7.15 9h6.3L14 12.85V5h-4v7.85zM12 14","settings":"M10.825 22q-.675 0-1.162-.45t-.588-1.1L8.85 18.8q-.325-.125-.612-.3t-.563-.375l-1.55.65q-.625.275-1.25.05t-.975-.8l-1.175-2.05q-.35-.575-.2-1.225t.675-1.075l1.325-1Q4.5 12.5 4.5 12.337v-.675q0-.162.025-.337l-1.325-1Q2.675 9.9 2.525 9.25t.2-1.225L3.9 5.975q.35-.575.975-.8t1.25.05l1.55.65q.275-.2.575-.375t.6-.3l.225-1.65q.1-.65.588-1.1T10.825 2h2.35q.675 0 1.163.45t.587 1.1l.225 1.65q.325.125.613.3t.562.375l1.55-.65q.625-.275 1.25-.05t.975.8l1.175 2.05q.35.575.2 1.225t-.675 1.075l-1.325 1q.025.175.025.338v.674q0 .163-.05.338l1.325 1q.525.425.675 1.075t-.2 1.225l-1.2 2.05q-.35.575-.975.8t-1.25-.05l-1.5-.65q-.275.2-.575.375t-.6.3l-.225 1.65q-.1.65-.587 1.1t-1.163.45zM11 20h1.975l.35-2.65q.775-.2 1.438-.587t1.212-.938l2.475 1.025l.975-1.7l-2.15-1.625q.125-.35.175-.737T17.5 12t-.05-.787t-.175-.738l2.15-1.625l-.975-1.7l-2.475 1.05q-.55-.575-1.212-.962t-1.438-.588L13 4h-1.975l-.35 2.65q-.775.2-1.437.588t-1.213.937L5.55 7.15l-.975 1.7l2.15 1.6q-.125.375-.175.75t-.05.8q0 .4.05.775t.175.75l-2.15 1.625l.975 1.7l2.475-1.05q.55.575 1.213.963t1.437.587zm1.05-4.5q1.45 0 2.475-1.025T15.55 12t-1.025-2.475T12.05 8.5q-1.475 0-2.487 1.025T8.55 12t1.013 2.475T12.05 15.5M12 12","flame":"M6.325 19.675Q4 17.35 4 14q0-2.825 1.675-5.425t4.6-4.55q.55-.375 1.138-.038T12 5v1.3q0 .85.588 1.425t1.437.575q.425 0 .813-.188t.687-.537q.2-.25.513-.312t.587.137Q18.2 8.525 19.1 10.275T20 14q0 3.35-2.325 5.675T12 22t-5.675-2.325M6 14q0 1.3.525 2.463t1.5 2.037Q8 18.375 8 18.275v-.225q0-.8.3-1.5t.875-1.275L12 12.5l2.825 2.775q.575.575.875 1.275t.3 1.5v.225q0 .1-.025.225q.975-.875 1.5-2.037T18 14q0-1.25-.462-2.363T16.2 9.65q-.5.325-1.05.488t-1.125.162q-1.55 0-2.688-1.025T10.026 6.75q-1.95 1.65-2.988 3.513T6 14m6 1.3l-1.425 1.4q-.275.275-.425.625t-.15.725q0 .8.587 1.375T12 20t1.412-.575T14 18.05q0-.4-.15-.737t-.425-.613z","search":"M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14","back":"m9.55 12l7.35 7.35q.375.375.363.875t-.388.875t-.875.375t-.875-.375l-7.7-7.675q-.3-.3-.45-.675t-.15-.75t.15-.75t.45-.675l7.7-7.7q.375-.375.888-.363t.887.388t.375.875t-.375.875z","timer":"M10 3q-.425 0-.712-.288T9 2t.288-.712T10 1h4q.425 0 .713.288T15 2t-.288.713T14 3zm2.713 10.713Q13 13.425 13 13V9q0-.425-.288-.712T12 8t-.712.288T11 9v4q0 .425.288.713T12 14t.713-.288m-4.2 7.576q-1.638-.713-2.863-1.938t-1.937-2.863T3 13t.713-3.488T5.65 6.65t2.863-1.937T12 4q1.55 0 2.975.5t2.675 1.45l.7-.7q.275-.275.7-.275t.7.275t.275.7t-.275.7l-.7.7Q20 8.6 20.5 10.025T21 13q0 1.85-.713 3.488T18.35 19.35t-2.863 1.938T12 22t-3.488-.712m8.438-3.338Q19 15.9 19 13t-2.05-4.95T12 6T7.05 8.05T5 13t2.05 4.95T12 20t4.95-2.05M12 13","link":"M7 17q-2.075 0-3.537-1.463T2 12t1.463-3.537T7 7h3q.425 0 .713.288T11 8t-.288.713T10 9H7q-1.25 0-2.125.875T4 12t.875 2.125T7 15h3q.425 0 .713.288T11 16t-.288.713T10 17zm2-4q-.425 0-.712-.288T8 12t.288-.712T9 11h6q.425 0 .713.288T16 12t-.288.713T15 13zm5 4q-.425 0-.712-.288T13 16t.288-.712T14 15h3q1.25 0 2.125-.875T20 12t-.875-2.125T17 9h-3q-.425 0-.712-.288T13 8t.288-.712T14 7h3q2.075 0 3.538 1.463T22 12t-1.463 3.538T17 17z","journal":"M11.463 19.475q-.263-.075-.488-.2q-1.025-.625-2.15-.95T6.5 18q-1.05 0-2.063.275T2.5 19.05q-.525.275-1.012-.025T1 18.15V6.1q0-.275.138-.525T1.55 5.2q1.15-.6 2.4-.9T6.5 4q1.45 0 2.838.375T12 5.5v12.1q1.275-.8 2.675-1.2T17.5 16q.9 0 1.763.15T21 16.6v-12q.375.125.738.263t.712.337q.275.125.413.375T23 6.1v12.05q0 .575-.487.875t-1.013.025q-.925-.5-1.937-.775T17.5 18q-1.2 0-2.325.325t-2.15.95q-.225.125-.488.2T12 19.55t-.537-.075m3.362-5.225q-.25.225-.537.088T14 13.875V5.7q0-.1.038-.188t.112-.162l4-4q.25-.25.55-.125t.3.475v8.575q0 .125-.05.213t-.125.162zM10 16.625v-9.9q-.825-.35-1.713-.537T6.5 6q-.925 0-1.8.175T3 6.7v9.925q.875-.325 1.738-.475T6.5 16t1.763.15t1.737.475m0 0v-9.9z","lock":"M6 22q-.825 0-1.412-.587T4 20V10q0-.825.588-1.412T6 8h1V6q0-2.075 1.463-3.537T12 1t3.538 1.463T17 6v2h1q.825 0 1.413.588T20 10v10q0 .825-.587 1.413T18 22zm0-2h12V10H6zm7.413-3.588Q14 15.826 14 15t-.587-1.412T12 13t-1.412.588T10 15t.588 1.413T12 17t1.413-.587M9 8h6V6q0-1.25-.875-2.125T12 3t-2.125.875T9 6zM6 20V10z","ghost":"M6.338 18.7Q4 16.4 4 13.1q0-1.625.625-3.037T6.35 7.55l4.6-4.525q.225-.2.5-.312T12 2.6t.55.113t.5.312l4.6 4.525q1.1 1.1 1.725 2.513T20 13.1q0 3.3-2.337 5.6T12 21t-5.663-2.3M6.05 14H17.9q.3-1.8-.337-3.075T16.25 9L12 4.8L7.75 9q-.675.65-1.325 1.925T6.05 14","edit":"M5 19h1.425L16.2 9.225L14.775 7.8L5 17.575zm-1 2q-.425 0-.712-.288T3 20v-2.425q0-.4.15-.763t.425-.637L16.2 3.575q.3-.275.663-.425t.762-.15t.775.15t.65.45L20.425 5q.3.275.437.65T21 6.4q0 .4-.138.763t-.437.662l-12.6 12.6q-.275.275-.638.425t-.762.15zM19 6.4L17.6 5zm-3.525 2.125l-.7-.725L16.2 9.225z","archive":"M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zM17 6H7v13h10zm-6.287 10.713Q11 16.425 11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17t.713-.288m4 0Q15 16.426 15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17t.713-.288M7 6v13z","undo":"M8 19q-.425 0-.712-.288T7 18t.288-.712T8 17h6.1q1.575 0 2.738-1T18 13.5T16.838 11T14.1 10H7.8l1.9 1.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275L4.7 9.7q-.15-.15-.213-.325T4.426 9t.063-.375T4.7 8.3l3.6-3.6q.275-.275.7-.275t.7.275t.275.7t-.275.7L7.8 8h6.3q2.425 0 4.163 1.575T20 13.5t-1.737 3.925T14.1 19z","monitor":"M10 19v-2H4q-.825 0-1.412-.587T2 15V5q0-.825.588-1.412T4 3h16q.825 0 1.413.588T22 5v10q0 .825-.587 1.413T20 17h-6v2h1q.425 0 .713.288T16 20t-.288.713T15 21H9q-.425 0-.712-.288T8 20t.288-.712T9 19zm-6-4h16V5H4zm0 0V5z","copy":"M9 18q-.825 0-1.412-.587T7 16V4q0-.825.588-1.412T9 2h9q.825 0 1.413.588T20 4v12q0 .825-.587 1.413T18 18zm0-2h9V4H9zm-4 6q-.825 0-1.412-.587T3 20V7q0-.425.288-.712T4 6t.713.288T5 7v13h10q.425 0 .713.288T16 21t-.288.713T15 22zm4-6V4z","download":"M11.625 15.513q-.175-.063-.325-.213l-3.6-3.6q-.3-.3-.288-.7t.288-.7q.3-.3.713-.312t.712.287L11 12.15V5q0-.425.288-.712T12 4t.713.288T13 5v7.15l1.875-1.875q.3-.3.713-.288t.712.313q.275.3.288.7t-.288.7l-3.6 3.6q-.15.15-.325.213t-.375.062t-.375-.062M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20z","snooze":"m11.7 14.15l2.675-3q.025-.025.125-.35v-.4q0-.325-.212-.537t-.538-.213h-3.5q-.325 0-.537.213T9.5 10.4t.213.538t.537.212h2.1L9.625 14.2q-.025.025-.125.35v.35q0 .325.213.538t.537.212h3.5q.325 0 .538-.213t.212-.537t-.213-.537t-.537-.213zm-3.212 7.138q-1.638-.713-2.85-1.925t-1.925-2.85T3 13t.713-3.512t1.924-2.85t2.85-1.925T12 4t3.513.713t2.85 1.925t1.925 2.85T21 13t-.712 3.513t-1.925 2.85t-2.85 1.925T12 22t-3.512-.712M2.05 7.3q-.275-.275-.275-.7t.275-.7L4.9 3.05q.275-.275.7-.275t.7.275t.275.7t-.275.7L3.45 7.3q-.275.275-.7.275t-.7-.275m19.9 0q-.275.275-.7.275t-.7-.275L17.7 4.45q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l2.85 2.85q.275.275.275.7t-.275.7M12 20q2.925 0 4.963-2.037T19 13t-2.037-4.962T12 6T7.038 8.038T5 13t2.038 4.963T12 20","minus":"M6 13q-.425 0-.712-.288T5 12t.288-.712T6 11h12q.425 0 .713.288T19 12t-.288.713T18 13z","upload":"M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20zm5-12.15L9.125 9.725q-.3.3-.712.288T7.7 9.7q-.275-.3-.288-.7t.288-.7l3.6-3.6q.15-.15.325-.212T12 4.425t.375.063t.325.212l3.6 3.6q.3.3.288.7t-.288.7q-.3.3-.712.313t-.713-.288L13 7.85V15q0 .425-.288.713T12 16t-.712-.288T11 15z","folder":"M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h5.175q.4 0 .763.15t.637.425L12 6h9q.425 0 .713.288T22 7t-.288.713T21 8h-9.825l-2-2H4v12l1.975-6.575q.2-.65.738-1.037T7.9 10h12.9q1.025 0 1.613.813t.312 1.762l-1.8 6q-.2.65-.737 1.038T19 20zm2.1-2H19l1.8-6H7.9zM4 11.45V6zM6.1 18l1.8-6z","repeat":"m6.85 19l.85.85q.3.3.288.7t-.288.7q-.3.3-.712.313t-.713-.288L3.7 18.7q-.15-.15-.213-.325T3.426 18t.063-.375t.212-.325l2.575-2.575q.3-.3.713-.287t.712.312q.275.3.288.7t-.288.7l-.85.85H17v-3q0-.425.288-.712T18 13t.713.288T19 14v3q0 .825-.587 1.413T17 19zm10.3-12H7v3q0 .425-.288.713T6 11t-.712-.288T5 10V7q0-.825.588-1.412T7 5h10.15l-.85-.85q-.3-.3-.288-.7t.288-.7q.3-.3.712-.312t.713.287L20.3 5.3q.15.15.213.325t.062.375t-.062.375t-.213.325l-2.575 2.575q-.3.3-.712.288T16.3 9.25q-.275-.3-.288-.7t.288-.7z"};
const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${paths[name]||paths.journal}"/></svg>`;
const ib=(name,label,action,extra='')=>`<button class="icon-button" title="${e(label)}" aria-label="${e(label)}" data-action="${action}" ${extra}>${icon(name)}</button>`;
const plural=(count,one,many)=>`${count} ${count===1?one:many}`;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let state, tab='active',board='All',query='',editing=null, composing=false, wrapDate=localDay(), toastTimer, saveWrapTimer;
let draft={text:'',checklist:false,items:[],board:'General',color:'yellow',dueDate:'',repeat:'none',bindApp:false};
let noteTucked=false, expanded=false, collapseTimer;
let boardMemory={scroll:0,query:''}, linkDraft='', linkError='';
let lastCount=null, lastBoardSignature='', lastItemsDone=null;
const wrapSelections=new Map();
let cardSize='portrait';

function localDay(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function isSnoozed(n){return n.status==='active'&&Number.isFinite(Date.parse(n.snoozedUntil))&&Date.parse(n.snoozedUntil)>Date.now();}
function wakeTime(value){return new Date(value).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});}
function dateLabel(value){return new Date(value).toLocaleDateString(undefined,{month:'short',day:'numeric'});}
function toast(message,action){const el=$('#toast');el.textContent=message;el.classList.toggle('has-action',Boolean(action));if(action){const button=document.createElement('button');button.textContent=action.label;button.addEventListener('click',()=>{hideToast();action.run();});el.append(' ',button);}el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(hideToast,action?6000:3200);}
function hideToast(){clearTimeout(toastTimer);const el=$('#toast');if(!el)return;el.classList.remove('visible');el.querySelector('button')?.setAttribute('tabindex','-1');}
async function act(type,payload={}){const result=await api.action(type,payload);if(!result.ok){toast(result.error);throw new Error(result.error);}return result.value;}

// Shared-element transitions: everything morphs from where it came from.
let vtActive=false,vtToken=0;
function transition(update,kind='morph'){
  const root=document.documentElement;
  if(!document.startViewTransition||reduceMotion.matches||document.visibilityState!=='visible')return Promise.resolve().then(update);
  const token=++vtToken;root.dataset.vt=kind;vtActive=true;
  const vt=document.startViewTransition(update);
  // Safety net: a transition must never hold the page hostage. Every motion here ends well under 1.5 s.
  const watchdog=setTimeout(()=>{try{vt.skipTransition();}catch{}},1500);
  vt.finished.catch(()=>{}).finally(()=>{clearTimeout(watchdog);if(token!==vtToken)return;vtActive=false;delete root.dataset.vt;delete root.dataset.sheet;delete root.dataset.editMorph;});
  return vt.updateCallbackDone;
}
function spring(element,keyframes,options){if(!element||reduceMotion.matches)return Promise.resolve();return element.animate(keyframes,{duration:350,easing:getComputedStyle(document.documentElement).getPropertyValue('--spring-bouncy').trim()||'ease-out',...options}).finished.catch(()=>{});}

function header(title,back=false){return `<header class="window-header"><div class="brand">${back?ib('back','Back to board','board'):'<span class="brand-mark">'+logoMark('hdr')+'</span>'}<span>${e(title)}</span></div><div class="window-controls">${view==='board'?ib('settings','Settings','settings'):''}${ib('minus','Minimize','minimize')}${ib('close','Close to tray','hide')}</div></header>`;}
function nav(){return `<nav class="bottom-nav" aria-label="Tools"><button data-action="wrap" aria-label="Daily Wrap">${icon('journal')}<span>Daily Wrap</span></button><button data-action="links" aria-label="Saved links">${icon('link')}<span>Links</span></button><button data-action="undo" aria-label="Undo" ${state.runtime.canUndo?'':'aria-disabled="true" disabled'}>${icon('undo')}<span>Undo</span></button>${composing&&!editing?'<span class="fab-slot"></span>':`<button class="fab" data-action="new">${icon('plus',22)}<span>Stick</span></button>`}</nav>`;}
let renderedView=null;
function render(){
  if(!state)return;
  const same=renderedView===view, active=document.activeElement;
  const focusSelector=active?.dataset?.board?`[data-board="${active.dataset.board}"]`:active?.dataset?.tab?`[data-tab="${active.dataset.tab}"]`:active?.dataset?.mood?`[data-mood="${active.dataset.mood}"]`:active?.dataset?.action&&active.dataset.id?`[data-action="${active.dataset.action}"][data-id="${CSS.escape(active.dataset.id)}"]`:null;
  const keep=same?{scroll:$('.board-main,.page-main')?.scrollTop,chips:$('.board-filters')?.scrollLeft,focus:active?.id,selector:focusSelector,start:active?.selectionStart,end:active?.selectionEnd}:null;
  document.body.dataset.view=view;if(view==='note')renderNote();else if(view==='wrap')renderWrap();else if(view==='settings')renderSettings();else if(view==='links')renderLinks();else renderBoard();
  renderedView=view;
  if(keep){const main=$('.board-main,.page-main');if(main&&keep.scroll)main.scrollTop=keep.scroll;const chips=$('.board-filters');if(chips&&keep.chips)chips.scrollLeft=keep.chips;
    if(!keep.focus&&keep.selector&&active!==document.body){document.querySelector(keep.selector)?.focus({preventScroll:true});}
    if(keep.focus&&keep.focus!=='search'){const el=document.getElementById(keep.focus);if(el&&el!==document.activeElement){el.focus({preventScroll:true});try{if(keep.start!=null)el.setSelectionRange(keep.start,keep.end);}catch{}}}}
}

// Daily Burn happens at midnight; the next time you open the board those notes are still there and burn in front of you.
function seenBurns(){try{return new Set(JSON.parse(localStorage.getItem('seenBurns')||'[]'));}catch{return new Set();}}
function markBurnsSeen(ids){try{const seen=seenBurns();ids.forEach(id=>seen.add(id));localStorage.setItem('seenBurns',JSON.stringify([...seen].slice(-500)));}catch{}}
function unseenBurns(){const seen=seenBurns();return state.notes.filter(n=>n.status==='ashes'&&n.burnedBy==='daily'&&!seen.has(n.id));}
let burnPlaying=false;
async function playBurns(){
  if(burnPlaying||view!=='board'||tab!=='active'||composing||document.querySelector('.splash'))return;
  const cards=[...document.querySelectorAll('.paper-card.burn-pending')];if(!cards.length)return;
  burnPlaying=true;const ids=cards.map(c=>c.dataset.note);
  if(reduceMotion.matches){markBurnsSeen(ids);}
  else{if(state.settings.sound)paperSound('burn');cards.forEach((card,i)=>{card.style.animationDelay=`${i*140}ms`;card.classList.add('burning');});
    await new Promise(r=>setTimeout(r,980+(cards.length-1)*140));markBurnsSeen(ids);}
  burnPlaying=false;await transition(render).catch(()=>{});
  toast(`${ids.length===1?'1 unfinished note':ids.length+' unfinished notes'} burned overnight.`,{label:'Open Ashes',run:()=>{hideToast();transition(()=>{tab='ashes';render();});}});
}
function visibleNotes(){return state.notes.filter(n=>n.status===tab&&(board==='All'||n.board===board)&&`${n.text} ${n.items.map(i=>i.text).join(' ')}`.toLowerCase().includes(query.toLowerCase()));}
function renderBoard(){
  const active=state.notes.filter(n=>n.status==='active');
  const pending=tab==='active'&&!query?unseenBurns().filter(n=>board==='All'||n.board===board):[];
  const visible=[...pending,...visibleNotes()];
  const count=active.filter(n=>!n.dueDate&&n.repeat==='none'&&!n.items.length).length;
  const now=new Date(), midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);const hours=Math.ceil((midnight-now)/3600000);
  const bump=lastCount!==null&&lastCount!==active.length;lastCount=active.length;
  const empty={active:['check','yellow','Nothing on the board yet.','Press Stick and write down one thing you want to get done today.'],done:['check','mint','Nothing crushed yet.','When you finish a note, crush it and it lands here.'],ashes:['flame','rose','Ashes is empty.','Notes you set aside land here, along with anything Daily Burn clears at midnight. You can revive any of them.']}[tab];
  $('#app').innerHTML=`${header('Real Sticky Note')}<div class="page" ${composing?'inert':''}><main class="board-main">
    ${state.runtime.warning?`<div class="notice">${e(state.runtime.warning)}</div>`:''}
    ${active.some(n=>n.ghost)?`<div class="notice ghost-recovery"><span>Clicks pass through ghost notes. Hold Alt to use them.</span><button class="tonal" data-action="release-ghosts">Turn off ghost mode</button></div>`:''}
    <div class="board-heading"><div><p class="eyebrow">${now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p><h1>Your day, on sticky notes<span class="heading-dot">.</span></h1></div><div class="count-badge ${bump?'bump':''} ${tab==='active'?'':'is-hidden'}" title="${plural(active.length,'unfinished note','unfinished notes')}" aria-label="${plural(active.length,'unfinished note','unfinished notes')}"><span>${active.length}</span></div></div>
    <div class="tabs" role="group" aria-label="Note status">${[['active','Today'],['done','Crushed'],['ashes','Ashes']].map(([id,label])=>`<button class="${tab===id?'selected':''}" aria-pressed="${tab===id}" data-tab="${id}">${tab===id?'<i class="tab-ind"></i>':''}<span class="label" style="view-transition-name:tab-${id}">${label}</span>${id==='ashes'&&state.notes.some(n=>n.status==='ashes')?'<i class="tab-dot" aria-hidden="true"></i>':''}</button>`).join('')}</div>
    <div class="board-filters" role="group" aria-label="Boards">${['All',...boards].map(b=>`<button data-board="${b}" aria-pressed="${board===b}" class="chip ${board===b?'selected':''}">${board===b?'<i class="chip-ind"></i>':''}<span class="label" ${board===b?`style="view-transition-name:chip-label"`:''}>${b}</span></button>`).join('')}</div>
    <label class="search-field">${icon('search',17)}<input id="search" type="search" aria-label="Search notes" placeholder="Search notes" value="${e(query)}"></label>
    <section class="notes-grid" aria-label="Notes">${visible.map(noteCard).join('')||(query?`<div class="empty-state quiet"><h2>No notes match “${e(query)}”.</h2><p>Try a different word.</p></div>`:`<div class="empty-state">${tab==='active'?`<div class="empty-logo">${logoMark('empty','')}</div>`:`<div class="empty-art ${empty[1]}">${icon(empty[0],30)}</div>`}<h2>${empty[2]}</h2><p>${empty[3]}</p></div>`)}</section>
    <div class="burn-status"><span class="local-dot" aria-hidden="true"></span><span>Saved on this PC only</span>${tab==='active'?`<span aria-hidden="true">·</span><span>${state.settings.dailyBurn?`${count===1?'1 note burns':count+' notes burn'} at midnight`:'Notes stay until you finish them'}</span>`:''}</div>
  </main>${nav()}</div>${composing?composer():''}`;
}
function noteCard(n){
  const done=n.items.filter(i=>i.done).length;
  const named=!(composing&&editing===n.id);
  const meta=n.items.length?`${done}/${n.items.length} done`:n.dueDate?dateLabel(n.dueDate+'T12:00:00'):'';
  const repeat=n.repeat!=='none'?`<span class="repeat-tag" title="Repeats ${n.repeat}">${icon('repeat',13)}${n.repeat}</span>`:'';
  const pending=n.status==='ashes'&&tab==='active', overnight=n.status==='ashes'&&n.burnedBy==='daily';
  return `<article class="paper-card ${e(n.color)} ${n.status==='active'||pending?'':'archived'} ${named?'':'editing-source'} ${pending?'burn-pending':''}" data-note="${e(n.id)}" style="view-transition-name:${named?'n-'+e(n.id):'none'}"><div class="paper-top"><span class="board-label ${overnight?'burned-tag':''}">${overnight?icon('flame',12)+' Burned overnight':e(n.board)}</span><span class="paper-indicators">${n.appBinding?icon('monitor',13):''}${n.private?icon('lock',13):''}${n.ghost?icon('ghost',13):''}</span></div><button class="card-content" data-action="${n.status==='active'?'edit':'noop'}" data-id="${n.id}" aria-label="${n.status==='active'?'Edit ':''}${e(n.text)}"><h2>${e(n.text)}</h2>${n.items.length?`<div class="check-preview">${n.items.slice(0,3).map(i=>`<div class="${i.done?'checked':''}"><span class="tiny-check">${i.done?icon('check',10):''}</span><span>${e(i.text)}</span></div>`).join('')}${n.items.length>3?`<span class="more-items">+${n.items.length-3} more</span>`:''}</div>`:''}</button>${isSnoozed(n)?`<button class="snooze-status" data-action="wake" data-id="${n.id}">Snoozed until ${e(wakeTime(n.snoozedUntil))} · Wake now</button>`:''}<div class="paper-bottom"><span class="paper-meta">${meta}${meta&&repeat?' · ':''}${repeat}</span><div class="card-actions">${pending?'':n.status==='active'?`${ib('pin',n.floating?'Show on desktop':'Float on desktop','float',`data-id="${n.id}"`)}${n.ghost?ib('ghost','Exit ghost mode','ghost',`data-id="${n.id}"`):''}${n.appBinding?ib('monitor','Unpin from '+n.appBinding.name,'unbind-note',`data-id="${n.id}"`):''}${n.items.length?'':ib('check','Crush note','complete',`data-id="${n.id}"`)}${ib('flame','Move to Ashes','archive',`data-id="${n.id}"`)}`:`<button class="tonal revive-button" data-action="restore" data-id="${n.id}">${icon('undo',14)} Revive</button>`}</div></div></article>`;
}
function composer(){
  const name=editing?'n-'+e(editing):'sheet';
  return `<div class="modal-backdrop" data-action="backdrop"><section class="composer" role="dialog" aria-modal="true" aria-labelledby="compose-title" style="view-transition-name:${name}"><div class="composer-heading"><h2 id="compose-title">${editing?'Edit note':'New note'}</h2>${ib('close',editing?'Cancel editing':'Cancel','cancel')}</div><div class="compose-paper ${draft.color}"><textarea id="note-title" aria-label="Note text" maxlength="10000" rows="1" placeholder="What do you need to remember?">${e(draft.text)}</textarea>${draft.checklist?`<textarea id="checklist-lines" aria-label="Checklist items, one per line" rows="4" placeholder="One item per line">${e(draft.items.map(i=>i.text||i).join('\n'))}</textarea><span class="paper-hint">One item per line. The note stays up until every box is ticked.</span>`:''}</div><div class="color-options" role="group" aria-label="Paper color">${colors.map(c=>`<button aria-label="${c} paper" aria-pressed="${draft.color===c}" class="color-dot ${c} ${draft.color===c?'selected':''}" data-color="${c}"></button>`).join('')}</div><div class="composer-options"><label class="select-field"><span>Board</span><select id="note-board">${boards.map(b=>`<option ${draft.board===b?'selected':''}>${b}</option>`).join('')}</select></label><label class="toggle-chip"><input class="check-box" id="is-checklist" type="checkbox" ${draft.checklist?'checked':''}>Checklist</label><label class="select-field"><span>Due date</span><input id="note-date" aria-label="Due date" type="date" value="${e(draft.dueDate)}"></label><label class="select-field"><span>Repeat</span><select id="note-repeat"><option value="none">Never</option><option value="daily" ${draft.repeat==='daily'?'selected':''}>Daily</option><option value="weekly" ${draft.repeat==='weekly'?'selected':''}>Weekly</option></select></label>${!editing&&state.runtime.foreground?`<label class="toggle-chip wide app-binding"><input class="check-box" id="bind-app" type="checkbox" ${draft.bindApp?'checked':''}>Pin to ${e(state.runtime.foreground.name)}</label>`:''}</div><button class="primary stick-button" data-action="save">${icon('pin',17)} ${editing?'Save changes':'Stick note'}</button><p class="composer-shortcut">Ctrl + Enter to ${editing?'save':'stick'} · Esc to cancel</p></section></div>`;
}
function readDraft(){if(!$('#note-title'))return;draft.text=$('#note-title').value;draft.items=($('#checklist-lines')?.value||'').split('\n').filter(t=>t.trim()).map((text,index)=>({text:text.trim(),done:draft.items[index]?.text===text.trim()?Boolean(draft.items[index]?.done):false,id:draft.items[index]?.id}));draft.board=$('#note-board').value;draft.dueDate=$('#note-date').value;draft.repeat=$('#note-repeat').value;draft.bindApp=Boolean($('#bind-app')?.checked);}
function openComposer(n){
  if(view!=='board'){view='board';}
  editing=n?.id||null;draft={text:n?.text||'',checklist:Boolean(n?.items.length),items:n?structuredClone(n.items):[],board:n?.board||(board==='All'?'General':board),color:n?.color||'yellow',dueDate:n?.dueDate||'',repeat:n?.repeat||'none',bindApp:false};
  hideToast();
  if(n)document.querySelector(`[data-note="${CSS.escape(n.id)}"]`)?.classList.add('morph-target','morph-source');else $('.fab')?.classList.add('morph-source');
  document.documentElement.dataset.sheet='open';if(n)document.documentElement.dataset.editMorph='1';
  transition(()=>{composing=true;render();},'sheet').then(()=>requestAnimationFrame(()=>{const t=$('#note-title');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}}));
}
function closeComposer(targetId){
  // Morph the sheet back into the card it came from (or the new card), else back into the button.
  const sheet=$('.composer');
  document.documentElement.dataset.sheet='close';if(editing)document.documentElement.dataset.editMorph='1';
  if(sheet&&targetId){const card=document.querySelector(`[data-note="${CSS.escape(targetId)}"]`);if(card)card.style.viewTransitionName='none';sheet.style.viewTransitionName='n-'+targetId;}
  return transition(()=>{composing=false;editing=null;render();if(targetId){const card=document.querySelector(`[data-note="${CSS.escape(targetId)}"]`);if(card){card.style.viewTransitionClass='card sheet';card.classList.add('morph-target');}}},'sheet');
}
function returnFocus(targetId){requestAnimationFrame(()=>{const card=targetId&&document.querySelector(`[data-note="${CSS.escape(targetId)}"] .card-content`);(card||$('.fab'))?.focus({preventScroll:true});});}
async function saveNote(){readDraft();const payload={...draft,items:draft.checklist?draft.items:[],dueDate:draft.dueDate||null};if(draft.checklist&&!payload.items.length){toast('Add at least one checklist item.');return;}const wasEditing=editing;const id=await act(editing?'update':'create',editing?{...payload,id:editing}:payload);await closeComposer(wasEditing||(typeof id==='string'?id:null)).catch(()=>{});returnFocus(wasEditing||id);toast(wasEditing?'Changes saved.':'Note stuck.');}

function renderNote(){
  const n=state.notes.find(n=>n.id===noteId);if(!n)return;
  const unfinished=n.items.filter(i=>!i.done).length, total=n.items.length;
  const justChecked=new Set(lastItemsDone?n.items.filter(i=>i.done&&lastItemsDone.get(i.id)===false).map(i=>i.id):[]);
  lastItemsDone=new Map(n.items.map(i=>[i.id,i.done]));
  document.body.classList.add('note-window');colors.forEach(c=>document.body.classList.toggle(c,c===n.color));
  const ring=total?(()=>{const c=2*Math.PI*9;return `<span class="progress-ring" aria-label="${plural(unfinished,'item','items')} left"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle class="track" cx="12" cy="12" r="9"/><circle class="value" cx="12" cy="12" r="9" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c*unfinished/total).toFixed(2)}"/></svg>${unfinished} left</span>`;})():'';
  const pinName=n.appBinding?n.appBinding.name:(state.runtime.foreground?.name||'last app');
  $('#app').innerHTML=`<article class="floating-paper ${n.color} ${n.appBinding&&state.settings.tuckAppNotes&&!expanded&&!isSnoozed(n)?'tucked':''}" id="floating-paper"><i class="note-tape" aria-hidden="true"></i><div class="note-drag"><span class="board-label">${e(n.board)}${n.appBinding?' · '+e(n.appBinding.name):''}</span><div class="note-control-group">${ib('edit','Edit note','edit-note')}${ib('lock',n.private?'Private: hidden from screen capture':'Hide from screen capture','private',`aria-pressed="${Boolean(n.private)}"`)}${ib('ghost',n.ghost?'Exit ghost mode':'Ghost mode: hold Alt to interact','ghost',`aria-pressed="${Boolean(n.ghost)}"`)}${ib('monitor',n.appBinding?'Unpin from '+pinName:'Pin to '+pinName,'bind-note',`aria-pressed="${Boolean(n.appBinding)}"`)}${ib('flame','Move to Ashes','archive')}</div></div><div class="floating-content"><h1>${e(n.text)}</h1>${total?`<div class="checklist">${n.items.map(i=>`<label class="check-item ${i.done?'checked':''} ${justChecked.has(i.id)?'just-checked':''}"><input class="check-box" type="checkbox" data-item="${e(i.id)}" ${i.done?'checked':''}><span>${e(i.text)}</span></label>`).join('')}</div>`:''}<div class="note-tags">${n.dueDate?`<span>Due ${dateLabel(n.dueDate+'T12:00:00')}</span>`:''}${n.repeat!=='none'?`<span>${icon('repeat',12)} ${n.repeat}</span>`:''}${n.private?`<span>${icon('lock',12)} Private</span>`:''}${n.ghost?`<span>${icon('ghost',12)} Ghost · hold Alt</span>`:''}${isSnoozed(n)?`<span class="snooze-tag">Snoozed until ${e(wakeTime(n.snoozedUntil))}</span>`:''}</div></div><footer class="floating-footer">${n.focus?`<div class="focus-running">${icon('timer',15)}<span id="countdown">${countdown(n.focus.endAt)}</span>${ib('close','Stop focus timer','stopFocus')}</div>`:`<label class="pill-select" title="Work on this note for a set time. A reminder appears when the timer ends.">${icon('timer',15)}<select id="focus-minutes" aria-label="Focus duration"><option value="">Focus</option><option value="15">15 min</option><option value="25">25 min</option><option value="50">50 min</option></select></label>`}${isSnoozed(n)?`<button class="tonal wake-button" data-action="wake">Wake now</button>`:`<label class="pill-select" title="Move behind your other windows, then return on top.">${icon('snooze',15)}<select id="snooze-minutes" aria-label="Snooze duration"><option value="">Snooze</option>${[5,15,30,60].map(m=>`<option value="${m}">${m===60?'1 hour':m+' min'}</option>`).join('')}</select></label>`}<div class="footer-end">${total?ring:`<button class="finish-button" data-action="complete">${icon('check',16)} Crush</button>`}</div></footer>${n.focus?.notified?`<div class="timer-done" role="status"><strong>Time's up. Finished?</strong><div>${!total?'<button class="primary" data-action="complete">Crush it</button>':''}<button class="tonal" data-action="extend">5 more min</button></div></div>`:''}</article>`;
  const shouldTuck=Boolean(n.appBinding&&state.settings.tuckAppNotes&&!expanded&&!isSnoozed(n));
  if(noteTucked!==shouldTuck){noteTucked=shouldTuck;act('tuck',{id:noteId,value:shouldTuck}).catch(()=>{});}
  if(n.status==='active'&&animating){animating=false;document.body.classList.remove('finishing','effect-crush','effect-toss','effect-shred','effect-ash');}
  if(n.status!=='active')animateFinish(n.status==='ashes'?'ash':state.settings.effect,false);
}
function countdown(end){const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
let animating=false;
function animateFinish(effect,sound){if(animating)return;animating=true;document.body.classList.add('finishing',`effect-${effect}`);if(sound)paperSound(effect);}
// Paper sounds are synthesised on demand (no audio files, nothing runs while idle).
function paperSound(effect){try{
  const context=new AudioContext(),rate=context.sampleRate,out=context.createGain();out.gain.value=0.9;out.connect(context.destination);
  const burst=(at,length,level,freq,q=0.9)=>{const buffer=context.createBuffer(1,Math.ceil(rate*length),rate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const t=i/data.length;data[i]=(Math.random()*2-1)*Math.pow(1-t,2.2)*(Math.random()<0.25?1:0.35);}const source=context.createBufferSource();source.buffer=buffer;const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;const gain=context.createGain();gain.gain.value=level;source.connect(filter);filter.connect(gain);gain.connect(out);source.start(context.currentTime+at);return source;};
  let last;
  if(effect==='crush'){
    // Crackles follow the animation: lift, three squeezes, then the final pinch.
    const beats=[[0.06,0.05,0.10,2600],[0.17,0.09,0.20,1900],[0.21,0.05,0.12,3200],[0.28,0.10,0.24,1500],[0.33,0.04,0.12,3600],[0.38,0.09,0.22,1700],[0.44,0.05,0.14,2900],[0.48,0.07,0.16,1200]];
    for(const [at,len,level,freq] of beats){last=burst(at+Math.random()*0.012,len,level,freq*(0.9+Math.random()*0.2),0.8);for(let k=0;k<3;k++)burst(at+0.008+Math.random()*len,0.012,level*0.6,4200+Math.random()*2000,1.5);}
  }else if(effect==='burn'){
    // A low hiss with sparse crackles, about as long as the burn.
    last=burst(0,1.5,0.07,700,0.4);for(let k=0;k<14;k++)burst(0.1+Math.random()*1.3,0.02+Math.random()*0.03,0.08+Math.random()*0.08,2200+Math.random()*2600,1.2);
  }else{last=burst(0,0.3,0.16,effect==='ash'?500:1800,0.5);}
  last.onended=()=>setTimeout(()=>context.close(),60);
}catch{}}

function renderWrap(){
  const w=state.wraps[wrapDate]||{};
  const completed=state.notes.filter(n=>n.status==='done'&&n.completedAt&&localDay(new Date(n.completedAt))===wrapDate);
  const dates=[...new Set([localDay(),wrapDate,...Object.keys(state.wraps)])].sort().reverse();
  const pretty=new Date(wrapDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  $('#app').innerHTML=`${header('Daily Wrap',true)}<div class="page"><main class="page-main wrap-main"><div class="page-heading"><p class="eyebrow">A small end-of-day ritual</p><h1>Look what you did.</h1></div><div class="date-row"><label class="menu-field date-field">${icon('journal',16)}<span>${wrapDate===localDay()?'Today · ':''}${e(pretty)}</span><input type="date" id="wrap-date" aria-label="Journal date" value="${wrapDate}"></label>${dates.length>1?`<label class="menu-field"><select id="wrap-history" aria-label="Saved days">${dates.map(d=>`<option value="${d}" ${d===wrapDate?'selected':''}>${d===localDay()?'Today':new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}</option>`).join('')}</select></label>`:''}</div><div class="wrap-stats"><div class="stat-tile"><strong>${completed.length}</strong><span>${completed.length===1?'note crushed':'notes crushed'}</span></div><div class="stat-tile"><strong>${w.focusMinutes||0}</strong><span>focus minutes</span></div></div><label class="field paper-field yellow"><span>Your journal</span><textarea id="wrap-journal" rows="4" placeholder="How did today go?">${e(w.journal)}</textarea></label><div class="paper-pair"><label class="field paper-field mint"><span>Win of the day</span><input id="wrap-win" placeholder="One thing that went well" value="${e(w.win)}"></label><label class="field paper-field blue"><span>Tomorrow's one thing</span><input id="wrap-tomorrow" placeholder="First thing to do tomorrow" value="${e(w.tomorrow)}"></label></div><div class="mood-row" role="group" aria-label="Today felt"><span>Today felt</span>${['Great','Good','Okay','Tough'].map(m=>`<button data-mood="${m}" aria-pressed="${w.mood===m}" class="chip ${w.mood===m?'selected':''}">${w.mood===m?'<i class="chip-ind mood-ind"></i>':''}<span class="label" ${w.mood===m?'style="view-transition-name:mood-label"':''}>${m}</span></button>`).join('')}<span class="autosave" id="save-status">Saved</span></div><h2 class="section-title">Crushed today</h2><p class="section-help">Untick anything private before saving the card.</p><section class="completed-list">${completed.map(n=>`<label class="wrap-include"><input class="check-box" type="checkbox" data-include="${n.id}" ${(wrapSelections.get(wrapDate+':'+n.id)??!n.private)?'checked':''}><span>${e(n.text)}</span></label>`).join('')||'<p class="muted">Notes you crush today show up here.</p>'}</section><div class="wrap-actions"><label class="menu-field"><select id="card-size" aria-label="Card size"><option value="portrait" ${cardSize==='portrait'?'selected':''}>Portrait · 1080 × 1350</option><option value="wide" ${cardSize==='wide'?'selected':''}>Wide · 1200 × 630</option></select></label><button class="primary" data-action="save-card">${icon('download',16)} Save as image</button></div><button class="tonal wide-button" data-action="stick-tomorrow">${icon('pin',16)} Put tomorrow's one thing on the board</button></main></div>`;
}
function wrapFields(){return{date:wrapDate,journal:$('#wrap-journal').value,win:$('#wrap-win').value,tomorrow:$('#wrap-tomorrow').value};}
async function saveWrap(){clearTimeout(saveWrapTimer);if(!$('#wrap-journal'))return;const payload=wrapFields();await act('wrap',payload);if($('#save-status'))$('#save-status').textContent='Saved';}
// The shareable Daily Wrap card uses the same paper system as the app: logo, pastel sheets, tape and handwriting.
async function saveCard(){
  const selected=[...document.querySelectorAll('[data-include]:checked')].map(input=>state.notes.find(n=>n.id===input.dataset.include)).filter(Boolean);
  const wide=$('#card-size').value==='wide';await saveWrap();
  const width=wide?1200:1080,height=wide?630:1350,w=state.wraps[wrapDate]||{};
  const crushed=state.notes.filter(n=>n.status==='done'&&n.completedAt&&localDay(new Date(n.completedAt))===wrapDate).length;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');
  const INK='#26281f',MUTED='#5c6055',PAPER_INK='rgba(38,40,31,.74)',UI='"Segoe UI Variable Display","Segoe UI",sans-serif',HAND='"Segoe Print","Ink Free",cursive';
  ctx.fillStyle='#f6f3ec';ctx.fillRect(0,0,width,height);
  const logo=await new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(splashMark.replace('<svg ','<svg width="256" height="256" '));});
  const paper=(x,y,w2,h2,color,rot=0)=>{ctx.save();ctx.translate(x+w2/2,y+h2/2);ctx.rotate(rot*Math.PI/180);ctx.shadowColor='rgba(38,40,31,.12)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-w2/2,-h2/2,w2,h2,34);ctx.fill();ctx.shadowColor='transparent';
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.save();ctx.rotate(-3*Math.PI/180);ctx.beginPath();ctx.roundRect(-44,-h2/2-12,88,26,6);ctx.fill();ctx.restore();ctx.restore();};
  const text=(value,x,y,font,color,max)=>{ctx.font=font;ctx.fillStyle=color;ctx.fillText(max?clipText(ctx,value,max):value,x,y);};
  const pad=70;
  if(logo)ctx.drawImage(logo,pad-14,wide?34:44,108,108);
  text('Real Sticky Note',pad+104,wide?96:106,`700 28px ${UI}`,INK);
  text(new Date(wrapDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),pad+104,wide?130:140,`500 22px ${UI}`,MUTED);
  const left=wide?560:width-pad*2;let y=wide?220:250;
  text('A day, well spent.',pad,y,`700 ${wide?54:66}px ${UI}`,INK);y+=wide?52:64;
  text([plural(crushed,'note crushed','notes crushed'),`${w.focusMinutes||0} focus minutes`,w.mood].filter(Boolean).join('  ·  '),pad,y,`600 24px ${UI}`,MUTED,left);y+=wide?34:50;
  const rows=selected.slice(0,wide?4:6);
  if(rows.length){const boxH=30+rows.length*54;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(pad,y,left,boxH,28);ctx.fill();let ry=y+52;
    for(const n of rows){ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(pad+26,ry-24,30,30,10);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(pad+33,ry-9);ctx.lineTo(pad+39,ry-3);ctx.lineTo(pad+50,ry-16);ctx.stroke();text(n.text,pad+74,ry,`500 26px ${UI}`,INK,left-110);ry+=54;}y+=boxH+40;}
  const sheets=[[w.win,'The win','#cbeccd',-1.5],[w.tomorrow,'Tomorrow','#c9e1f7',1.5]].filter(([v])=>v);
  sheets.forEach(([value,label,color,rot],i)=>{const sx=wide?pad+left+40:pad,sw=wide?width-sx-pad:left,sh=wide?200:190,sy=wide?150+i*(sh+30):Math.min(y,height-120-(sheets.length-i)*(sh+34));
    paper(sx,sy,sw,sh,color,rot);text(label,sx+32,sy+58,`700 20px ${UI}`,PAPER_INK);text(value,sx+32,sy+118,`34px ${HAND}`,INK,sw-64);if(!wide)y=sy+sh+34;});
  text('Made with Real Sticky Note',pad,height-(wide?30:46),`500 18px ${UI}`,MUTED);
  const file=await act('saveCard',{png:canvas.toDataURL('image/png')});if(file)toast('Daily Wrap image saved.');
}
function clipText(ctx,text,max){let value=text;while(ctx.measureText(value).width>max&&value.length)value=value.slice(0,-1);return value===text?value:value+'…';}

function renderLinks(){const links=state.links.filter(l=>`${l.url} ${l.title}`.toLowerCase().includes(query.toLowerCase()));$('#app').innerHTML=`${header('Saved links',true)}<div class="page"><main class="page-main"><div class="page-heading"><p class="eyebrow">Your reading shelf</p><h1>Read it when you're ready.</h1><p class="lede">Links you save stay here, even if their note burns.</p></div><form id="link-form" class="link-add ${linkError?'has-error':''}"><label class="search-field">${icon('link',17)}<input id="link-url" aria-label="Link URL" type="url" placeholder="Paste a link to save" required value="${e(linkDraft)}" ${linkError?'aria-invalid="true" aria-describedby="link-error"':''}></label><button class="primary" type="submit">${icon('plus',16)} Save link</button></form>${linkError?`<p class="field-error" id="link-error" role="alert">${e(linkError)}</p>`:''}${state.links.length>3?`<label class="search-field">${icon('search',17)}<input id="search" type="search" aria-label="Search links" placeholder="Search links" value="${e(query)}"></label>`:''}<section class="links-list">${links.map((l,i)=>`<article class="saved-link" style="view-transition-name:l-${e(l.id)}"><div class="link-tile ${colors[i%colors.length]}">${icon('link',18)}</div><div class="link-text"><button data-action="open-link" data-url="${e(l.url)}" title="Open in your browser">${e(l.title)}</button><p>${e(l.url)}</p><small>Saved ${dateLabel(l.createdAt)}</small></div>${ib('copy','Copy link','copy-link',`data-url="${e(l.url)}"`)}</article>`).join('')||`<div class="empty-state"><div class="empty-art blue">${icon('link',30)}</div><h2>No saved links yet.</h2><p>Paste a link above to keep it for later. You can also turn on “Catch copied links” in Settings.</p></div>`}</section></main></div>`;}
function toggle(key,title,help){return `<label class="setting-row"><span><strong>${title}</strong>${help?`<small>${help}</small>`:''}</span><input class="switch" type="checkbox" data-setting="${key}" ${state.settings[key]?'checked':''}></label>`;}
function renderSettings(){const s=state.settings;$('#app').innerHTML=`${header('Settings',true)}<div class="page"><main class="page-main settings-main"><div class="page-heading"><p class="eyebrow">Preferences</p><h1>Make yourself at home.</h1></div>
<h2 class="group-label">On your desktop</h2><section class="settings-group">${toggle('launchAtLogin','Start with Windows','Your floating notes return when you sign in.')}${toggle('hideAll','Hide floating notes','They stay saved. Turn this off to bring them back.')}${toggle('tuckAppNotes','Fold app-pinned notes into tabs','Point at a tab to open its note.')}<label class="setting-row"><span><strong>Ghost opacity</strong><small>How see-through ghost notes are. Hold Alt to use one; Ctrl + Alt + G turns ghost mode off.</small></span><input class="slider" data-setting="ghostOpacity" aria-label="Ghost opacity" type="range" min="0.25" max="0.95" step="0.05" value="${s.ghostOpacity}" style="--val:${((s.ghostOpacity-0.25)/0.7*100).toFixed(1)}%"><output class="slider-value" for="ghost-opacity">${Math.round(s.ghostOpacity*100)}%</output></label></section>
<h2 class="group-label">Finishing feels good</h2><section class="settings-group"><label class="setting-row"><span><strong>Completion effect</strong><small>How a note leaves when you crush it.</small></span><span class="menu-field"><select data-setting="effect" aria-label="Completion effect">${['crush','toss','shred','ash'].map(x=>`<option value="${x}" ${s.effect===x?'selected':''}>${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}</select></span></label>${toggle('sound','Paper sounds','A soft crumple or crackle when a note is crushed or burns.')}${toggle('dailyBurn','Daily Burn at midnight','Unfinished plain notes from earlier days burn at midnight and wait in Ashes. Checklists, dated and repeating notes never burn.')}</section>
<h2 class="group-label">Privacy</h2><section class="settings-group">${toggle('protectCapture','Hide notes from screen capture','Asks Windows to keep notes out of screenshots and shares.')}${toggle('autoPrivacy','Hide notes while your mic is on','Uses the Windows mic indicator. No audio is read.')}${toggle('linkCatcher','Catch copied links','Web links you copy become notes. Nothing is downloaded.')}</section><p class="setting-footnote">Some capture apps ignore Windows protection. Test your setup before relying on it.</p>
<h2 class="group-label">Your daily rhythm</h2><section class="settings-group">${toggle('dailyPrompts','Morning plan and evening wrap','Opens your board in the morning and Daily Wrap in the evening.')}<div class="time-settings ${s.dailyPrompts?'':'is-off'}" ${s.dailyPrompts?'':'aria-disabled="true"'}><label class="select-field"><span>Morning</span><input type="time" data-setting="morningTime" value="${e(s.morningTime)}"></label><label class="select-field"><span>Evening</span><input type="time" data-setting="eveningTime" value="${e(s.eveningTime)}"></label></div></section>
<h2 class="group-label">Your data stays yours</h2><section class="settings-group"><div class="data-buttons"><button data-action="export">${icon('download',15)} Export backup</button><button data-action="import">${icon('upload',15)} Import backup</button><button data-action="dataFolder">${icon('folder',15)} Open data folder</button></div></section><p class="setting-footnote">Import adds new notes, links and journal days. Existing entries stay as they are.</p>
<h2 class="group-label">Keyboard shortcuts</h2>${Object.values(state.runtime.shortcuts).some(ok=>!ok)?'<p class="setting-footnote">A shortcut marked “In use elsewhere” is taken by another app. Close that app and restart Real Sticky Note, or use the tray icon instead.</p>':''}<section class="settings-group">${Object.entries(state.runtime.shortcuts).map(([key,ok])=>`<div class="shortcut-row"><span>${key.includes('Alt')?'Turn off ghost mode':key.endsWith('T')?'Quick capture':'Show or hide the board'}${ok?'':'<span class="status-pill" title="Another app already uses this shortcut">In use elsewhere</span>'}</span><kbd>${e(key.replaceAll('Control','Ctrl').replaceAll('+',' + '))}</kbd></div>`).join('')}</section>${state.runtime.observerError?`<p class="notice">Windows observer unavailable. App pinning and Alt interaction may not work. Release ghosts with Ctrl + Alt + G or the tray menu.</p>`:''}
<p class="about-text">Real Sticky Note 0.2.0 · Made for Windows<br>Your notes stay on this PC. There’s no account, and nothing is tracked.</p></main></div>`;}

// Navigation: pages push in from the right and pop back the way they came.
async function navigate(next){
  if(next===view||!['board','wrap','links','settings'].includes(next))return;
  if(view==='wrap')await saveWrap().catch(()=>{});
  hideToast();
  const kind=next==='board'?'pop':'push';
  if(view==='board')boardMemory={scroll:$('.board-main')?.scrollTop||0,query};
  await transition(()=>{view=next;query=next==='board'?boardMemory.query:'';if(next!=='board'){composing=false;editing=null;}render();const main=$('.page-main,.board-main');if(main)main.scrollTop=next==='board'?boardMemory.scroll:0;},kind);
}
let appAnimation;
function leaveWindow(){if(reduceMotion.matches)return;appAnimation?.cancel();appAnimation=$('#app').animate([{scale:1,opacity:1},{scale:0.96,opacity:0}],{duration:150,easing:'cubic-bezier(0.3,0,0.8,0.15)',fill:'forwards'});}
function enterWindow(){appAnimation?.cancel();if(reduceMotion.matches)return;appAnimation=$('#app').animate([{scale:0.94,translate:'0 14px',opacity:0},{scale:1,translate:'0 0',opacity:1}],{duration:420,easing:getComputedStyle(document.documentElement).getPropertyValue('--spring-bouncy').trim()});}

document.addEventListener('click',async event=>{
  const dateField=event.target.closest('.date-field');if(dateField){try{dateField.querySelector('input').showPicker();}catch{}return;}
  const target=event.target.closest('button,[data-action="backdrop"]');if(!target)return;
  if(target.dataset.action==='backdrop'){if(event.target===target){const from=editing;closeComposer(editing).catch(()=>{}).then(()=>returnFocus(from));}return;}
  try{
    if(target.dataset.board){if(board===target.dataset.board)return;transition(()=>{board=target.dataset.board;render();});return;}
    if(target.dataset.tab){if(tab===target.dataset.tab)return;if(target.dataset.tab==='ashes')hideToast();transition(()=>{tab=target.dataset.tab;render();});return;}
    if(target.dataset.color){readDraft();draft.color=target.dataset.color;$('.compose-paper').className=`compose-paper ${draft.color}`;document.querySelectorAll('.color-dot').forEach(dot=>{const on=dot.dataset.color===draft.color;dot.classList.toggle('selected',on);dot.setAttribute('aria-pressed',on);});return;}
    if(target.dataset.mood){await saveWrap();await transition(()=>act('wrap',{date:wrapDate,mood:target.dataset.mood}).then(render));return;}
    const action=target.dataset.action,id=target.dataset.id||noteId;
    switch(action){
      case 'new':openComposer();break;
      case 'edit':openComposer(state.notes.find(n=>n.id===id));break;
      case 'release-ghosts':await act('releaseGhosts');toast('Ghost mode is off.');break;
      case 'unbind-note':await act('bind',{id,clear:true});break;
      case 'wake':await act('wake',{id});break;
      case 'bind-note':await act('bind',{id,clear:Boolean(state.notes.find(n=>n.id===id)?.appBinding)});break;
      case 'edit-note':await act('page',{view:'board',command:{type:'edit',id:noteId}});break;
      case 'save':await saveNote();break;
      case 'cancel':{const from=editing;await closeComposer(editing).catch(()=>{});returnFocus(from);break;}
      case 'board':case 'settings':case 'wrap':case 'links':if(view==='note')await act('page',{view:action});else await navigate(action);break;
      case 'hide':if(view==='wrap')await saveWrap();await act('hide');break;
      case 'minimize':await act('minimize');break;
      case 'float':await act('float',{id,value:true});break;
      case 'complete':case 'archive':case 'restore':case 'private':case 'ghost':case 'stopFocus':{
        const card=view==='board'&&id?document.querySelector(`[data-note="${CSS.escape(id)}"]`):null;
        const note=state.notes.find(n=>n.id===id);
        if(card&&action==='complete'&&!reduceMotion.matches){if(state.settings.sound&&!note?.floating)paperSound('crush');card.style.viewTransitionName='none';card.classList.add('crumpling');await new Promise(r=>setTimeout(r,520));}
        else if(card&&['archive','restore'].includes(action))await spring(card,[{scale:1},{scale:action==='restore'?1.04:0.94}],{duration:140,easing:'cubic-bezier(0.2,0,0,1)'});
        await transition(()=>act(action,{id}).then(()=>{render();}));
        if(view!=='note')toast(action==='restore'?'Note revived.':action==='archive'?'Moved to Ashes. You can revive it.':action==='complete'?'Crushed. Nice one.':action==='private'?(note?.private?'Visible to screen capture again.':'Hidden from screen capture.'):action==='ghost'?(note?.ghost?'Ghost mode is off.':'Ghost mode is on. Hold Alt to use the note.'):'Focus timer stopped.');break;}
      case 'extend':await act('focus',{id,minutes:5});break;
      case 'undo':await transition(()=>act('undo').then(()=>render()));toast('Last change undone.');break;
      case 'save-card':await saveCard();break;
      case 'stick-tomorrow':await saveWrap();await act('tomorrow',{text:$('#wrap-tomorrow').value});toast('Tomorrow’s note is on the board.');break;
      case 'copy-link':await act('copy',{text:target.dataset.url});toast('Link copied.');break;
      case 'open-link':await act('open',{url:target.dataset.url});break;
      case 'export':{const file=await act('export');if(file)toast('Backup saved.');break;}
      case 'import':await act('import');toast('Backup imported.');break;
      case 'dataFolder':await act('dataFolder');break;
    }
  }catch{/* act shows an actionable error. */}
});
document.addEventListener('input',event=>{
  if(event.target.id==='link-url'){linkDraft=event.target.value;if(linkError){linkError='';$('#link-form')?.classList.remove('has-error');$('#link-error')?.remove();}}
  if(event.target.classList?.contains('slider')){const out=event.target.parentElement.querySelector('.slider-value');if(out)out.textContent=`${Math.round(event.target.value*100)}%`;}
  if(event.target.classList?.contains('slider'))event.target.style.setProperty('--val',`${((event.target.value-event.target.min)/(event.target.max-event.target.min)*100).toFixed(1)}%`);
  if(event.target.id==='search'){query=event.target.value;const start=event.target.selectionStart;render();$('#search').focus();$('#search').setSelectionRange?.(start,start);}
  if(event.target.id?.startsWith('wrap-')&&event.target.id!=='wrap-date'&&event.target.id!=='wrap-history'){if($('#save-status'))$('#save-status').textContent='Saving…';clearTimeout(saveWrapTimer);saveWrapTimer=setTimeout(()=>saveWrap().catch(()=>{}),400);}
});
document.addEventListener('change',async event=>{const input=event.target;try{
  if(input.dataset.include)wrapSelections.set(wrapDate+':'+input.dataset.include,input.checked);
  if(input.id==='card-size')cardSize=input.value;
  if(input.id==='is-checklist'){readDraft();draft.checklist=input.checked;transition(()=>{render();$('#is-checklist')?.focus();});}
  if(input.dataset.item)await act('check',{id:noteId,itemId:input.dataset.item,done:input.checked});
  if(input.id==='snooze-minutes'&&input.value){const paper=$('#floating-paper');if(paper&&!reduceMotion.matches)await paper.animate([{opacity:1,scale:1},{opacity:0.3,scale:0.94}],{duration:180,easing:'cubic-bezier(0.3,0,0.8,0.15)'}).finished;await act('snooze',{id:noteId,minutes:Number(input.value)});}
  if(input.id==='focus-minutes'&&input.value)await act('focus',{id:noteId,minutes:Number(input.value)});
  if(input.dataset.setting)await act('settings',{[input.dataset.setting]:input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value});
  if(input.id==='wrap-date'||input.id==='wrap-history'){const next=input.value;await saveWrap();transition(()=>{wrapDate=next;render();});}
}catch{}});
document.addEventListener('submit',async event=>{event.preventDefault();if(event.target.id==='link-form'){const url=$('#link-url').value;linkDraft=url;
  const result=await api.action('saveLink',{url});
  if(!result.ok){linkError=result.error;render();const input=$('#link-url');input?.focus();input?.select();return;}
  linkDraft='';linkError='';await transition(()=>render()).catch(()=>{});toast('Link saved.');}});
document.addEventListener('keydown',event=>{
  if(event.key==='Tab'&&composing){const candidates=[...document.querySelectorAll('.composer button,.composer input,.composer select,.composer textarea')].filter(el=>!el.disabled&&el.offsetParent!==null);const first=candidates[0],last=candidates[candidates.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  if(event.key==='Escape'){if(composing){const from=editing;closeComposer(editing).catch(()=>{}).then(()=>returnFocus(from));}else if(view!=='board'&&view!=='note')navigate('board');else if(view==='board')act('hide').catch(()=>{});}
  if(event.ctrlKey&&event.key==='Enter'&&composing){event.preventDefault();saveNote().catch(()=>{});}
  if(event.ctrlKey&&event.key.toLowerCase()==='z'&&!['INPUT','TEXTAREA'].includes(event.target.tagName)){event.preventDefault();act('undo').catch(()=>{});}
});
function setExpanded(value){
  clearTimeout(collapseTimer);
  const n=state?.notes.find(n=>n.id===noteId);
  if(view!=='note'||!n?.appBinding||!state.settings.tuckAppNotes||isSnoozed(n))return;
  expanded=value;noteTucked=!value;$('#floating-paper')?.classList.toggle('tucked',!value);
  act('tuck',{id:noteId,value:!value}).catch(()=>{});
}
document.addEventListener('mouseover',event=>{if(view==='note'&&event.target.closest('.floating-paper')){clearTimeout(collapseTimer);if(!expanded)setExpanded(true);}});
document.addEventListener('mouseout',event=>{if(view==='note'&&!event.relatedTarget){clearTimeout(collapseTimer);collapseTimer=setTimeout(()=>setExpanded(false),220);}});
function boardSignature(next){return next.notes.filter(n=>n.status===tab).map(n=>n.id+n.status).join('|');}
api.subscribe(next=>{
  const active=document.activeElement;
  const prev=state;
  // Avoid replacing an editor while a save broadcast arrives from this window.
  const editingWrap=view==='wrap'&&active?.id?.startsWith('wrap-')&&['INPUT','TEXTAREA'].includes(active.tagName);
  const editingDraft=composing&&active?.closest?.('.composer');
  const noteUnchanged=view==='note'&&JSON.stringify(prev?.notes.find(n=>n.id===noteId))===JSON.stringify(next.notes.find(n=>n.id===noteId))&&prev?.settings.tuckAppNotes===next.settings.tuckAppNotes;
  state=next;
  const editingSetting=view==='settings'&&active?.matches?.('[data-setting]');
  if(editingWrap||editingDraft||noteUnchanged||editingSetting)return;
  if(composing)readDraft();
  const signature=boardSignature(next);
  if(view==='board'&&prev&&signature!==lastBoardSignature&&!composing&&!vtActive){lastBoardSignature=signature;transition(render);}
  else{lastBoardSignature=signature;render();}
});
const queuedCommands=[];
function handleCommand(command){
  if(!state){queuedCommands.push(command);return;}
  if(command.type==='navigate'){if(composing&&command.view==='board')return;navigate(command.view);}
  if(command.type==='enter'){enterWindow();if(!document.querySelector('.splash'))setTimeout(playBurns,700);}
  if(command.type==='leave')leaveWindow();
  if(command.type==='new'){if(view!=='board'){view='board';render();}openComposer();}
  if(command.type==='edit'){if(view!=='board'){view='board';render();}openComposer(state.notes.find(n=>n.id===command.id));}
  if(command.type==='finish')animateFinish(command.effect,command.sound);
}
api.onCommand(handleCommand);
setInterval(()=>{if(view==='note'){const n=state?.notes.find(n=>n.id===noteId);if(n?.focus&&$('#countdown'))$('#countdown').textContent=countdown(n.focus.endAt);}},1000);
state=await api.snapshot();lastBoardSignature=boardSignature(state);render();queuedCommands.splice(0).forEach(handleCommand);
// Cold start: the logo's cards fly in, the check draws, then the board takes over. Never blocks input.
if(view==='board'&&!reduceMotion.matches){const splash=document.createElement('div');splash.className='splash';splash.setAttribute('aria-hidden','true');splash.innerHTML=`${splashMark}<strong>Real Sticky Note</strong>`;document.body.append(splash);document.body.classList.add('splashing');setTimeout(()=>{splash.classList.add('done');document.body.classList.remove('splashing');},1500);setTimeout(()=>{splash.remove();setTimeout(playBurns,250);},1860);}else if(view==='board')setTimeout(playBurns,600);
