import {thumbnail} from './catalog.js'
import {tr} from './language.js'
const el=id=>document.getElementById(id)
function groups(pieces,ids){
 const map=new Map()
 for(const id of ids){
  const p=pieces[id],key=p.type+p.color
  if(!map.has(key))map.set(key,{p,ids:[]})
  map.get(key).ids.push(id)
 }
 return map
}
export function basketUI(describe,action,locked){
 const dialog=el('basketDialog'),list=el('basketList'),trash=el('unpack')
 let removal=false,render=()=>{}
 function toggle(on){
  removal=on
  trash.setAttribute('aria-pressed',String(on))
  el('basketHelp').textContent=on?'Masaya geri göndermek için bir parça seç.':'Bir grup seç. Her yerleştirmede sıradaki parça eline gelir.'
 }
 el('basketButton').onclick=()=>{
  toggle(false)
  render()
  dialog.showModal()
 }
 dialog.onclick=e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }
 el('basketClose').onclick=()=>dialog.close()
 trash.onclick=()=>toggle(!removal)
 el('pack').onclick=()=>action('add')
 function item(tag,p,count){
  const node=document.createElement(tag),name=document.createElement('span'),qty=document.createElement('strong')
  node.innerHTML=thumbnail(p)
  name.textContent=describe(p)
  qty.textContent=count
  node.append(name,qty)
  return node
 }
 return (pieces,ids,missing,held)=>{
  const stock=groups(pieces,ids)
  el('basketCount').textContent=ids.length
  el('basketSize').textContent=ids.length+' / 30'
  el('pack').hidden=held==null
  el('basketButton').setAttribute('aria-label',tr('Sepet')+' '+ids.length)
  const needs=el('needs')
  const required=groups(missing,missing.keys())
  const strip=el('layerStrip')
  const items=[]
  needs.replaceChildren()
  needs.parentElement.hidden=!required.size
  for(const [key,{p,ids}] of required){
   const n=stock.get(key)?.ids.length||0
   const row=item('div',p,ids.length+' / '+n)
   row.classList.toggle('enough',n>=ids.length)
   needs.append(row)
   const chip=row.cloneNode(true)
   chip.title=chip.textContent
   chip.querySelector('strong').textContent='×'+ids.length
   items.push(chip)
  }
  if(!items.length)items.push(el('progress').textContent)
  strip.replaceChildren(...items)
  render=()=>{
   list.replaceChildren()
   trash.disabled=!ids.length
   el('basketHelp').hidden=!ids.length
   if(!ids.length){toggle(false);list.textContent='Sepet boş';return}
   for(const {p,ids} of stock.values()){
    const id=ids.find(i=>!locked(i))
    const button=item('button',p,'×'+ids.length)
    button.disabled=id==null
    button.onclick=async e=>{
     const sendingBack=removal
     button.disabled=true
     if(await action(sendingBack?'return':'take',id,e)&&!sendingBack)dialog.close()
     if(dialog.open)render()
    }
    list.append(button)
   }
  }
  if(dialog.open)render()
 }
}
