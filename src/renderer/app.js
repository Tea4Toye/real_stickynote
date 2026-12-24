import {logoMark,splashMark} from './logo.js';
import {crumple,paperTexture} from './crumple.js';
const api=window.sticky;
const params=new URLSearchParams(location.search), noteId=params.get('id');
let view=params.get('view')||'board';
if(view==='note')document.body.classList.add('note-window');
const $=selector=>document.querySelector(selector);
const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const boards=['Focus','Work','Personal','Ideas','General','Reading'];
const colors=['yellow','rose','orange','mint','blue','lavender'];
// Material Symbols Rounded (Apache 2.0), via Iconify.
const paths={"plus":"M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z","close":"m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z","check":"m9.55 15.15l8.475-8.475q.3-.3.7-.3t.7.3t.3.713t-.3.712l-9.175 9.2q-.3.3-.7.3t-.7-.3L4.55 13q-.3-.3-.288-.712t.313-.713t.713-.3t.712.3z","pin":"M16 5v7l1.7 1.7q.15.15.225.338t.075.387V15q0 .425-.288.712T17 16h-4v5.85q0 .425-.288.713T12 22.85t-.712-.288T11 21.85V16H7q-.425 0-.712-.288T6 15v-.575q0-.2.075-.387T6.3 13.7L8 12V5q-.425 0-.712-.288T7 4t.288-.712T8 3h8q.425 0 .713.288T17 4t-.288.713T16 5m-7.15 9h6.3L14 12.85V5h-4v7.85zM12 14","settings":"M10.825 22q-.675 0-1.162-.45t-.588-1.1L8.85 18.8q-.325-.125-.612-.3t-.563-.375l-1.55.65q-.625.275-1.25.05t-.975-.8l-1.175-2.05q-.35-.575-.2-1.225t.675-1.075l1.325-1Q4.5 12.5 4.5 12.337v-.675q0-.162.025-.337l-1.325-1Q2.675 9.9 2.525 9.25t.2-1.225L3.9 5.975q.35-.575.975-.8t1.25.05l1.55.65q.275-.2.575-.375t.6-.3l.225-1.65q.1-.65.588-1.1T10.825 2h2.35q.675 0 1.163.45t.587 1.1l.225 1.65q.325.125.613.3t.562.375l1.55-.65q.625-.275 1.25-.05t.975.8l1.175 2.05q.35.575.2 1.225t-.675 1.075l-1.325 1q.025.175.025.338v.674q0 .163-.05.338l1.325 1q.525.425.675 1.075t-.2 1.225l-1.2 2.05q-.35.575-.975.8t-1.25-.05l-1.5-.65q-.275.2-.575.375t-.6.3l-.225 1.65q-.1.65-.587 1.1t-1.163.45zM11 20h1.975l.35-2.65q.775-.2 1.438-.587t1.212-.938l2.475 1.025l.975-1.7l-2.15-1.625q.125-.35.175-.737T17.5 12t-.05-.787t-.175-.738l2.15-1.625l-.975-1.7l-2.475 1.05q-.55-.575-1.212-.962t-1.438-.588L13 4h-1.975l-.35 2.65q-.775.2-1.437.588t-1.213.937L5.55 7.15l-.975 1.7l2.15 1.6q-.125.375-.175.75t-.05.8q0 .4.05.775t.175.75l-2.15 1.625l.975 1.7l2.475-1.05q.55.575 1.213.963t1.437.587zm1.05-4.5q1.45 0 2.475-1.025T15.55 12t-1.025-2.475T12.05 8.5q-1.475 0-2.487 1.025T8.55 12t1.013 2.475T12.05 15.5M12 12","flame":"M6.325 19.675Q4 17.35 4 14q0-2.825 1.675-5.425t4.6-4.55q.55-.375 1.138-.038T12 5v1.3q0 .85.588 1.425t1.437.575q.425 0 .813-.188t.687-.537q.2-.25.513-.312t.587.137Q18.2 8.525 19.1 10.275T20 14q0 3.35-2.325 5.675T12 22t-5.675-2.325M6 14q0 1.3.525 2.463t1.5 2.037Q8 18.375 8 18.275v-.225q0-.8.3-1.5t.875-1.275L12 12.5l2.825 2.775q.575.575.875 1.275t.3 1.5v.225q0 .1-.025.225q.975-.875 1.5-2.037T18 14q0-1.25-.462-2.363T16.2 9.65q-.5.325-1.05.488t-1.125.162q-1.55 0-2.688-1.025T10.026 6.75q-1.95 1.65-2.988 3.513T6 14m6 1.3l-1.425 1.4q-.275.275-.425.625t-.15.725q0 .8.587 1.375T12 20t1.412-.575T14 18.05q0-.4-.15-.737t-.425-.613z","search":"M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14","back":"m9.55 12l7.35 7.35q.375.375.363.875t-.388.875t-.875.375t-.875-.375l-7.7-7.675q-.3-.3-.45-.675t-.15-.75t.15-.75t.45-.675l7.7-7.7q.375-.375.888-.363t.887.388t.375.875t-.375.875z","timer":"M10 3q-.425 0-.712-.288T9 2t.288-.712T10 1h4q.425 0 .713.288T15 2t-.288.713T14 3zm2.713 10.713Q13 13.425 13 13V9q0-.425-.288-.712T12 8t-.712.288T11 9v4q0 .425.288.713T12 14t.713-.288m-4.2 7.576q-1.638-.713-2.863-1.938t-1.937-2.863T3 13t.713-3.488T5.65 6.65t2.863-1.937T12 4q1.55 0 2.975.5t2.675 1.45l.7-.7q.275-.275.7-.275t.7.275t.275.7t-.275.7l-.7.7Q20 8.6 20.5 10.025T21 13q0 1.85-.713 3.488T18.35 19.35t-2.863 1.938T12 22t-3.488-.712m8.438-3.338Q19 15.9 19 13t-2.05-4.95T12 6T7.05 8.05T5 13t2.05 4.95T12 20t4.95-2.05M12 13","link":"M7 17q-2.075 0-3.537-1.463T2 12t1.463-3.537T7 7h3q.425 0 .713.288T11 8t-.288.713T10 9H7q-1.25 0-2.125.875T4 12t.875 2.125T7 15h3q.425 0 .713.288T11 16t-.288.713T10 17zm2-4q-.425 0-.712-.288T8 12t.288-.712T9 11h6q.425 0 .713.288T16 12t-.288.713T15 13zm5 4q-.425 0-.712-.288T13 16t.288-.712T14 15h3q1.25 0 2.125-.875T20 12t-.875-2.125T17 9h-3q-.425 0-.712-.288T13 8t.288-.712T14 7h3q2.075 0 3.538 1.463T22 12t-1.463 3.538T17 17z","journal":"M11.463 19.475q-.263-.075-.488-.2q-1.025-.625-2.15-.95T6.5 18q-1.05 0-2.063.275T2.5 19.05q-.525.275-1.012-.025T1 18.15V6.1q0-.275.138-.525T1.55 5.2q1.15-.6 2.4-.9T6.5 4q1.45 0 2.838.375T12 5.5v12.1q1.275-.8 2.675-1.2T17.5 16q.9 0 1.763.15T21 16.6v-12q.375.125.738.263t.712.337q.275.125.413.375T23 6.1v12.05q0 .575-.487.875t-1.013.025q-.925-.5-1.937-.775T17.5 18q-1.2 0-2.325.325t-2.15.95q-.225.125-.488.2T12 19.55t-.537-.075m3.362-5.225q-.25.225-.537.088T14 13.875V5.7q0-.1.038-.188t.112-.162l4-4q.25-.25.55-.125t.3.475v8.575q0 .125-.05.213t-.125.162zM10 16.625v-9.9q-.825-.35-1.713-.537T6.5 6q-.925 0-1.8.175T3 6.7v9.925q.875-.325 1.738-.475T6.5 16t1.763.15t1.737.475m0 0v-9.9z","lock":"M6 22q-.825 0-1.412-.587T4 20V10q0-.825.588-1.412T6 8h1V6q0-2.075 1.463-3.537T12 1t3.538 1.463T17 6v2h1q.825 0 1.413.588T20 10v10q0 .825-.587 1.413T18 22zm0-2h12V10H6zm7.413-3.588Q14 15.826 14 15t-.587-1.412T12 13t-1.412.588T10 15t.588 1.413T12 17t1.413-.587M9 8h6V6q0-1.25-.875-2.125T12 3t-2.125.875T9 6zM6 20V10z","ghost":"M6.338 18.7Q4 16.4 4 13.1q0-1.625.625-3.037T6.35 7.55l4.6-4.525q.225-.2.5-.312T12 2.6t.55.113t.5.312l4.6 4.525q1.1 1.1 1.725 2.513T20 13.1q0 3.3-2.337 5.6T12 21t-5.663-2.3M6.05 14H17.9q.3-1.8-.337-3.075T16.25 9L12 4.8L7.75 9q-.675.65-1.325 1.925T6.05 14","edit":"M5 19h1.425L16.2 9.225L14.775 7.8L5 17.575zm-1 2q-.425 0-.712-.288T3 20v-2.425q0-.4.15-.763t.425-.637L16.2 3.575q.3-.275.663-.425t.762-.15t.775.15t.65.45L20.425 5q.3.275.437.65T21 6.4q0 .4-.138.763t-.437.662l-12.6 12.6q-.275.275-.638.425t-.762.15zM19 6.4L17.6 5zm-3.525 2.125l-.7-.725L16.2 9.225z","archive":"M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zM17 6H7v13h10zm-6.287 10.713Q11 16.425 11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17t.713-.288m4 0Q15 16.426 15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17t.713-.288M7 6v13z","undo":"M8 19q-.425 0-.712-.288T7 18t.288-.712T8 17h6.1q1.575 0 2.738-1T18 13.5T16.838 11T14.1 10H7.8l1.9 1.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275L4.7 9.7q-.15-.15-.213-.325T4.426 9t.063-.375T4.7 8.3l3.6-3.6q.275-.275.7-.275t.7.275t.275.7t-.275.7L7.8 8h6.3q2.425 0 4.163 1.575T20 13.5t-1.737 3.925T14.1 19z","monitor":"M10 19v-2H4q-.825 0-1.412-.587T2 15V5q0-.825.588-1.412T4 3h16q.825 0 1.413.588T22 5v10q0 .825-.587 1.413T20 17h-6v2h1q.425 0 .713.288T16 20t-.288.713T15 21H9q-.425 0-.712-.288T8 20t.288-.712T9 19zm-6-4h16V5H4zm0 0V5z","copy":"M9 18q-.825 0-1.412-.587T7 16V4q0-.825.588-1.412T9 2h9q.825 0 1.413.588T20 4v12q0 .825-.587 1.413T18 18zm0-2h9V4H9zm-4 6q-.825 0-1.412-.587T3 20V7q0-.425.288-.712T4 6t.713.288T5 7v13h10q.425 0 .713.288T16 21t-.288.713T15 22zm4-6V4z","download":"M11.625 15.513q-.175-.063-.325-.213l-3.6-3.6q-.3-.3-.288-.7t.288-.7q.3-.3.713-.312t.712.287L11 12.15V5q0-.425.288-.712T12 4t.713.288T13 5v7.15l1.875-1.875q.3-.3.713-.288t.712.313q.275.3.288.7t-.288.7l-3.6 3.6q-.15.15-.325.213t-.375.062t-.375-.062M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20z","snooze":"m11.7 14.15l2.675-3q.025-.025.125-.35v-.4q0-.325-.212-.537t-.538-.213h-3.5q-.325 0-.537.213T9.5 10.4t.213.538t.537.212h2.1L9.625 14.2q-.025.025-.125.35v.35q0 .325.213.538t.537.212h3.5q.325 0 .538-.213t.212-.537t-.213-.537t-.537-.213zm-3.212 7.138q-1.638-.713-2.85-1.925t-1.925-2.85T3 13t.713-3.512t1.924-2.85t2.85-1.925T12 4t3.513.713t2.85 1.925t1.925 2.85T21 13t-.712 3.513t-1.925 2.85t-2.85 1.925T12 22t-3.512-.712M2.05 7.3q-.275-.275-.275-.7t.275-.7L4.9 3.05q.275-.275.7-.275t.7.275t.275.7t-.275.7L3.45 7.3q-.275.275-.7.275t-.7-.275m19.9 0q-.275.275-.7.275t-.7-.275L17.7 4.45q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l2.85 2.85q.275.275.275.7t-.275.7M12 20q2.925 0 4.963-2.037T19 13t-2.037-4.962T12 6T7.038 8.038T5 13t2.038 4.963T12 20","coffee":"M4 21q-.425 0-.712-.288T3 20t.288-.712T4 19h14q.425 0 .713.288T19 20t-.288.713T18 21zm4-4q-1.65 0-2.825-1.175T4 13V5q0-.825.588-1.412T6 3h12.5q1.45 0 2.475 1.025T22 6.5t-1.025 2.475T18.5 10H18v3q0 1.65-1.175 2.825T14 17zm0-2h6q.825 0 1.413-.587T16 13V5H6v8q0 .825.588 1.413T8 15m10-7h.5q.625 0 1.063-.437T20 6.5t-.437-1.062T18.5 5H18zM8 15H6h10z","minus":"M6 13q-.425 0-.712-.288T5 12t.288-.712T6 11h12q.425 0 .713.288T19 12t-.288.713T18 13z","upload":"M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20zm5-12.15L9.125 9.725q-.3.3-.712.288T7.7 9.7q-.275-.3-.288-.7t.288-.7l3.6-3.6q.15-.15.325-.212T12 4.425t.375.063t.325.212l3.6 3.6q.3.3.288.7t-.288.7q-.3.3-.712.313t-.713-.288L13 7.85V15q0 .425-.288.713T12 16t-.712-.288T11 15z","folder":"M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h5.175q.4 0 .763.15t.637.425L12 6h9q.425 0 .713.288T22 7t-.288.713T21 8h-9.825l-2-2H4v12l1.975-6.575q.2-.65.738-1.037T7.9 10h12.9q1.025 0 1.613.813t.312 1.762l-1.8 6q-.2.65-.737 1.038T19 20zm2.1-2H19l1.8-6H7.9zM4 11.45V6zM6.1 18l1.8-6z","repeat":"m6.85 19l.85.85q.3.3.288.7t-.288.7q-.3.3-.712.313t-.713-.288L3.7 18.7q-.15-.15-.213-.325T3.426 18t.063-.375t.212-.325l2.575-2.575q.3-.3.713-.287t.712.312q.275.3.288.7t-.288.7l-.85.85H17v-3q0-.425.288-.712T18 13t.713.288T19 14v3q0 .825-.587 1.413T17 19zm10.3-12H7v3q0 .425-.288.713T6 11t-.712-.288T5 10V7q0-.825.588-1.412T7 5h10.15l-.85-.85q-.3-.3-.288-.7t.288-.7q.3-.3.712-.312t.713.287L20.3 5.3q.15.15.213.325t.062.375t-.062.375t-.213.325l-2.575 2.575q-.3.3-.712.288T16.3 9.25q-.275-.3-.288-.7t.288-.7z"};
const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${paths[name]||paths.journal}"/></svg>`;
const ib=(name,label,action,extra='')=>`<button class="icon-button" title="${e(label)}" aria-label="${e(label)}" data-action="${action}" ${extra}>${icon(name)}</button>`;
// Our own dropdowns and date picker: rounded paper sheets in the app's style, never the Windows menus.
const pickers=new Map();
const chevron='<svg class="picker-chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 14.6 7.7 10.3q-.3-.3-.3-.7t.3-.7t.7-.3t.7.3l2.9 2.9l2.9-2.9q.3-.3.7-.3t.7.3t.3.7t-.3.7L12.7 14.6q-.3.3-.7.3t-.7-.3"/></svg>';
const prettyDate=(key,opts={weekday:'short',month:'short',day:'numeric'})=>new Date(key+'T12:00:00').toLocaleDateString(undefined,opts);
function picker(id,{label,value,options,onChange,className='',prefix=''}){
  pickers.set(id,{kind:'list',options,onChange});
  const current=options.find(o=>o.value===value)||{label:value};
  return `<button type="button" class="picker ${className}" id="${id}" data-picker="${id}" data-value="${e(value)}" aria-haspopup="listbox" aria-expanded="false" aria-label="${e(label)}">${prefix}<span class="picker-value">${e(current.label)}</span>${chevron}</button>`;
}
function datePicker(id,{label,value,onChange,className='',clearable=false,empty='No date',prefix='',format}){
  pickers.set(id,{kind:'date',onChange,clearable});
  return `<button type="button" class="picker ${className}" id="${id}" data-picker="${id}" data-value="${e(value||'')}" aria-haspopup="dialog" aria-expanded="false" aria-label="${e(label)}">${prefix}<span class="picker-value">${value?e(format?format(value):prettyDate(value)):empty}</span>${chevron}</button>`;
}
let openPicker=null;
function closePicker(refocus=true){
  if(!openPicker)return;const {button,menu}=openPicker;openPicker=null;
  button.setAttribute('aria-expanded','false');button.classList.remove('open');
  if(reduceMotion.matches)menu.remove();else{menu.classList.add('closing');setTimeout(()=>menu.remove(),130);}
  if(refocus&&button.isConnected)button.focus({preventScroll:true});
}
function placePicker(){
  if(!openPicker)return;const {button,menu}=openPicker;const r=button.getBoundingClientRect(),gap=6,margin=12;
  const width=menu.classList.contains('date')?Math.max(272,r.width):menu.classList.contains('searchable')?Math.max(290,r.width):Math.max(r.width,170);menu.style.width=`${Math.min(width,innerWidth-margin*2)}px`;
  menu.style.maxHeight='';const h=menu.offsetHeight,below=innerHeight-r.bottom-margin,above=r.top-margin;
  const up=h>below&&above>below;const max=Math.min(menu.classList.contains('searchable')?420:Infinity,Math.max(120,(up?above:below)-gap));menu.style.maxHeight=`${max}px`;
  const left=Math.min(Math.max(margin,r.left),innerWidth-margin-menu.offsetWidth);
  menu.style.left=`${left}px`;menu.style.top=up?`${Math.max(margin,r.top-gap-Math.min(h,max))}px`:`${r.bottom+gap}px`;
  menu.style.transformOrigin=`${Math.min(Math.max(16,r.left+r.width/2-left),menu.offsetWidth-16)}px ${up?'100%':'0'}`;
}
function listHTML(config,value){return config.options.map(o=>o.disabled?`<div class="picker-option muted" aria-disabled="true"><span>${e(o.label)}</span></div>`:`<button type="button" role="option" class="picker-option ${o.value===value?'selected':''}" aria-selected="${o.value===value}" data-pick="${e(o.value)}">${o.icon!==undefined?appIconHTML(o):''}<span>${e(o.label)}</span>${o.value===value?icon('check',16):''}</button>`).join('');}
function calendarHTML(config,value,month){
  const today=localDay(),first=new Date(month+'-01T12:00:00'),start=new Date(first);
  let firstDay=0;try{firstDay=(new Intl.Locale(navigator.language).getWeekInfo?.().firstDay??7)%7;}catch{}
  start.setDate(1-((first.getDay()-firstDay+7)%7));
  const names=[...Array(7)].map((_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d.toLocaleDateString(undefined,{weekday:'narrow'});});
  const prev=new Date(first);prev.setMonth(prev.getMonth()-1);const next=new Date(first);next.setMonth(next.getMonth()+1);
  const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
  let days='';for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const key=localDay(d);if(i>=35&&d.getMonth()!==first.getMonth())break;
    days+=`<button type="button" class="day ${d.getMonth()!==first.getMonth()?'outside':''} ${key===today?'today':''} ${key===value?'selected':''}" data-pick="${key}" aria-label="${e(prettyDate(key,{weekday:'long',month:'long',day:'numeric'}))}" ${key===value?'aria-current="date"':''}>${d.getDate()}</button>`;}
  return `<div class="cal-head"><button type="button" class="icon-button" data-month="${localDay(prev).slice(0,7)}" aria-label="Previous month">${icon('back',16)}</button><strong>${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</strong><button type="button" class="icon-button flip" data-month="${localDay(next).slice(0,7)}" aria-label="Next month">${icon('back',16)}</button></div><div class="cal-grid" role="grid">${names.map(n=>`<span class="cal-dow" aria-hidden="true">${n}</span>`).join('')}${days}</div><div class="cal-quick"><button type="button" class="chip" data-pick="${today}">Today</button><button type="button" class="chip" data-pick="${localDay(tomorrow)}">Tomorrow</button>${config.clearable?'<button type="button" class="chip" data-pick="">No date</button>':''}</div>`;
}
function showPicker(button){
  const config=pickers.get(button.dataset.picker);if(!config)return;
  if(openPicker?.button===button){closePicker();return;}closePicker(false);
  const menu=document.createElement('div');const value=button.dataset.value;
  menu.className=`picker-menu ${config.kind} ${config.searchable?'searchable':''}`;menu.setAttribute('role',config.kind==='date'||config.searchable?'dialog':'listbox');menu.setAttribute('aria-label',button.getAttribute('aria-label'));
  // A long list (every installed app) gets a search box on top; typing filters the options below it.
  menu.innerHTML=config.kind==='date'?calendarHTML(config,value,(value||localDay()).slice(0,7))
    :config.searchable?`<label class="picker-search">${icon('search',16)}<input type="text" placeholder="${e(config.searchLabel||'Search')}" aria-label="${e(config.searchLabel||'Search')}" autocomplete="off" spellcheck="false"></label><div class="picker-options" role="listbox" aria-label="${e(button.getAttribute('aria-label'))}">${listHTML(config,value)}</div>`
    :listHTML(config,value);
  document.body.append(menu);openPicker={button,menu,config};
  button.setAttribute('aria-expanded','true');button.classList.add('open');placePicker();
  config.onOpen?.();
  if(config.searchable){menu.querySelector('.picker-search input').focus({preventScroll:true});menu.querySelector('.selected')?.scrollIntoView({block:'nearest'});return;}
  (menu.querySelector('.selected')||menu.querySelector('.today')||menu.querySelector('[data-pick]'))?.focus({preventScroll:true});
  menu.querySelector('.selected')?.scrollIntoView({block:'nearest'});
}
function filterPicker(menu,text){
  const query=text.trim().toLowerCase();let shown=0;
  for(const option of menu.querySelectorAll('.picker-options [data-pick], .picker-options .muted')){const hit=!query||option.textContent.toLowerCase().includes(query);option.hidden=!hit;if(hit)shown++;}
  menu.querySelector('.picker-empty')?.remove();
  if(!shown)menu.querySelector('.picker-options').insertAdjacentHTML('beforeend',`<p class="picker-empty">No apps called “${e(text.trim())}”.</p>`);
}
document.addEventListener('input',event=>{if(openPicker&&event.target.closest('.picker-search')){filterPicker(openPicker.menu,event.target.value);openPicker.menu.querySelector('.picker-options').scrollTop=0;}});
function pickerClick(event){
  const {button,menu,config}=openPicker;
  const month=event.target.closest('[data-month]');if(month){menu.innerHTML=calendarHTML(config,button.dataset.value,month.dataset.month);placePicker();menu.querySelector(`[data-month="${month.dataset.month}"]`)?.focus();return;}
  const pick=event.target.closest('[data-pick]');if(!pick)return;
  const value=pick.dataset.pick;closePicker();
  if(value===button.dataset.value)return;
  button.dataset.value=value;
  const label=config.kind==='date'?(value?prettyDate(value):'No date'):config.options.find(o=>o.value===value)?.label;
  const out=button.querySelector('.picker-value');if(out&&label!==undefined&&!button.dataset.keepLabel)out.textContent=label;
  Promise.resolve(config.onChange?.(value)).catch(()=>{});
}
function pickerKey(event){
  const {menu}=openPicker;
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closePicker();return true;}
  if(event.key==='Tab'){closePicker(false);return false;}
  const items=[...menu.querySelectorAll(menu.classList.contains('date')?'.day':'[data-pick]:not([hidden])')],i=items.indexOf(document.activeElement);
  const search=menu.querySelector('.picker-search input');
  if(search){
    // In the search box: arrows step into the list, Enter picks the first match. In the list: typing searches.
    if(document.activeElement===search){
      if(event.key==='ArrowDown'){event.preventDefault();items[0]?.focus();return true;}
      if(event.key==='Enter'){event.preventDefault();items[0]?.click();return true;}
      return false;
    }
    if(event.key==='ArrowUp'&&i===0){event.preventDefault();search.focus();return true;}
    if(event.key.length===1&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&event.key!==' '){search.focus();return false;}
    if(event.key==='Backspace'){search.focus();return false;}
  }
  const step={ArrowDown:menu.classList.contains('date')?7:1,ArrowUp:menu.classList.contains('date')?-7:-1,ArrowRight:1,ArrowLeft:-1}[event.key];
  if(step!==undefined&&(menu.classList.contains('date')||['ArrowDown','ArrowUp'].includes(event.key))){event.preventDefault();items[Math.min(items.length-1,Math.max(0,(i<0?0:i+step)))]?.focus();return true;}
  if(event.key==='Home'||event.key==='End'){event.preventDefault();items[event.key==='Home'?0:items.length-1]?.focus();return true;}
  return false;
}
// After a re-render, keep an open picker attached to the new copy of its button.
function reattachPicker(){if(!openPicker)return;if(openPicker.button.isConnected)return;const next=document.getElementById(openPicker.button.id);if(!next){closePicker(false);return;}openPicker.button=next;next.setAttribute('aria-expanded','true');next.classList.add('open');openPicker.config=pickers.get(next.dataset.picker)||openPicker.config;placePicker();}
addEventListener('resize',()=>closePicker(false));
const timeOptions=value=>{const list=[];for(let m=0;m<1440;m+=30)list.push(`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`);if(value&&!list.includes(value))list.push(value);return list.sort().map(v=>({value:v,label:new Date(`2000-01-01T${v}:00`).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}));};

