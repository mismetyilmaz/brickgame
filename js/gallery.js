import {tr} from './language.js'
const el=id=>document.getElementById(id)
const categories=['Tümü','Sabit','Yaşayan','Mega']
const category=m=>m.pieces.length>=10000?3:m.living?2:1
const fold=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
const cover=m=>'./assets/models/'+encodeURIComponent(m.file.replace(/\.json$/,'.webp'))

export function roomCover(model){
 const button=el('roomGallery')
 button.replaceChildren()
 if(model){
  const img=new Image()
  img.alt=''
  img.onerror=()=>img.remove()
  img.src=cover(model)
  button.append(img)
 }
 const label=document.createElement('strong')
 label.textContent=model?.name||'Serbest mod'
 button.append(label)
 if(!button.disabled){
  const action=document.createElement('span')
  action.textContent='Model seç'
  button.append(action)
 }
}

export function gallery(items,pick,{room=false,current}={}){
 const dialog=el('modelMenu'),list=el('modelList'),search=el('modelSearch'),filters=el('modelFilters')
 const footer=el('freeMode')
 let active=0
 el('galleryTools').hidden=false
 search.value=''
 filters.replaceChildren()
 const ordered=items.slice().sort((a,b)=>category(a)-category(b))
 const cards=ordered.map(m=>{
  const button=document.createElement('button')
  button.className='modelCard'
  button.dataset.file=m.file
  if(m.file===current)button.setAttribute('aria-current','true')
  const image=new Image()
  image.alt=''
  image.loading='lazy'
  image.decoding='async'
  image.onerror=()=>{image.onerror=null;image.src='./assets/welcome.svg'}
  image.src=cover(m)
  const title=document.createElement('strong'),meta=document.createElement('span')
  title.textContent=m.name
  meta.textContent=(category(m)===1?m.level:categories[category(m)])+' · '+m.pieces.length+' parça'
  button.append(image,title,meta)
  button.onclick=()=>pick(m)
  return {button,group:category(m),key:fold(m.name+' '+tr(m.name)+' '+tr(m.level)+' '+m.pieces.length)}
 })
 function draw(){
  const query=fold(search.value.trim())
  const results=cards.filter(c=>(!active||active===c.group)&&c.key.includes(query))
  list.replaceChildren(...results.map(c=>c.button))
  if(!results.length)list.textContent='Eşleşen model yok.'
  el('modelCount').textContent=results.length
  Array.from(filters.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
  list.scrollTop=0
 }
 categories.forEach((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{active=i;draw()}
  filters.append(button)
 })
 search.oninput=draw
 if(room){
  footer.hidden=false
  footer.textContent='Serbest mod'
  footer.onclick=()=>pick(null)
 }
 draw()
 if(!dialog.open)dialog.showModal()
}
