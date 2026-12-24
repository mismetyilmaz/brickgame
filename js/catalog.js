import {parts} from './rules.js'
import {choice} from './ui.js'
const el=id=>document.getElementById(id)
export function thumbnail({type,color}){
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