const plural=(count,one,many)=>`${count} ${count===1?one:many}`;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let state, tab='active',board='All',query='',editing=null, composing=false, wrapDate=localDay(), toastTimer, saveWrapTimer;
let draft={text:'',checklist:false,items:[],board:'General',color:'yellow',dueDate:'',repeat:'none',app:''};
let noteTucked=false, expanded=false, collapseTimer, noteMenu=null;
let boardMemory={scroll:0,query:''}, linkDraft='', linkError='';
let lastCount=null, lastBoardSignature='', lastItemsDone=null;
const wrapSelections=new Map();
let cardSize='portrait';

function localDay(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function isSnoozed(n){return n.status==='active'&&Number.isFinite(Date.parse(n.snoozedUntil))&&Date.parse(n.snoozedUntil)>Date.now();}
function wakeTime(value){return new Date(value).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});}
function snoozeLabel(n){const until=new Date(n.snoozedUntil);return localDay(until)===localDay()?`Snoozed until ${wakeTime(n.snoozedUntil)}`:`Shows on screen ${until.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}`;}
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
  vt.ready.catch(()=>{});
  vt.finished.catch(()=>{}).finally(()=>{clearTimeout(watchdog);if(token!==vtToken)return;vtActive=false;delete root.dataset.vt;delete root.dataset.sheet;delete root.dataset.editMorph;});
  return vt.updateCallbackDone;
}
function spring(element,keyframes,options){if(!element||reduceMotion.matches)return Promise.resolve();return element.animate(keyframes,{duration:350,easing:getComputedStyle(document.documentElement).getPropertyValue('--spring-bouncy').trim()||'ease-out',...options}).finished.catch(()=>{});}

