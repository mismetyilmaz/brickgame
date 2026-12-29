import {profile} from './bricks.js'
import {parts} from './rules.js'
import {choice} from './ui.js'
const el=id=>document.getElementById(id)
const symbols={
 flask:'<path d="M15 3H25V7H23V12L34 26Q35 30 30 30H10Q5 30 6 26L17 12V7H15Z"/><path d="M11 20H29"/>',
 candle:'<path d="M13 12H27V30H13ZM20 1Q30 11 20 11Q12 10 20 1"/>',
 arch:'<path fill-rule="evenodd" d="M2 27V15A9 9 0 0 1 20 15A9 9 0 0 1 38 15V27ZM6 23H18V15A6 6 0 0 0 6 15ZM22 23H34V15A6 6 0 0 0 22 15Z"/>',
 gear:'<circle cx="20" cy="16" r="11"/><circle cx="20" cy="16" r="5"/>'+Array.from({length:12},(_,i)=>'<rect x="18" y="2" width="4" height="5" transform="rotate('+i*30+' 20 16)"/>').join(''),
 mushroom:'<path d="M2 24Q4 4 20 4T38 24Z"/><circle cx="16" cy="14" r="3" fill="white"/>',
 wing:'<path d="M2 6H38Q19 16 29 25H2Z"/>',
 drum:'<ellipse cx="20" cy="24" rx="13" ry="5"/><rect x="7" y="8" width="26" height="16"/><ellipse cx="20" cy="8" rx="13" ry="5"/>',
 column:'<rect x="14" y="4" width="12" height="24"/><rect x="11" y="3" width="18" height="4"/><rect x="11" y="25" width="18" height="4"/>',
 bean:'<ellipse cx="20" cy="16" rx="10" ry="14"/><path d="M20 2Q13 15 20 30" fill="none"/>',
 pop:'<circle cx="20" cy="12" r="10"/><circle cx="20" cy="12" r="6"/><path d="M19 22H21V31H19Z"/>',
 stick:'<rect x="16" y="2" width="8" height="28" rx="3"/>',
 tablet:'<rect x="8" y="4" width="24" height="24" rx="3"/><path d="M20 4V28M8 16H32"/>',
 bar:'<rect x="1" y="11" width="38" height="10" rx="2"/><path d="M7 11V21M14 11V21M20 11V21M26 11V21M33 11V21"/>',
 wafer:'<rect x="3" y="8" width="34" height="16" rx="2"/><path d="M3 12H37M3 16H37M3 20H37"/>',
 cookie:'<rect x="2" y="6" width="36" height="20" rx="6"/><g fill="#623724"><circle cx="11" cy="13" r="2"/><circle cx="20" cy="19" r="2"/><circle cx="29" cy="12" r="2"/></g>',
 sweet:'<rect x="5" y="8" width="30" height="16" rx="8"/><path d="M5 16H35"/>',
 bamboo:'<path d="M16 2H24V30H16ZM13 7H27V10H13ZM13 24H27V27H13Z"/>',
 sticks:'<path d="M2 9L38 12V15L2 12ZM2 23L38 19V22L2 26Z"/>',
 lantern:'<rect x="13" y="1" width="14" height="30"/><ellipse cx="20" cy="16" rx="12" ry="13"/><path d="M9 13H31M9 19H31"/>',
 bowl:'<path d="M3 10Q20 15 37 10Q31 29 20 29T3 10Z"/><ellipse cx="20" cy="10" rx="17" ry="5"/>',
 sushi:'<rect x="6" y="14" width="28" height="11" rx="4"/><rect x="3" y="7" width="34" height="10" rx="5"/><path d="M13 8L10 16M21 8L18 16M29 8L26 16"/>',
 koi:'<path d="M2 7L12 13Q27 1 38 16Q27 31 12 19L2 25Z"/><circle cx="31" cy="14" r="2" fill="#443333"/>',
 umbrella:'<path d="M2 19Q20 -9 38 19H2ZM19 19H21V30H19Z"/>',
 tile:'<path d="M2 21Q5 6 8 21Q11 6 14 21Q17 6 20 21Q23 6 26 21Q29 6 32 21Q35 6 38 21Z"/>',
 bike:'<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="7"/><circle cx="31" cy="21" r="7"/><path d="M9 21L15 11H27L19 21H9M19 21L14 7H10M31 21L26 6H31"/></g>',
 croissant:'<path d="M2 24Q4 5 20 5T38 24Q28 16 20 16T2 24M14 6L16 16M26 6L24 16"/>',
 flame:'<path d="M20 2 Q35 20 27 28 Q18 37 9 26 Q3 18 12 10 L15 18Z"/>',
 log:'<rect x="3" y="9" width="34" height="15" rx="7"/><circle cx="30" cy="16.5" r="6" fill="none"/>',
 pane:'<path fill-rule="evenodd" d="M2 6H38V26H2Z M5 9V23H18V9Z M22 9V23H35V9Z"/>',
 bough:'<path d="M2 16L9 8L14 11L19 5L24 11L32 7L38 16L32 24L24 21L19 27L14 21L9 24Z"/>',
 leaf:'<path d="M3 17Q18 -3 37 14Q24 33 3 17Z"/><path d="M6 17L32 15" fill="none"/>',
 cup:'<circle cx="31" cy="15" r="6"/><path d="M5 9H29L26 26H9Z"/><ellipse cx="17" cy="9" rx="12" ry="4" fill="#654538"/>',
 vinyl:'<ellipse cx="20" cy="16" rx="17" ry="11"/><ellipse cx="20" cy="16" rx="5" ry="3" fill="#f9cc73"/>',
 pillow:'<rect x="2" y="9" width="36" height="14" rx="7"/>',
 book:'<path d="M2 7Q12 5 20 9Q28 5 38 7V24Q30 22 20 26Q10 22 2 24Z"/><path d="M20 9V26"/>',
 flower:'<path d="M15 10C13 -1 27 -1 25 10C37 4 39 19 28 18C36 29 21 34 20 23C15 35 3 28 12 18C0 19 3 4 15 10Z"/><circle cx="20" cy="16" r="4" fill="#ffcd53"/>',
 grille:'<rect x="2" y="7" width="36" height="18" rx="2"/><path d="M8 9V23M14 9V23M20 9V23M26 9V23M32 9V23" stroke-width="3"/>',
 wheels:'<circle cx="11" cy="16" r="9"/><circle cx="29" cy="16" r="9"/><circle cx="11" cy="16" r="3" fill="#ccc"/><circle cx="29" cy="16" r="3" fill="#ccc"/>'
}
export function thumbnail({type,color}){
 const icon=symbols[profile(type)?.[0]]
 if(icon)return '<svg aria-hidden="true" viewBox="0 0 40 32" style="fill:'+color+';color:'+color+';stroke:#39271977;stroke-width:1.1">'+icon+'</svg>'
 const {w,d,h,kind}=parts[type]
 const H=h*4,L=kind==='Eğim'?3:H
 const point=(x,z,y)=>[(x-z)*14,(x+z)*7-y]
 const poly=(...pts)=>'<polygon points="'+pts.join(' ')+'"/>'
 let art=poly(point(0,d,0),point(w,d,0),point(w,0,0),point(w,0,L),point(0,0,H),point(0,d,H))
 art+='<g fill="#432416" opacity=".24">'+poly(point(w,d,0),point(w,0,0),point(w,0,L),point(w,d,L))+'</g>'
 art+='<g fill="white" opacity=".24">'+poly(point(0,0,H),point(0,d,H),point(1,d,H),point(w,d,L),point(w,0,L),point(1,0,H))+'</g>'
 const oval=(x,y,r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+r/2+'"/>'
 if(kind==='Yuvarlak'){
  art=''
  for(let i=0;i<=H;i++)art+=oval(0,w*7-i,w*10)
  art+='<g fill="white" opacity=".24">'+oval(0,w*7-H,w*10)+'</g>'
 }
 if(kind!=='Karo')for(let x=0;x<(kind==='Eğim'?1:w);x++)for(let z=0;z<d;z++){
  const [u,v]=point(x+.5,z+.5,H)
  art+=oval(u,v,5)+oval(u,v-3,5)+'<g fill="white" opacity=".4">'+oval(u,v-3,5)+'</g>'
 }
 return '<svg aria-hidden="true" viewBox="'+[-14*d-3,-H-5,(w+d)*14+6,(w+d)*7+H+9].join(' ')+'" style="fill:'+color+';stroke:#44271933;stroke-width:.45">'+art+'</svg>'
}
export function catalog(getRecent,select){
 const box=el('catalog')
 function card(p,recent=false){
  const {kind,d,w}=parts[p.type],b=document.createElement('button')
  b.title=kind+' '+d+' × '+w
  b.innerHTML=thumbnail(p)+d+' × '+w
  b.setAttribute('aria-pressed',choice.type===p.type&&choice.color===p.color)
  b.onclick=()=>{select(p);box.hidden=true}
  el(recent?'recentCards':'cards').append(b)
 }
 function show(kind){
  el('groups').replaceChildren()
  el('cards').replaceChildren()
  for(const name of new Set(parts.map(p=>p.kind))){
   const b=document.createElement('button')
   b.textContent=name
   b.setAttribute('aria-pressed',name===kind)
   b.onclick=()=>show(name)
   el('groups').append(b)
  }
  parts.forEach((p,type)=>{if(p.kind===kind)card({...choice,type})})
  el('recent').innerHTML=getRecent().length?'Son kullanılanlar<div id="recentCards"></div>':''
  getRecent().forEach(p=>card(p,true))
 }
 el('catalogOpen').onclick=()=>{
  box.hidden=!box.hidden
  if(!box.hidden){show(parts[choice.type].kind);box.scrollTop=0}
 }
 el('closeCatalog').onclick=()=>box.hidden=true
 document.addEventListener('pointerdown',e=>{
  if(!box.contains(e.target)&&e.target!==el('catalogOpen'))box.hidden=true
 })
}
