import {parts} from './rules.js'
import {home} from './scene.js'
export const choice={type:6,r:0,color:'#ef775d'}
export const palette={'Mercan':choice.color,'Bal':'#ffbd42','Vanilya':'#fff3d7','Fıstık':'#9dcc65','Çam':'#35836a','Deniz':'#47bcb8','Gökyüzü':'#78bce7','Yaban mersini':'#5265a3','Leylak':'#b298de','Gül':'#f598ae','Kakao':'#935844','Kömür':'#43424a'}
const el=id=>document.getElementById(id)
export function setup(refresh,rotate){
 const kind=el('kind'),dims=el('dims')
 for(const name of new Set(parts.map(p=>p.kind)))kind.add(new Option(name,name))
 function options(){
  dims.replaceChildren()
  parts.forEach(({kind:name,w,d},index)=>{
   if(kind.value===name)dims.add(new Option(d+' × '+w,index))
  })
 }
 options()
 dims.value=choice.type
 dims.onchange=()=>{choice.type=Number(dims.value);refresh("part")}
 kind.onchange=()=>{options();dims.onchange()}
 for(const [name,color] of Object.entries(palette)){
  const button=document.createElement('button')
  button.style.setProperty('--color',color)
  button.dataset.color=color;button.title=name
  button.setAttribute('aria-label',name)
  button.onclick=()=>{choice.color=color;refresh("color")}
  el('colors').append(button)
 }
 el('rotate').onclick=rotate
 el('home').onclick=()=>{home();refresh("home")}
 const tips=el('tips'),help=el('help')
 function guide(touch){
  tips.classList.toggle('touch',touch)
  el('mouseHelp').setAttribute('aria-pressed',!touch)
  el('touchHelp').setAttribute('aria-pressed',touch)
 }
 guide(matchMedia('(pointer:coarse)').matches)
 el('mouseHelp').onclick=()=>guide(false)
 el('touchHelp').onclick=()=>guide(true)
 help.onclick=()=>{tips.hidden=!tips.hidden}
 el('closeHelp').onclick=()=>{tips.hidden=true;help.focus()}
 new MutationObserver(()=>help.setAttribute('aria-expanded',!tips.hidden)).observe(tips,{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('pointerdown',e=>{
  if(!tips.hidden&&!tips.contains(e.target)&&!help.contains(e.target))tips.hidden=true
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!tips.hidden&&!document.querySelector('dialog[open]')){
   e.stopPropagation()
   el('closeHelp').click()
  }
 },true)
 el('loading').hidden=true
}
let noticeTimer
export function report(message){
 const info=el('info')
 clearTimeout(noticeTimer)
 const notice=document.body.classList.contains('modelTools')&&!message?.endsWith(' alındı')&&!['Sepetten parça al','İç mekân için sepete topla','Masadan parça al','Yerleştirmeye hazır','Yeni konumu seç','Konum seç','Parça takıldı'].includes(message)
 info.classList.toggle('notice',notice)
 if(notice)noticeTimer=setTimeout(()=>info.classList.remove('notice'),1800)
 const name=Object.keys(palette).find(key=>palette[key]===choice.color)
 for(const b of el('colors').children)b.setAttribute('aria-pressed',b.dataset.color===choice.color)
 el('info').style.setProperty('--color',choice.color)
 document.querySelector('#info span').textContent=document.body.classList.contains("puzzle")?message:name+" · "+message
}
export function matchPart(p){
 const {kind}=parts[p.type]
 el('kind').value=kind
 el('kind').dispatchEvent(new Event('change'))
 el('dims').value=p.type
 Object.assign(choice,{type:p.type,r:p.r,color:p.color})
}
export function toolbar(run){
 const icons={
  place:['Tak','M12 4v16M4 12h16'],
  select:['Seç','M4 3l16 9-7 1-4 7z'],
  move:['Taşı','M2 12h20M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3'],
  paint:['Boya','M4 12l8-8 8 8-8 8zM6 12h12M6 3l7 7M21 17v2'],
  copy:['Kopyala','M8 8h12v13H8zM5 16H3V3h12v2'],
  remove:['Sök','M4 6h16M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7'],
  guide:['Hizala','M8 3v18M16 3v18M3 8h18M3 16h18'],
  undo:['Geri al','M9 4L3 10l6 6M3 10h11q7 0 7 9'],
  redo:['Yinele','M15 4l6 6-6 6M21 10H10q-7 0-7 9']
 }
 for(const [id,[label,path]] of Object.entries(icons)){
  const b=document.createElement('button')
  b.id=id
  b.title=label
  b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+label
  b.onclick=()=>run(id)
  el('tools').append(b)
 }
}