function header(title,back=false){return `<header class="window-header"><div class="brand">${back?ib('back','Back to board','board'):'<span class="brand-mark">'+logoMark('hdr')+'</span>'}<span>${e(title)}</span></div><div class="window-controls">${view==='board'?ib('settings','Settings','settings'):''}${ib('minus','Minimize','minimize')}${ib('close','Close to tray','hide')}</div></header>`;}
function nav(){return `<nav class="bottom-nav" aria-label="Tools"><button data-action="wrap" aria-label="Daily Wrap">${icon('journal')}<span>Daily Wrap</span></button><button data-action="links" aria-label="Saved links">${icon('link')}<span>Links</span></button><button data-action="undo" aria-label="Undo" ${state.runtime.canUndo?'':'aria-disabled="true" disabled'}>${icon('undo')}<span>Undo</span></button>${composing&&!editing?'<span class="fab-slot"></span>':`<button class="fab" data-action="new">${icon('plus',22)}<span>Stick</span></button>`}</nav>`;}
// Tabs and chip rows have one highlight each, drawn under the buttons, that slides from the old choice to the new one.
// (It used to be a view-transition layer, which painted over the labels it passed and left ghost text behind.)
const segmentRows='.tabs, .board-filters, .mood-row, .size-chips';
const segmentKey=row=>row.className.split(' ')[0]+'|'+(row.getAttribute('aria-label')||'');
const boxOf=el=>({left:el.offsetLeft,top:el.offsetTop,width:el.offsetWidth,height:el.offsetHeight});
const px=b=>({left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
function captureSegments(){const found=new Map();document.querySelectorAll(segmentRows).forEach(row=>{const ind=row.querySelector(':scope > .seg-ind');if(ind)found.set(segmentKey(row),boxOf(ind));});return found;}
// The mirror copies the row's layout as it is now (grid columns are resolved to pixels), so it is synced on every resize.
function syncSegment(row,ind,box){
  const cs=getComputedStyle(row),mirror=ind.firstElementChild;
  Object.assign(ind.style,px(box));
  Object.assign(mirror.style,{display:cs.display,flexWrap:cs.flexWrap,gap:cs.gap,alignItems:cs.alignItems,gridTemplateColumns:cs.gridTemplateColumns,padding:cs.padding,width:row.clientWidth+'px',height:row.clientHeight+'px',left:-box.left+'px',top:-box.top+'px'});
  row.segmentSize=row.clientWidth+'x'+row.clientHeight;
}
// When the window is resized the chips can rewrap, so the highlight is lined up again with its chip (no animation).
// A ResizeObserver also reports once when it starts observing; that report changes nothing and must not end the slide.
const segmentResize=new ResizeObserver(entries=>{for(const {target:row} of entries){
  if(row.segmentSize===row.clientWidth+'x'+row.clientHeight)continue;
  const ind=row.querySelector(':scope > .seg-ind'),selected=row.querySelector(':scope > .selected');if(!ind||!selected)continue;
  ind.getAnimations({subtree:true}).forEach(a=>a.cancel());syncSegment(row,ind,boxOf(selected));
}});
function placeSegments(previous){
  document.querySelectorAll(segmentRows).forEach(row=>{
    const selected=row.querySelector(':scope > .selected');if(!selected)return;
    const ind=document.createElement('i');ind.className='seg-ind '+(row.classList.contains('tabs')?'tab-ind':'chip-ind');ind.setAttribute('aria-hidden','true');
    // The pill sits on top of the row and carries its own copy of the row's labels in the selected colours, lined up
    // with the real ones. As it slides, the labels inside it stay readable and the ones it leaves show through.
    const mirror=document.createElement('div');mirror.className='seg-mirror';mirror.inert=true;
    for(const child of row.children)if(!child.classList.contains('seg-ind')){const copy=child.cloneNode(true);for(const el of [copy,...copy.querySelectorAll('*')])for(const {name} of [...el.attributes])if(name==='id'||name.startsWith('data-')||name.startsWith('aria-')||name==='style')el.removeAttribute(name);mirror.append(copy);}
    ind.append(mirror);row.prepend(ind);
    const box=boxOf(selected),at=b=>({left:-b.left+'px',top:-b.top+'px'});syncSegment(row,ind,box);segmentResize.observe(row);
    const from=previous.get(segmentKey(row));
    if(!from||reduceMotion.matches||(from.left===box.left&&from.top===box.top&&from.width===box.width))return;
    if(from.top!==box.top){
      // Jumping to another wrapped row of chips: the pill opens out from its centre in place instead of cutting diagonally
      // across the labels. It stays opaque while it opens, so its label never shows doubled over the real one.
      ind.animate([{clipPath:'inset(0 50% round 12px)'},{clipPath:'inset(0 0 round 12px)'}],{duration:260,easing:'cubic-bezier(0.2,0,0,1)'});return;
    }
    // A smooth spring without overshoot, so the pill never swings past the ends of the track.
    const timing={duration:380,easing:getComputedStyle(document.documentElement).getPropertyValue('--spring-smooth').trim()||'ease-out'};
    ind.animate([px(from),px(box)],timing);mirror.animate([at(from),at(box)],timing);
  });
}


let renderedView=null;
function render(){
  if(!state)return;
  const same=renderedView===view, active=document.activeElement;
  const focusSelector=active?.dataset?.board?`[data-board="${active.dataset.board}"]`:active?.dataset?.size?`[data-size="${active.dataset.size}"]`:active?.dataset?.tab?`[data-tab="${active.dataset.tab}"]`:active?.dataset?.mood?`[data-mood="${active.dataset.mood}"]`:active?.dataset?.action&&active.dataset.id?`[data-action="${active.dataset.action}"][data-id="${CSS.escape(active.dataset.id)}"]`:null;
  const keep=same?{scroll:$('.board-main,.page-main')?.scrollTop,chips:$('.board-filters')?.scrollLeft,focus:active?.id,selector:focusSelector,start:active?.selectionStart,end:active?.selectionEnd}:null;
  const segments=captureSegments();
  document.body.dataset.view=view;if(view==='note')renderNote();else if(view==='wrap')renderWrap();else if(view==='settings')renderSettings();else if(view==='links')renderLinks();else renderBoard();
  renderedView=view;reattachPicker();placeSegments(segments);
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
  if(view==='board')toast(`${ids.length===1?'1 unfinished note':ids.length+' unfinished notes'} burned overnight.`,{label:'Open Ashes',run:()=>{hideToast();transition(()=>{tab='ashes';render();},'tab');}});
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
    <div class="tabs" role="group" aria-label="Note status">${[['active','Today'],['done','Crushed'],['ashes','Ashes']].map(([id,label])=>`<button class="${tab===id?'selected':''}" aria-pressed="${tab===id}" data-tab="${id}"><span class="label">${label}</span>${id==='ashes'&&state.notes.some(n=>n.status==='ashes')?'<i class="tab-dot" aria-hidden="true"></i>':''}</button>`).join('')}</div>
    <div class="board-filters" role="group" aria-label="Boards">${['All',...boards].map(b=>`<button data-board="${b}" aria-pressed="${board===b}" class="chip ${board===b?'selected':''}"><span class="label">${b}</span></button>`).join('')}</div>
    <label class="search-field">${icon('search',17)}<input id="search" type="search" aria-label="Search notes" placeholder="Search notes" value="${e(query)}"></label>
    <section class="notes-grid" aria-label="Notes">${visible.map(noteCard).join('')||(query?`<div class="empty-state quiet"><h2>No notes match “${e(query)}”.</h2><p>Try a different word.</p></div>`:`<div class="empty-state">${tab==='active'?`<div class="empty-logo">${logoMark('empty','')}</div>`:`<div class="empty-art ${empty[1]}">${icon(empty[0],30)}</div>`}<h2>${empty[2]}</h2><p>${empty[3]}</p></div>`)}</section>
    ${tab==='active'&&!query&&supportDue()?supportAsk():''}
    <div class="burn-status"><span class="local-dot" aria-hidden="true"></span><span>Saved on this PC only</span>${tab==='active'?`<span aria-hidden="true">·</span><span>${state.settings.dailyBurn?`${count===1?'1 note burns':count+' notes burn'} at midnight`:'Notes stay until you finish them'}</span>`:''}<span class="foot-break" aria-hidden="true"></span><button class="support-link" data-action="support" title="Real Sticky Note is free. A tip on Ko-fi helps pay for updates.">${icon('coffee',13)}<span>Support the maker</span></button></div>
  </main>${nav()}</div>${composing?composer():''}`;
}
// Support: one note, once. It shows on the board (never on a floating note) after a week of use and five crushed
// notes. Either answer hides it for good; the coffee link in the board's foot line and Settings stays.
const SUPPORT_DAYS=7, SUPPORT_CRUSHED=5;
function supportDue(){
  const s=state.settings;if(s.supportAsked||!s.firstUsedAt)return false;
  const days=(Date.now()-Date.parse(s.firstUsedAt))/86400000;
  return days>=SUPPORT_DAYS&&state.notes.filter(n=>n.status==='done').length>=SUPPORT_CRUSHED;
}
function supportAsk(){
  const crushed=state.notes.filter(n=>n.status==='done').length;
  return `<aside class="support-ask yellow" aria-labelledby="support-ask-title"><span class="support-cup" aria-hidden="true">${icon('coffee',20)}</span><div class="support-copy"><strong id="support-ask-title">${crushed} notes crushed. Nice work.</strong><p>Real Sticky Note is free and made by one person. If it helps you, a coffee keeps it going.</p></div><div class="support-buttons"><button class="tonal" data-action="support-later">Not now</button><button class="primary" data-action="support-yes">${icon('coffee',15)} Buy a coffee</button></div></aside>`;
}
function noteCard(n){
  const done=n.items.filter(i=>i.done).length;
  const named=!(composing&&editing===n.id);
  const meta=n.items.length?`${done}/${n.items.length} done`:n.dueDate?dateLabel(n.dueDate+'T12:00:00'):'';
  const repeat=n.repeat!=='none'?`<span class="repeat-tag" title="Repeats ${n.repeat}">${icon('repeat',13)}${n.repeat}</span>`:'';
  const pending=n.status==='ashes'&&tab==='active', overnight=n.status==='ashes'&&n.burnedBy==='daily';
  return `<article class="paper-card ${e(n.color)} ${n.status==='active'||pending?'':'archived'} ${named?'':'editing-source'} ${pending?'burn-pending':''}" data-note="${e(n.id)}" style="view-transition-name:${named?'n-'+e(n.id):'none'}"><div class="paper-top"><span class="board-label ${overnight?'burned-tag':''}">${overnight?icon('flame',12)+' Burned overnight':e(n.board)}</span><span class="paper-indicators">${n.appBinding?icon('monitor',13):''}${n.private?icon('lock',13):''}${n.ghost?icon('ghost',13):''}</span></div><button class="card-content" data-action="${n.status==='active'?'edit':'noop'}" data-id="${n.id}" aria-label="${n.status==='active'?'Edit ':''}${e(n.text)}"><h2>${e(n.text)}</h2>${n.items.length?`<div class="check-preview">${n.items.slice(0,3).map(i=>`<div class="${i.done?'checked':''}"><span class="tiny-check">${i.done?icon('check',10):''}</span><span>${e(i.text)}</span></div>`).join('')}${n.items.length>3?`<span class="more-items">+${n.items.length-3} more</span>`:''}</div>`:''}</button>${isSnoozed(n)?`<button class="snooze-status" data-action="wake" data-id="${n.id}">${icon('snooze',13)} ${e(snoozeLabel(n))} · ${localDay(new Date(n.snoozedUntil))===localDay()?'Wake now':'Show now'}</button>`:''}<div class="paper-bottom"><span class="paper-meta">${meta}${meta&&repeat?' · ':''}${repeat}</span><div class="card-actions">${pending?'':n.status==='active'?`${ib('pin',n.floating?'Show on desktop':'Float on desktop','float',`data-id="${n.id}"`)}${n.ghost?ib('ghost','Exit ghost mode','ghost',`data-id="${n.id}"`):''}${cardPinButton(n)}${n.items.length?'':ib('check','Crush note','complete',`data-id="${n.id}"`)}${ib('flame','Move to Ashes','archive',`data-id="${n.id}"`)}`:`<button class="tonal revive-button" data-action="restore" data-id="${n.id}">${icon('undo',14)} Revive</button>`}</div></div></article>`;
}
function composer(){
  const name=editing?'n-'+e(editing):'sheet';
  return `<div class="modal-backdrop" data-action="backdrop"><section class="composer" role="dialog" aria-modal="true" aria-labelledby="compose-title" style="view-transition-name:${name}"><div class="composer-heading"><h2 id="compose-title">${editing?'Edit note':'New note'}</h2>${ib('close',editing?'Cancel editing':'Cancel','cancel')}</div><div class="compose-paper ${draft.color}"><textarea id="note-title" aria-label="Note text" maxlength="10000" rows="1" placeholder="What do you need to remember?">${e(draft.text)}</textarea>${draft.checklist?`<textarea id="checklist-lines" aria-label="Checklist items, one per line" rows="4" placeholder="One item per line">${e(draft.items.map(i=>i.text||i).join('\n'))}</textarea><span class="paper-hint">One item per line. The note stays up until every box is ticked.</span>`:''}</div><div class="color-options" role="group" aria-label="Paper color">${colors.map(c=>`<button aria-label="${c} paper" aria-pressed="${draft.color===c}" class="color-dot ${c} ${draft.color===c?'selected':''}" data-color="${c}"></button>`).join('')}</div><div class="composer-options"><div class="select-field"><span>Board</span>${picker('note-board',{label:'Board',value:draft.board,options:boards.map(b=>({value:b,label:b})),onChange:v=>{draft.board=v;}})}</div><label class="toggle-chip"><input class="check-box" id="is-checklist" type="checkbox" ${draft.checklist?'checked':''}>Checklist</label><div class="select-field"><span>Due date</span>${datePicker('note-date',{label:'Due date',value:draft.dueDate,clearable:true,onChange:v=>{draft.dueDate=v;}})}</div><div class="select-field"><span>Repeat</span>${picker('note-repeat',{label:'Repeat',value:draft.repeat,options:[{value:'none',label:'Never'},{value:'daily',label:'Daily'},{value:'weekly',label:'Weekly'}],onChange:v=>{draft.repeat=v;}})}</div><div class="select-field wide"><span>Pin to app</span>${composerAppPicker()}</div></div><button class="primary stick-button" data-action="save">${icon('pin',17)} ${editing?'Save changes':'Stick note'}</button><p class="composer-shortcut">Ctrl + Enter to ${editing?'save':'stick'} · Esc to cancel</p></section></div>`;
}
function readDraft(){if(!$('#note-title'))return;draft.text=$('#note-title').value;draft.items=($('#checklist-lines')?.value||'').split('\n').filter(t=>t.trim()).map((text,index)=>({text:text.trim(),done:draft.items[index]?.text===text.trim()?Boolean(draft.items[index]?.done):false,id:draft.items[index]?.id}));draft.board=$('#note-board').dataset.value;draft.dueDate=$('#note-date').dataset.value;draft.repeat=$('#note-repeat').dataset.value;if($('#note-app'))draft.app=$('#note-app').dataset.value;}
function openComposer(n){
  if(view!=='board'){view='board';}
  // A fresh sheet can be saved straight away, even right after the previous one.
  for(const key of inflight)if(key.startsWith('save:'))inflight.delete(key);
  editing=n?.id||null;draft={text:n?.text||'',checklist:Boolean(n?.items.length),items:n?structuredClone(n.items):[],board:n?.board||(board==='All'?'General':board),color:n?.color||'yellow',dueDate:n?.dueDate||'',repeat:n?.repeat||'none',app:appKey(n?.appBinding)};
  loadLibrary();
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
async function saveNote(){readDraft();const {app:appName,...fields}=draft;const payload={...fields,items:draft.checklist?draft.items:[],dueDate:draft.dueDate||null,app:appName?pickers.get('note-app')?.options.find(o=>o.value===appName)?.app||null:null};if(draft.checklist&&!payload.items.length){toast('Add at least one checklist item.');return;}const wasEditing=editing;const id=await act(editing?'update':'create',editing?{...payload,id:editing}:payload);await closeComposer(wasEditing||(typeof id==='string'?id:null)).catch(()=>{});returnFocus(wasEditing||id);toast(wasEditing?'Changes saved.':'Note stuck.');}

function renderNote(){
  const n=state.notes.find(n=>n.id===noteId);if(!n)return;
  // While the note is leaving (crumple, snooze), keep its DOM still so the exit animation isn't replaced mid-way.
  if(animating&&(n.status!=='active'||!n.floating||isSnoozed(n)))return;
  const unfinished=n.items.filter(i=>!i.done).length, total=n.items.length;
  const justChecked=new Set(lastItemsDone?n.items.filter(i=>i.done&&lastItemsDone.get(i.id)===false).map(i=>i.id):[]);
  lastItemsDone=new Map(n.items.map(i=>[i.id,i.done]));
  document.body.classList.add('note-window');colors.forEach(c=>document.body.classList.toggle(c,c===n.color));
  const ring=total?(()=>{const c=2*Math.PI*9;return `<span class="progress-ring" aria-label="${plural(unfinished,'item','items')} left"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle class="track" cx="12" cy="12" r="9"/><circle class="value" cx="12" cy="12" r="9" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c*unfinished/total).toFixed(2)}"/></svg>${unfinished} left</span>`;})():'';
  $('#app').innerHTML=`<article class="floating-paper ${n.color} ${n.appBinding&&state.settings.tuckAppNotes&&!expanded&&!isSnoozed(n)?'tucked':''}" id="floating-paper"><i class="note-tape" aria-hidden="true"></i><div class="note-drag"><span class="board-label">${e(n.board)}${n.appBinding?' · '+e(appLabel(n)):''}</span><div class="note-control-group">${ib('edit','Edit note','edit-note')}${ib('lock',n.private?'Private: hidden from screen capture':'Hide from screen capture','private',`aria-pressed="${Boolean(n.private)}"`)}${ib('ghost',n.ghost?'Exit ghost mode':'Ghost mode: hold Alt to interact','ghost',`aria-pressed="${Boolean(n.ghost)}"`)}${ib('monitor',n.appBinding?'Unpin from '+appLabel(n):'Pin to the app you were just in','bind-note',`aria-pressed="${Boolean(n.appBinding)}"`)}${ib('flame','Move to Ashes','archive')}</div></div><div class="floating-content"><h1>${e(n.text)}</h1>${total?`<div class="checklist">${n.items.map(i=>`<label class="check-item ${i.done?'checked':''} ${justChecked.has(i.id)?'just-checked':''}"><input class="check-box" type="checkbox" data-item="${e(i.id)}" ${i.done?'checked':''}><span>${e(i.text)}</span></label>`).join('')}</div>`:''}<div class="note-tags">${n.appBinding?`<span>${icon('monitor',12)} Shows with ${e(appLabel(n))}</span>`:''}${n.dueDate?`<span>Due ${dateLabel(n.dueDate+'T12:00:00')}</span>`:''}${n.repeat!=='none'?`<span>${icon('repeat',12)} ${n.repeat}</span>`:''}${n.private?`<span>${icon('lock',12)} Private</span>`:''}${n.ghost?`<span>${icon('ghost',12)} Ghost · hold Alt</span>`:''}${isSnoozed(n)?`<span class="snooze-tag">Snoozed until ${e(wakeTime(n.snoozedUntil))}</span>`:''}</div></div><footer class="floating-footer">${n.focus?`<div class="focus-running">${icon('timer',15)}<span id="countdown">${countdown(n.focus.endAt)}</span>${ib('close','Stop focus timer','stopFocus')}</div>`:`<button class="pill-button ${noteMenu==='focus'?'open':''}" data-action="menu" data-menu="focus" aria-haspopup="menu" aria-expanded="${noteMenu==='focus'}" title="Focus timer: work on just this note">${icon('timer',15)}<span>Focus</span></button>`}<button class="pill-button ${noteMenu==='snooze'?'open':''}" data-action="menu" data-menu="snooze" aria-haspopup="menu" aria-expanded="${noteMenu==='snooze'}" title="Hide this note for a while">${icon('snooze',15)}<span>Snooze</span></button><div class="footer-end">${total?ring:`<button class="finish-button" data-action="complete">${icon('check',16)} Crush</button>`}</div></footer>${noteMenu?menuSheet(noteMenu):''}${n.focus?.notified?`<div class="timer-done" role="status"><strong>Time's up. Finished?</strong><div>${!total?'<button class="primary" data-action="complete">Crush it</button>':''}<button class="tonal" data-action="extend">5 more min</button></div></div>`:''}</article>`;
  const shouldTuck=Boolean(n.appBinding&&state.settings.tuckAppNotes&&!expanded&&!isSnoozed(n));
  if(noteTucked!==shouldTuck){noteTucked=shouldTuck;act('tuck',{id:noteId,value:shouldTuck}).catch(()=>{});}
  const leaving=n.status!=='active'||!n.floating||isSnoozed(n);
  if(!leaving&&animating)resetFinish();
  if(n.status!=='active')animateFinish(n.status==='ashes'?'ash':state.settings.effect,false);
}
// Focus and Snooze open a small sheet of chips inside the note (native dropdowns sat behind always-on-top notes).
const menus={
  focus:{title:'Focus timer',help:'Work on just this note. You get a nudge when time’s up, and the minutes count in today’s Wrap.',action:'start-focus',options:[15,25,45,60,90]},
  snooze:{title:'Snooze',help:'Hide this note for a while. It comes back on top when time’s up.',action:'snooze',options:[5,15,30,60,120,180]},
};
const minutesLabel=m=>m<60?`${m} min`:m%60?`${Math.floor(m/60)} h ${m%60} min`:`${m/60} hour${m===60?'':'s'}`;
function menuSheet(kind){const m=menus[kind];return `<div class="note-menu ${kind}" role="menu" aria-label="${m.title}"><p class="note-menu-title"><strong>${m.title}</strong><span>${m.help}</span></p><div class="note-menu-grid">${m.options.map(x=>`<button class="menu-chip" role="menuitem" data-action="${m.action}" data-minutes="${x}">${minutesLabel(x)}</button>`).join('')}</div></div>`;}
function setMenu(kind){noteMenu=kind;render();if(kind)requestAnimationFrame(()=>$('.note-menu .menu-chip')?.focus({preventScroll:true}));}
// Pin to app. A floating note pins to the app you were just in (one click). On the board you choose from every
// installed app in a searchable list. Apps are keyed by package family (Store apps) or exe name.
let library=null,libraryRequest=null;
function loadLibrary(){
  if(!libraryRequest)libraryRequest=act('library').catch(()=>null).then(list=>{libraryRequest=null;if(Array.isArray(list))library=list;else if(!library)library=[];refreshAppPickers();return library;});
  return libraryRequest;
}
const appKey=a=>a?(a.family?'pkg:'+a.family.toLowerCase():'exe:'+String(a.name||'').toLowerCase()):'';
const appLabel=n=>n.appBinding?.label||n.appBinding?.name||'';
const appIconHTML=a=>a.icon?`<img class="app-icon" src="${e(a.icon)}" alt="">`:`<span class="app-icon">${icon('monitor',14)}</span>`;
function appOptions(current,withNone){
  const options=withNone?[{value:'',label:'Don’t pin'}]:[];
  if(current)options.push({value:appKey(current),label:current.label||current.name,icon:(library||[]).find(a=>appKey(a)===appKey(current))?.icon||'',app:current});
  for(const a of library||[]){const value=appKey(a);if(!options.some(o=>o.value===value))options.push({value,label:a.label,icon:a.icon,app:{name:a.name,family:a.family,label:a.label}});}
  if(library===null)options.push({value:'__loading',label:'Loading your apps…',disabled:true});
  return options;
}
// A picker over the app list; its options are read fresh each time, so they fill in once the list arrives.
function appPicker(id,{current,withNone,onChange}){
  pickers.set(id,{kind:'list',searchable:true,searchLabel:'Search apps',get options(){return appOptions(current,withNone);},onChange,onOpen:()=>{if(library===null||!libraryRequest)loadLibrary();}});
}
function composerAppPicker(){
  const current=editing?state.notes.find(n=>n.id===editing)?.appBinding:null;
  appPicker('note-app',{current,withNone:true,onChange:v=>{draft.app=v;}});
  const label=pickers.get('note-app').options.find(o=>o.value===draft.app)?.label||'Don’t pin';
  return `<button type="button" class="picker" id="note-app" data-picker="note-app" data-value="${e(draft.app)}" aria-haspopup="dialog" aria-expanded="false" aria-label="Pin to app"><span class="picker-value">${e(label)}</span>${chevron}</button>`;
}
// The card's pin button: unpinned, it opens the app list; pinned, it unpins.
function cardPinButton(n){
  if(n.appBinding)return ib('monitor','Unpin from '+appLabel(n),'unbind-note',`data-id="${n.id}" aria-pressed="true"`);
  appPicker('pin-'+n.id,{current:null,withNone:false,onChange:value=>{const app=pickers.get('pin-'+n.id)?.options.find(o=>o.value===value)?.app;if(app)act('bind',{id:n.id,app}).then(label=>toast(`Pinned to ${label}. It shows only while that app is in front.`)).catch(()=>{});}});
  return `<button class="icon-button" id="pin-btn-${e(n.id)}" data-picker="pin-${e(n.id)}" data-value="" title="Pin to an app" aria-label="Pin to an app" aria-haspopup="dialog" aria-expanded="false">${icon('monitor')}</button>`;
}
function refreshAppPickers(){
  if(!openPicker?.config.searchable)return;
  const {menu,button,config}=openPicker,list=menu.querySelector('.picker-options');if(!list)return;
  list.innerHTML=listHTML(config,button.dataset.value);filterPicker(menu,menu.querySelector('.picker-search input')?.value||'');placePicker();
}
function countdown(end){const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
let animating=false;
const exitEffects=['crush','toss','shred','ash','snooze','hide'];
function resetFinish(){animating=false;document.body.classList.remove('finishing','crush-prep',...exitEffects.map(x=>'effect-'+x));document.querySelectorAll('.crumple-canvas').forEach(c=>c.remove());const paper=$('#floating-paper');if(paper)paper.style.visibility='';}
async function animateFinish(effect,sound){
  if(animating)return;animating=true;noteMenu=null;$('.note-menu')?.remove();
  if(effect==='crush'&&!reduceMotion.matches&&$('#floating-paper')){document.body.classList.add('finishing','crush-prep');await crumpleElement(()=>$('#floating-paper'),{sound});return;}
  document.body.classList.add('finishing',`effect-${effect}`);if(sound&&!['snooze','hide'].includes(effect))paperSound(effect);
}
function mixHex(a,b,t){const p=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return Number.isFinite(n)?[n>>16&255,n>>8&255,n&255]:[251,229,147];};const x=p(a),y=p(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`;}
// Snapshot the real paper (without its buttons) and crumple it. The element is hidden while its double crumples.
async function crumpleElement(target,{sound=false}={}){
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const el=typeof target==='function'?target():target;if(!el?.isConnected)return;
  const r=el.getBoundingClientRect(),rect={x:r.x,y:r.y,width:r.width,height:r.height};
  if(!(r.width>8&&r.height>8))return;
  const shot=await api.action('capture',{rect}).catch(()=>null);
  const color=getComputedStyle(el).getPropertyValue('--paper').trim()||'#fbe593';
  const texture=await paperTexture({dataUrl:shot?.ok?shot.value:null,width:r.width,height:r.height,radius:parseFloat(getComputedStyle(el).borderTopLeftRadius)||26,color,text:el.querySelector('h1,h2')?.textContent||''});
  el.style.visibility='hidden';
  if(sound)paperSound('crush');
  await crumple(texture,rect,{backColor:mixHex(color,'#8a7a50',0.16)});
}
// Paper sounds are synthesised on demand (no audio files, nothing runs while idle).
function paperSound(effect){try{
  const context=new AudioContext(),rate=context.sampleRate,out=context.createGain();out.gain.value=0.9;out.connect(context.destination);
  const burst=(at,length,level,freq,q=0.9)=>{const buffer=context.createBuffer(1,Math.ceil(rate*length),rate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const t=i/data.length;data[i]=(Math.random()*2-1)*Math.pow(1-t,2.2)*(Math.random()<0.25?1:0.35);}const source=context.createBufferSource();source.buffer=buffer;const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;const gain=context.createGain();gain.gain.value=level;source.connect(filter);filter.connect(gain);gain.connect(out);source.start(context.currentTime+at);return source;};
  let last;
  if(effect==='crush'){
    // Crackles follow the animation: lift, three squeezes, then the final pinch.
    const beats=[[0.06,0.05,0.10,2600],[0.17,0.09,0.20,1900],[0.21,0.05,0.12,3200],[0.28,0.10,0.24,1500],[0.33,0.04,0.12,3600],[0.38,0.09,0.22,1700],[0.44,0.05,0.14,2900],[0.48,0.07,0.16,1200]].map(([at,...rest])=>[at*1.5,...rest]);
    for(const [at,len,level,freq] of beats){last=burst(at+Math.random()*0.012,len,level,freq*(0.9+Math.random()*0.2),0.8);for(let k=0;k<3;k++)burst(at+0.008+Math.random()*len,0.012,level*0.6,4200+Math.random()*2000,1.5);}
  }else if(effect==='burn'){
    // A low hiss with sparse crackles, about as long as the burn.
    last=burst(0,1.5,0.07,700,0.4);for(let k=0;k<14;k++)burst(0.1+Math.random()*1.3,0.02+Math.random()*0.03,0.08+Math.random()*0.08,2200+Math.random()*2600,1.2);
  }else{last=burst(0,0.3,0.16,effect==='ash'?500:1800,0.5);}
  last.onended=()=>setTimeout(()=>context.close(),60);
}catch{}}

const cardSizes={portrait:{w:1080,h:1350,label:'Post'},story:{w:1080,h:1920,label:'Story'},wide:{w:1200,h:630,label:'Wide'}};
function completedOn(date){return state.notes.filter(n=>n.status==='done'&&n.completedAt&&localDay(new Date(n.completedAt))===date);}
function renderWrap(){
  const w=state.wraps[wrapDate]||{};
  const completed=completedOn(wrapDate);
  const dates=[...new Set([localDay(),wrapDate,...Object.keys(state.wraps)])].sort().reverse();
  const pretty=new Date(wrapDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  const stats=dayStats(wrapDate);
  $('#app').innerHTML=`${header('Daily Wrap',true)}<div class="page"><main class="page-main wrap-main"><div class="page-heading"><p class="eyebrow">A small end-of-day ritual</p><h1>Look what you did.</h1></div><div class="date-row">${datePicker('wrap-date',{label:'Journal date',value:wrapDate,className:'menu-field date-field',prefix:icon('journal',16),format:()=>`${wrapDate===localDay()?'Today · ':''}${pretty}`,onChange:goToWrapDay})}${dates.length>1?picker('wrap-history',{label:'Saved days',value:wrapDate,className:'menu-field',options:dates.map(d=>({value:d,label:d===localDay()?'Today':prettyDate(d,{month:'short',day:'numeric'})})),onChange:goToWrapDay}):''}</div>
  <div class="wrap-stats"><div class="stat-tile"><strong>${completed.length}</strong><span>${completed.length===1?'note crushed':'notes crushed'}</span></div><div class="stat-tile"><strong>${w.focusMinutes||0}</strong><span>focus minutes</span></div>${stats.streak>1?`<div class="stat-tile streak"><strong>${stats.streak}</strong><span>day streak</span></div>`:''}</div>
  <label class="field paper-field yellow journal-field"><span>Your journal</span><textarea id="wrap-journal" rows="7" placeholder="How did today go?">${e(w.journal)}</textarea></label>
  <label class="field paper-field mint"><span>Win of the day</span><textarea id="wrap-win" rows="2" placeholder="One thing that went well">${e(w.win)}</textarea></label>
  <div class="tomorrow-group"><label class="field paper-field blue"><span>Tomorrow's one thing</span><textarea id="wrap-tomorrow" rows="2" placeholder="First thing to do tomorrow">${e(w.tomorrow)}</textarea></label><div class="tomorrow-row"><span>It waits in Focus and pops up on your screen tomorrow.</span><button class="tonal" data-action="stick-tomorrow">${icon('pin',15)} Schedule it</button></div></div>
  <div class="mood-row" role="group" aria-label="Today felt"><span>Today felt</span>${['Great','Good','Okay','Tough'].map(m=>`<button data-mood="${m}" aria-pressed="${w.mood===m}" class="chip ${w.mood===m?'selected':''}"><span class="label">${m}</span></button>`).join('')}<span class="autosave" id="save-status">Saved</span></div>
  <h2 class="section-title">Crushed today</h2><p class="section-help">Untick anything private before you share.</p><section class="completed-list">${completed.map(n=>`<label class="wrap-include"><input class="check-box" type="checkbox" data-include="${n.id}" ${(wrapSelections.get(wrapDate+':'+n.id)??!n.private)?'checked':''}><span>${e(n.text)}</span></label>`).join('')||'<p class="muted">Notes you crush today show up here.</p>'}</section>
  <div class="share-heading"><h2 class="section-title">Share your win</h2><div class="size-chips" role="group" aria-label="Card size">${Object.entries(cardSizes).map(([k,v])=>`<button class="chip ${cardSize===k?'selected':''}" data-action="card-size" data-size="${k}" aria-pressed="${cardSize===k}"><span class="label">${v.label}</span></button>`).join('')}</div></div>
  <div class="card-preview ${cardSize}"><canvas id="card-preview" role="img" aria-label="Preview of your Daily Wrap card" width="${cardSizes[cardSize].w}" height="${cardSizes[cardSize].h}"></canvas></div>
  <div class="wrap-actions"><button class="tonal" data-action="save-card">${icon('download',16)} Save image</button><button class="primary" data-action="copy-card">${icon('copy',16)} Copy image</button></div>
  <p class="section-help share-help">Copy, then paste it straight into a post or a chat.</p></main></div>`;
  schedulePreview(0);
}
async function goToWrapDay(next){if(!next||next===wrapDate)return;await saveWrap();transition(()=>{wrapDate=next;render();});}
function wrapFields(){return{date:wrapDate,journal:$('#wrap-journal').value,win:$('#wrap-win').value,tomorrow:$('#wrap-tomorrow').value};}
async function saveWrap(){clearTimeout(saveWrapTimer);if(!$('#wrap-journal'))return;const payload=wrapFields();await act('wrap',payload);if($('#save-status'))$('#save-status').textContent='Saved';}
function dayStats(date){
  const byDay=new Map();for(const n of state.notes)if(n.status==='done'&&n.completedAt){const k=localDay(new Date(n.completedAt));byDay.set(k,(byDay.get(k)||0)+1);}
  let streak=0;const d=new Date(date+'T12:00:00');while(byDay.get(localDay(d))){streak++;d.setDate(d.getDate()-1);}
  const w=state.wraps[date]||{},live=view==='wrap'&&$('#wrap-win')?wrapFields():w;
  return {crushed:byDay.get(date)||0,streak,focus:w.focusMinutes||0,mood:w.mood||'',win:String(live.win||'').trim()};
}
let previewTimer;
function schedulePreview(delay=300){clearTimeout(previewTimer);previewTimer=setTimeout(async()=>{const target=$('#card-preview');if(!target)return;const card=await drawWrapCard();if(target.isConnected){target.width=card.width;target.height=card.height;target.getContext('2d').drawImage(card,0,0);}},delay);}
let logoImage;
function loadLogo(){return logoImage||=new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(splashMark.replace('<svg ','<svg width="256" height="256" '));});}
function seeded(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296;};}
function wrapLines(ctx,text,max,lines){const words=String(text).split(/\s+/).filter(Boolean),out=[];let line='';for(const word of words){const next=line?line+' '+word:word;if(ctx.measureText(next).width<=max)line=next;else{if(line)out.push(line);line=word;}if(out.length===lines)break;}if(out.length<lines&&line)out.push(line);if(out.length===lines&&words.join(' ').length>out.join(' ').length)out[lines-1]=clipText(ctx,out[lines-1]+'…',max);return out.map(l=>clipText(ctx,l,max));}
// The share card is a celebration: sunburst, confetti, a "Mission complete" stamp, the day's number big enough to
// read in a feed, a pile of crumpled notes, the crushed list on a taped sheet, and a question that invites replies.
async function drawWrapCard(size=cardSize){
  const {w:W,h:H}=cardSizes[size],wide=size==='wide',story=size==='story';
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');
  const stats=dayStats(wrapDate),rnd=seeded(wrapDate+size);
  const notes=completedOn(wrapDate).filter(n=>wrapSelections.get(wrapDate+':'+n.id)??!n.private);
  const INK='#26281f',MUTED='#5c6055',UI='"Segoe UI Variable Display","Segoe UI",sans-serif',HAND='"Segoe Print","Ink Free",cursive';
  const pastel={yellow:'#fbe593',rose:'#f9cfd8',orange:'#fcd6b0',mint:'#cbeccd',blue:'#c9e1f7',lavender:'#ddd4fb'};
  const font=(f)=>{ctx.font=f;};
  const text=(value,x,y,f,color,align='left')=>{ctx.font=f;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y);ctx.textAlign='left';};
  // Background: warm sun, rays from behind the number.
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#fff3b0');bg.addColorStop(0.5,'#fddc7c');bg.addColorStop(1,'#fbc596');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // Layout: everything is placed from these numbers so confetti can stay off the words.
  const L=wide?{num:200,base:400,stamp:140,label:50,chips:72,ch:44,row:48,head:70,winH:140,footer:80}
    :story?{num:340,base:930,stamp:390,label:86,chips:130,ch:68,row:64,head:84,winH:200,footer:190}
    :{num:250,base:600,stamp:178,label:70,chips:100,ch:56,row:52,head:76,winH:150,footer:126};
  const hx=wide?250:W/2,hy=L.base-L.num*0.36;
  const reach=Math.hypot(W,H);
  ctx.save();ctx.translate(hx,hy);
  const rays=ctx.createRadialGradient(0,0,0,0,0,reach*0.62);rays.addColorStop(0,'rgba(255,255,255,0.55)');rays.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=rays;
  for(let i=0;i<32;i+=2){const a=i*Math.PI/16;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,reach,a,a+Math.PI/16);ctx.closePath();ctx.fill();}ctx.restore();
  const glow=ctx.createRadialGradient(hx,hy,0,hx,hy,wide?260:360);glow.addColorStop(0,'rgba(255,255,255,0.7)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  // Confetti, mostly round the edges and the top so the words stay clear.
  const confetti=['#ef6f8e','#4fb36a','#4d9be0','#8f78ee','#f28a3a','#26281f','#ffffff'];
  for(let i=0;i<(story?140:wide?70:110);i++){
    const x=rnd()*W,y=rnd()*H;
    const inside=(x0,y0,x1,y1)=>x>x0&&x<x1&&y>y0&&y<y1;
    const words=inside(0,0,wide?520:600,wide?130:160)||inside(wide?0:hx-360,L.stamp-20,wide?620:hx+360,L.base+L.chips+L.ch+20)||(wide?inside(0,H-L.footer,640,H):y>H-L.footer-10);
    if(words)continue;
    const edge=wide?(x>W*0.47&&x<W*0.53)||y<90||x<40:(y<H*0.3||x<110||x>W-110);
    if(!edge&&rnd()>0.08)continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(rnd()*Math.PI*2);ctx.fillStyle=confetti[Math.floor(rnd()*confetti.length)];ctx.globalAlpha=0.9;const kind=rnd(),s=story?1.15:1;
    if(kind<0.45){ctx.beginPath();ctx.roundRect(-6*s,-17*s,12*s,34*s,4);ctx.fill();}
    else if(kind<0.7){ctx.beginPath();ctx.arc(0,0,(6+rnd()*5)*s,0,Math.PI*2);ctx.fill();}
    else if(kind<0.85){ctx.beginPath();ctx.roundRect(-10*s,-10*s,20*s,20*s,7);ctx.fill();}
    else{ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=6*s;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-20*s,0);ctx.bezierCurveTo(-10*s,-14*s,0,14*s,10*s,0);ctx.bezierCurveTo(14*s,-6*s,18*s,-6*s,22*s,0);ctx.stroke();}
    ctx.restore();
  }
  // Brand line.
  const logo=await loadLogo();const top=wide?36:54;
  if(logo)ctx.drawImage(logo,wide?40:52,top-8,wide?78:96,wide?78:96);
  text('Real Sticky Note',(wide?40:52)+(wide?88:108),top+(wide?36:44),`750 ${wide?26:32}px ${UI}`,INK);
  text(new Date(wrapDate+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),(wide?40:52)+(wide?88:108),top+(wide?66:80),`600 ${wide?20:24}px ${UI}`,MUTED);
  // The stamp.
  const hero=stats.crushed?{value:String(stats.crushed),label:stats.crushed===1?'note crushed today':'notes crushed today'}:stats.focus?{value:String(stats.focus),label:'focus minutes today'}:{value:'✓',label:'showed up and wrapped it up'};
  const stampText=stats.crushed?'Mission complete!':'Day wrapped!';
  const stampFont=`800 ${wide?32:story?50:44}px ${UI}`;font(stampFont);const stw=ctx.measureText(stampText).width,sh=wide?64:story?100:88,spw=stw+sh+44;
  const sx=wide?40:W/2-spw/2,sy=L.stamp;
  ctx.save();ctx.translate(sx+spw/2,sy+sh/2);ctx.rotate(-3*Math.PI/180);ctx.shadowColor='rgba(38,40,31,.25)';ctx.shadowBlur=24;ctx.shadowOffsetY=10;ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(-spw/2,-sh/2,spw,sh,sh/2);ctx.fill();ctx.shadowColor='transparent';
  const cr=sh*0.3,ccx=-spw/2+sh*0.52;ctx.fillStyle='#fbe593';ctx.beginPath();ctx.arc(ccx,0,cr,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=sh*0.075;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(ccx-cr*0.45,cr*0.02);ctx.lineTo(ccx-cr*0.1,cr*0.38);ctx.lineTo(ccx+cr*0.5,-cr*0.36);ctx.stroke();
  text(stampText,ccx+cr+16,sh*0.18,stampFont,'#ffffff');ctx.restore();
  // The big number, with a pile of crumpled notes beside it.
  const numFont=`800 ${L.num}px ${UI}`;font(numFont);const nw=ctx.measureText(hero.value).width;
  const baseY=L.base,nx=wide?40:W/2-nw/2;
  ctx.save();ctx.shadowColor='rgba(150,90,0,.25)';ctx.shadowOffsetY=12;ctx.shadowBlur=0;text(hero.value,nx,baseY,numFont,INK);ctx.restore();
  const ball=(x,y,r,color)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rnd()*Math.PI);const pts=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,rr=r*(0.82+rnd()*0.24);pts.push([Math.cos(a)*rr,Math.sin(a)*rr]);}
    ctx.shadowColor='rgba(38,40,31,.22)';ctx.shadowBlur=14;ctx.shadowOffsetY=8;ctx.fillStyle=color;ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
    ctx.save();ctx.clip();for(let i=0;i<9;i++){const [ax,ay]=pts[Math.floor(rnd()*12)],[bx,by]=pts[Math.floor(rnd()*12)],mx=(rnd()-0.5)*r,my=(rnd()-0.5)*r;ctx.fillStyle=rnd()<0.5?'rgba(90,70,30,.14)':'rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(ax,ay);ctx.lineTo(bx,by);ctx.closePath();ctx.fill();}
    ctx.strokeStyle='rgba(90,70,30,.28)';ctx.lineWidth=1.6;for(let i=0;i<6;i++){const [ax,ay]=pts[Math.floor(rnd()*12)];ctx.beginPath();ctx.moveTo((rnd()-0.5)*r*0.6,(rnd()-0.5)*r*0.6);ctx.lineTo(ax,ay);ctx.stroke();}ctx.restore();ctx.restore();};
  if(stats.crushed){const colors=Object.values(pastel),count=Math.min(stats.crushed,wide?5:7),r=wide?30:story?50:38;
    for(let i=0;i<count;i++){const side=wide?1:(i%2?-1:1),k=wide?i:Math.floor(i/2),row=k%3===2?1:0;const bx=wide?nx+nw+44+k*r*1.55:W/2+side*(nw/2+r*1.6+(k-row)*r*1.7+row*r*0.85),by=baseY-r*0.9-row*r*1.5;ball(bx,by,r*(0.9+rnd()*0.2),colors[(i*2+1)%colors.length]);}}
  text(hero.label,wide?40:W/2,baseY+L.label,`750 ${wide?30:story?52:42}px ${UI}`,INK,wide?'left':'center');
  // Chips: focus, mood, streak.
  const chips=[stats.crushed&&stats.focus?`${stats.focus} focus minutes`:'',stats.mood?`Felt ${stats.mood.toLowerCase()}`:'',stats.streak>1?`${stats.streak}-day streak`:''].filter(Boolean);
  const chipFont=`700 ${wide?20:story?32:26}px ${UI}`,ch=L.ch;font(chipFont);
  const widths=chips.map(c=>ctx.measureText(c).width+ch*0.9+22);let cx=wide?40:W/2-(widths.reduce((a,b)=>a+b,0)+(chips.length-1)*14)/2;const cy=baseY+L.chips;
  chips.forEach((c,i)=>{ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.roundRect(cx,cy,widths[i],ch,ch/2);ctx.fill();ctx.fillStyle=confetti[[1,2,4][i]];ctx.beginPath();ctx.arc(cx+ch*0.5,cy+ch/2,ch*0.16,0,Math.PI*2);ctx.fill();text(c,cx+ch*0.5+ch*0.32,cy+ch*0.64,chipFont,INK);cx+=widths[i]+14;});
  // The crushed list on a taped sheet.
  const sheet=(x,y,w,h,color,rot)=>{ctx.translate(x+w/2,y+h/2);ctx.rotate(rot*Math.PI/180);ctx.shadowColor='rgba(38,40,31,.18)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,34);ctx.fill();ctx.shadowColor='transparent';ctx.save();ctx.rotate(-3*Math.PI/180);ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.roundRect(-55,-h/2-14,110,30,6);ctx.fill();ctx.restore();ctx.translate(-w/2,-h/2);};
  let y=wide?60:cy+ch+(story?80:44);
  const lx=wide?640:80,lw=wide?520:W-160,row=L.row,maxRows=wide?4:story?7:5;
  const win=stats.win,winH=win?L.winH:0;
  // The list matters most ("this is what I did"): it keeps at least 3 rows; the win note tucks over its corner.
  const space=(wide?H-40:H-L.footer-20)-y-(win?winH-34:0);
  const fit=n=>L.head+(n+(notes.length>n?1:0))*row;
  let rows=Math.min(notes.length,maxRows);while(rows>Math.min(3,notes.length)&&fit(rows)>space)rows--;
  if(rows){const extra=notes.length>rows?1:0,lh=fit(rows);
    ctx.save();sheet(lx,y,lw,lh,'#ffffff',-1.2);
    text('What I crushed',36,wide?46:54,`750 ${wide?20:24}px ${UI}`,MUTED);
    let ry=L.head+row*0.62;const tf=`${wide?24:story?36:30}px ${HAND}`;
    for(const n of notes.slice(0,rows)){const b=wide?26:story?38:30;ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(36,ry-b*0.78,b,b,b*0.32);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=b*0.13;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(36+b*0.26,ry-b*0.3);ctx.lineTo(36+b*0.45,ry-b*0.12);ctx.lineTo(36+b*0.76,ry-b*0.52);ctx.stroke();
      font(tf);const t=clipText(ctx,n.text,lw-b-90);text(t,36+b+20,ry,tf,INK);ctx.strokeStyle='rgba(38,40,31,.42)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(36+b+16,ry-b*0.3);ctx.lineTo(36+b+24+ctx.measureText(t).width,ry-b*0.34);ctx.stroke();ry+=row;}
    if(extra)text(`+ ${notes.length-rows} more`,36,ry-row*0.1,`700 ${wide?20:26}px ${UI}`,MUTED);
    ctx.restore();y+=lh+(wide?14:4);}
  if(win){const wx=wide?lx+30:rows?W-70-(W-160)*0.6:W/2-(W-160)*0.4,ww=wide?lw-40:rows?(W-160)*0.6:(W-160)*0.8;const wy=rows?y-(wide?0:38):y+20;
    ctx.save();sheet(wx,wy,ww,winH,pastel.mint,2);text('Win of the day',32,wide?44:52,`750 ${wide?18:24}px ${UI}`,'rgba(38,40,31,.74)');
    const wf=`${wide?24:story?36:30}px ${HAND}`;font(wf);wrapLines(ctx,win,ww-64,2).forEach((l,i)=>text(l,32,(wide?84:story?110:96)+i*(wide?34:story?50:40),wf,INK));ctx.restore();}
  // The invitation.
  if(wide){text('My productive day. What’s yours?',40,H-44,`800 30px ${UI}`,INK);}
  else{text('My productive day. What’s yours?',W/2,H-(story?110:72),`800 ${story?54:42}px ${UI}`,INK,'center');text('Made with Real Sticky Note',W/2,H-(story?58:30),`650 ${story?28:22}px ${UI}`,MUTED,'center');}
  return canvas;
}
async function saveCard(){await saveWrap();const card=await drawWrapCard();const file=await act('saveCard',{png:card.toDataURL('image/png')});if(file)toast('Saved. Go show it off.');}
async function copyCard(){await saveWrap();const card=await drawWrapCard();await act('copyCard',{png:card.toDataURL('image/png')});toast('Copied. Paste it into your post.');}
function clipText(ctx,text,max){let value=text;while(ctx.measureText(value).width>max&&value.length)value=value.slice(0,-1);return value===text?value:value+'…';}

function renderLinks(){const links=state.links.filter(l=>`${l.url} ${l.title}`.toLowerCase().includes(query.toLowerCase()));$('#app').innerHTML=`${header('Saved links',true)}<div class="page"><main class="page-main"><div class="page-heading"><p class="eyebrow">Your reading shelf</p><h1>Read it when you're ready.</h1><p class="lede">Links you save stay here, even if their note burns.</p></div><form id="link-form" class="link-add ${linkError?'has-error':''}"><label class="search-field">${icon('link',17)}<input id="link-url" aria-label="Link URL" type="url" placeholder="Paste a link to save" required value="${e(linkDraft)}" ${linkError?'aria-invalid="true" aria-describedby="link-error"':''}></label><button class="primary" type="submit">${icon('plus',16)} Save link</button></form>${linkError?`<p class="field-error" id="link-error" role="alert">${e(linkError)}</p>`:''}${state.links.length>3?`<label class="search-field">${icon('search',17)}<input id="search" type="search" aria-label="Search links" placeholder="Search links" value="${e(query)}"></label>`:''}<section class="links-list">${links.map((l,i)=>`<article class="saved-link" style="view-transition-name:l-${e(l.id)}"><div class="link-tile ${colors[i%colors.length]}">${icon('link',18)}</div><div class="link-text"><button data-action="open-link" data-url="${e(l.url)}" title="Open in your browser">${e(l.title)}</button><p>${e(l.url)}</p><small>Saved ${dateLabel(l.createdAt)}</small></div>${ib('copy','Copy link','copy-link',`data-url="${e(l.url)}"`)}</article>`).join('')||`<div class="empty-state"><div class="empty-art blue">${icon('link',30)}</div><h2>No saved links yet.</h2><p>Paste a link above to keep it for later. You can also turn on “Catch copied links” in Settings.</p></div>`}</section></main></div>`;}
function toggle(key,title,help){return `<label class="setting-row"><span><strong>${title}</strong>${help?`<small>${help}</small>`:''}</span><input class="switch" type="checkbox" data-setting="${key}" ${state.settings[key]?'checked':''}></label>`;}
function renderSettings(){const s=state.settings;$('#app').innerHTML=`${header('Settings',true)}<div class="page"><main class="page-main settings-main"><div class="page-heading"><p class="eyebrow">Preferences</p><h1>Make yourself at home.</h1></div>
<h2 class="group-label">On your desktop</h2><section class="settings-group">${state.runtime.store?`<div class="setting-row support-row"><span><strong>Start with Windows</strong><small>Turn on Real Sticky Note in Windows’ list of startup apps and your floating notes return when you sign in.</small></span><button class="support-button plain" data-action="startupSettings">Open startup apps</button></div>`:toggle('launchAtLogin','Start with Windows','Your floating notes return when you sign in.')}${toggle('hideAll','Hide floating notes','They stay saved. Turn this off to bring them back.')}${toggle('tuckAppNotes','Fold app-pinned notes into tabs','Point at a tab to open its note.')}<label class="setting-row"><span><strong>Ghost opacity</strong><small>How see-through ghost notes are. Hold Alt to use one; Ctrl + Alt + G turns ghost mode off.</small></span><input class="slider" data-setting="ghostOpacity" aria-label="Ghost opacity" type="range" min="0.25" max="0.95" step="0.05" value="${s.ghostOpacity}" style="--val:${((s.ghostOpacity-0.25)/0.7*100).toFixed(1)}%"><output class="slider-value" for="ghost-opacity">${Math.round(s.ghostOpacity*100)}%</output></label></section>
<h2 class="group-label">Finishing feels good</h2><section class="settings-group"><label class="setting-row"><span><strong>Completion effect</strong><small>How a note leaves when you crush it.</small></span>${picker('setting-effect',{label:'Completion effect',value:s.effect,className:'menu-field',options:[['crush','Crush'],['toss','Toss'],['shred','Shred'],['ash','Ash']].map(([value,label])=>({value,label})),onChange:v=>act('settings',{effect:v})})}</label>${toggle('sound','Paper sounds','A soft crumple or crackle when a note is crushed or burns.')}${toggle('dailyBurn','Daily Burn at midnight','Unfinished plain notes from earlier days burn at midnight and wait in Ashes. Checklists, dated and repeating notes never burn.')}</section>
<h2 class="group-label">Privacy</h2><section class="settings-group">${toggle('protectCapture','Hide notes from screen capture','Asks Windows to keep notes out of screenshots and shares.')}${toggle('autoPrivacy','Hide notes while your mic is on','Uses the Windows mic indicator. No audio is read.')}${toggle('linkCatcher','Catch copied links','Web links you copy become notes. Nothing is downloaded.')}</section><p class="setting-footnote">Some capture apps ignore Windows protection. Test your setup before relying on it.</p>
<h2 class="group-label">Your daily rhythm</h2><section class="settings-group">${toggle('dailyPrompts','Morning plan and evening wrap','Opens your board in the morning and Daily Wrap in the evening.')}<div class="time-settings ${s.dailyPrompts?'':'is-off'}" ${s.dailyPrompts?'':'aria-disabled="true"'}><div class="select-field"><span>Morning</span>${picker('setting-morning',{label:'Morning time',value:s.morningTime,options:timeOptions(s.morningTime),onChange:v=>act('settings',{morningTime:v})})}</div><div class="select-field"><span>Evening</span>${picker('setting-evening',{label:'Evening time',value:s.eveningTime,options:timeOptions(s.eveningTime),onChange:v=>act('settings',{eveningTime:v})})}</div></div></section>
<h2 class="group-label">Your data stays yours</h2><section class="settings-group"><div class="data-buttons"><button data-action="export">${icon('download',15)} Export backup</button><button data-action="import">${icon('upload',15)} Import backup</button><button data-action="dataFolder">${icon('folder',15)} Open data folder</button></div></section><p class="setting-footnote">Import adds new notes, links and journal days. Existing entries stay as they are.</p>
<h2 class="group-label">Keyboard shortcuts</h2>${Object.values(state.runtime.shortcuts).some(ok=>!ok)?'<p class="setting-footnote">A shortcut marked “In use elsewhere” is taken by another app. Close that app and restart Real Sticky Note, or use the tray icon instead.</p>':''}<section class="settings-group">${Object.entries(state.runtime.shortcuts).map(([key,ok])=>`<div class="shortcut-row"><span>${key.includes('Alt')?'Turn off ghost mode':key.endsWith('T')?'Quick capture':'Show or hide the board'}${ok?'':'<span class="status-pill" title="Another app already uses this shortcut">In use elsewhere</span>'}</span><kbd>${e(key.replaceAll('Control','Ctrl').replaceAll('+',' + '))}</kbd></div>`).join('')}</section>${state.runtime.observerError?`<p class="notice">Windows observer unavailable. App pinning and Alt interaction may not work. Release ghosts with Ctrl + Alt + G or the tray menu.</p>`:''}
<h2 class="group-label">Made by one person</h2><section class="settings-group"><div class="setting-row support-row"><span><strong>Buy the maker a coffee</strong><small>Real Sticky Note is free, with nothing locked. A tip on Ko-fi pays for the time each update takes.</small></span><button class="support-button" data-action="support">${icon('coffee',15)} Open Ko-fi</button></div></section>
<p class="about-text">Real Sticky Note ${e(state.runtime.version)} · Made for Windows<br>Your notes stay on this PC. There’s no account, and nothing is tracked.</p></main></div>`;}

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

// Pressed buttons shrink a little, so a click that starts near a button's edge can end just outside it and the
// browser then targets the parent. Remember what was pressed and honour the click if it ended close by.
let pressed=null;
const inflight=new Set();
// Hold the board's top bar or heading to move the window. The main process follows the real cursor until the button is released.
let windowDrag=false;
document.addEventListener('pointerdown',event=>{
  if(event.button!==0||document.body.classList.contains('note-window'))return;
  const bar=event.target.closest?.('.window-header, .board-heading');
  if(!bar||event.target.closest('button, input, textarea, a, [role="button"]'))return;
  windowDrag=true;try{bar.setPointerCapture(event.pointerId);}catch{}
  event.preventDefault();api.action('dragWindow',{phase:'start'});
});
const endWindowDrag=()=>{if(!windowDrag)return;windowDrag=false;api.action('dragWindow',{phase:'end'});};
// Not lostpointercapture: re-rendering the top bar mid-drag drops the capture, but the button is still held.
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,endWindowDrag,true);
window.addEventListener('blur',endWindowDrag);
document.addEventListener('pointerdown',event=>{pressed=event.button===0?event.target.closest?.('button'):null;},true);
document.addEventListener('click',async event=>{
  if(openPicker){if(event.target.closest('.picker-menu')){pickerClick(event);return;}if(!event.target.closest('[data-picker]')){closePicker(false);return;}}
  const pickerButton=event.target.closest('[data-picker]');if(pickerButton){showPicker(pickerButton);return;}
  let target=event.target.closest('button,[data-action="backdrop"]');
  if(!target&&pressed?.isConnected&&!pressed.disabled){const r=pressed.getBoundingClientRect(),pad=8;if(event.clientX>=r.left-pad&&event.clientX<=r.right+pad&&event.clientY>=r.top-pad&&event.clientY<=r.bottom+pad)target=pressed;}
  pressed=null;
  if(noteMenu&&!event.target.closest('.note-menu')&&target?.dataset.action!=='menu'){setMenu(null);if(!target)return;}
  if(!target)return;
  if(target.dataset.action==='backdrop'){if(event.target===target){const from=editing;closeComposer(editing).catch(()=>{}).then(()=>returnFocus(from));}return;}
  try{
    if(target.dataset.board){if(board===target.dataset.board)return;transition(()=>{board=target.dataset.board;render();});return;}
    if(target.dataset.tab){if(tab===target.dataset.tab)return;if(target.dataset.tab==='ashes')hideToast();transition(()=>{tab=target.dataset.tab;render();},'tab');return;}
    if(target.dataset.color){readDraft();draft.color=target.dataset.color;$('.compose-paper').className=`compose-paper ${draft.color}`;document.querySelectorAll('.color-dot').forEach(dot=>{const on=dot.dataset.color===draft.color;dot.classList.toggle('selected',on);dot.setAttribute('aria-pressed',on);});return;}
    if(target.dataset.mood){await saveWrap();await act('wrap',{date:wrapDate,mood:target.dataset.mood});render();return;}
    const action=target.dataset.action,id=target.dataset.id||noteId;
    // One press, one action: repeated clicks while a note is being crushed or snoozed are ignored.
    const key=`${action}:${id}`;
    if(['complete','archive','restore','snooze','start-focus','float','wake','save-card','copy-card','stick-tomorrow','save'].includes(action)){if(inflight.has(key))return;inflight.add(key);setTimeout(()=>inflight.delete(key),1500);}
    switch(action){
      case 'menu':setMenu(noteMenu===target.dataset.menu?null:target.dataset.menu);break;
      case 'start-focus':setMenu(null);await act('focus',{id,minutes:Number(target.dataset.minutes)});break;
      case 'snooze':setMenu(null);await act('snooze',{id,minutes:Number(target.dataset.minutes)});break;
      case 'new':openComposer();break;
      case 'edit':openComposer(state.notes.find(n=>n.id===id));break;
      case 'release-ghosts':await act('releaseGhosts');toast('Ghost mode is off.');break;
      case 'support':await act('support',{open:true});toast('Ko-fi opens in your browser. Thank you!');break;
      case 'support-yes':await act('support',{open:true,answer:true});toast('Ko-fi opens in your browser. Thank you!');break;
      case 'support-later':await act('support',{answer:true});toast('No problem. The coffee cup stays at the foot of the board.');break;
      case 'unbind-note':await act('bind',{id,clear:true});break;
      case 'wake':await act('wake',{id});break;
      case 'bind-note':if(state.notes.find(n=>n.id===id)?.appBinding)await act('bind',{id,clear:true});else await act('bind',{id});break;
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
        if(view==='note'){await act(action,{id});break;}
        if(card&&action==='complete'&&!reduceMotion.matches){card.style.viewTransitionName='none';card.classList.add('crush-prep');
          if(state.settings.effect==='crush')await crumpleElement(card,{sound:state.settings.sound&&!note?.floating});
          else{if(state.settings.sound&&!note?.floating)paperSound(state.settings.effect);card.classList.add('leaving',`effect-${state.settings.effect}`);await new Promise(r=>setTimeout(r,460));}}
        else if(card&&['archive','restore'].includes(action))await spring(card,[{scale:1},{scale:action==='restore'?1.04:0.94}],{duration:140,easing:'cubic-bezier(0.2,0,0,1)'});
        await transition(()=>act(action,{id}).then(()=>{render();}));
        if(view!=='note')toast(action==='restore'?'Note revived.':action==='archive'?'Moved to Ashes. You can revive it.':action==='complete'?'Crushed. Nice one.':action==='private'?(note?.private?'Visible to screen capture again.':'Hidden from screen capture.'):action==='ghost'?(note?.ghost?'Ghost mode is off.':'Ghost mode is on. Hold Alt to use the note.'):'Focus timer stopped.');break;}
      case 'extend':await act('focus',{id,minutes:5});break;
      case 'undo':await transition(()=>act('undo').then(()=>render()));toast('Last change undone.');break;
      case 'save-card':await saveCard();break;
      case 'copy-card':await copyCard();break;
      case 'card-size':if(cardSize!==target.dataset.size){cardSize=target.dataset.size;render();}break;
      case 'stick-tomorrow':{await saveWrap();const due=await act('tomorrow',{text:$('#wrap-tomorrow').value});toast(`Scheduled. It waits in Focus and shows on your screen ${new Date(due+'T12:00:00').toLocaleDateString(undefined,{weekday:'long'})}.`);break;}
      case 'copy-link':await act('copy',{text:target.dataset.url});toast('Link copied.');break;
      case 'open-link':await act('open',{url:target.dataset.url});break;
      case 'export':{const file=await act('export');if(file)toast('Backup saved.');break;}
      case 'import':await act('import');toast('Backup imported.');break;
      case 'dataFolder':await act('dataFolder');break;
      case 'startupSettings':await act('startupSettings');break;
    }
  }catch{/* act shows an actionable error. */}
});
document.addEventListener('input',event=>{
  if(event.target.id==='link-url'){linkDraft=event.target.value;if(linkError){linkError='';$('#link-form')?.classList.remove('has-error');$('#link-error')?.remove();}}
  if(event.target.classList?.contains('slider')){const out=event.target.parentElement.querySelector('.slider-value');if(out)out.textContent=`${Math.round(event.target.value*100)}%`;}
  if(event.target.classList?.contains('slider'))event.target.style.setProperty('--val',`${((event.target.value-event.target.min)/(event.target.max-event.target.min)*100).toFixed(1)}%`);
  if(event.target.id==='search'){query=event.target.value;const start=event.target.selectionStart;render();$('#search').focus();$('#search').setSelectionRange?.(start,start);}
  if(event.target.id?.startsWith('wrap-')&&event.target.id!=='wrap-date'&&event.target.id!=='wrap-history'){schedulePreview(500);if($('#save-status'))$('#save-status').textContent='Saving…';clearTimeout(saveWrapTimer);saveWrapTimer=setTimeout(()=>saveWrap().catch(()=>{}),400);}
});
document.addEventListener('change',async event=>{const input=event.target;try{
  if(input.dataset.include){wrapSelections.set(wrapDate+':'+input.dataset.include,input.checked);schedulePreview(150);}
  if(input.id==='is-checklist'){readDraft();draft.checklist=input.checked;transition(()=>{render();$('#is-checklist')?.focus();});}
  if(input.dataset.item)await act('check',{id:noteId,itemId:input.dataset.item,done:input.checked});
  if(input.dataset.setting)await act('settings',{[input.dataset.setting]:input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value});
}catch{}});
document.addEventListener('submit',async event=>{event.preventDefault();if(event.target.id==='link-form'){const url=$('#link-url').value;linkDraft=url;
  const result=await api.action('saveLink',{url});
  if(!result.ok){linkError=result.error;render();const input=$('#link-url');input?.focus();input?.select();return;}
  linkDraft='';linkError='';await transition(()=>render()).catch(()=>{});toast('Link saved.');}});
document.addEventListener('keydown',event=>{
  if(openPicker&&pickerKey(event))return;
  if(event.key==='Tab'&&composing){const candidates=[...document.querySelectorAll('.composer button,.composer input,.composer select,.composer textarea')].filter(el=>!el.disabled&&el.offsetParent!==null);const first=candidates[0],last=candidates[candidates.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  if(event.key==='Escape'&&noteMenu){const opener=`[data-menu="${noteMenu}"]`;setMenu(null);$(opener)?.focus();return;}
  if(event.key==='Escape'){if(composing){const from=editing;closeComposer(editing).catch(()=>{}).then(()=>returnFocus(from));}else if(view!=='board'&&view!=='note')navigate('board');else if(view==='board')act('hide').catch(()=>{});}
  if(event.ctrlKey&&event.key==='Enter'&&composing){event.preventDefault();saveNote().catch(()=>{});}
  if(event.ctrlKey&&event.key.toLowerCase()==='z'&&!['INPUT','TEXTAREA'].includes(event.target.tagName)){event.preventDefault();act('undo').catch(()=>{});}
});
// A floating note's pin button names the app it will pin to (the one you were just in) as you point at it.
async function namePinTarget(button){
  const target=await act('foreground').catch(()=>null);
  if(!target?.label||!button.isConnected||button.getAttribute('aria-pressed')!=='false')return;
  button.title=`Pin to ${target.label}`;button.setAttribute('aria-label',`Pin to ${target.label}`);
}
for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{
  if(view!=='note')return;const button=event.target.closest?.('[data-action="bind-note"]');
  if(button&&!button.contains(event.relatedTarget))namePinTarget(button);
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
  if(command.type==='unfinish'){resetFinish();render();}
}
api.onCommand(handleCommand);
setInterval(()=>{if(view==='note'){const n=state?.notes.find(n=>n.id===noteId);if(n?.focus&&$('#countdown'))$('#countdown').textContent=countdown(n.focus.endAt);}},1000);
state=await api.snapshot();lastBoardSignature=boardSignature(state);render();queuedCommands.splice(0).forEach(handleCommand);
// Cold start: the logo's cards fly in, the check draws, then the board takes over. Never blocks input.
if(view==='board'&&!reduceMotion.matches){const splash=document.createElement('div');splash.className='splash';splash.setAttribute('aria-hidden','true');splash.innerHTML=`${splashMark}<strong>Real Sticky Note</strong>`;document.body.append(splash);document.body.classList.add('splashing');setTimeout(()=>{splash.classList.add('done');document.body.classList.remove('splashing');},1500);setTimeout(()=>{splash.remove();setTimeout(playBurns,250);},1860);}else if(view==='board')setTimeout(playBurns,600);
