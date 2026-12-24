import {thumbnail} from './catalog.js'
import * as T from 'three'
import {camera,renderer} from './scene.js'
import {parts} from './rules.js'
export function peers(room,held){
 const tags=new Map(),pings=new Map(),ray=new T.Raycaster()
 let last=-Infinity,timer,latest={x:0,z:0},placing=false
 const plane=new T.Plane(new T.Vector3(0,1,0),0)
 function project(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const p=ray.ray.intersectPlane(plane,new T.Vector3())
  const pack=n=>Math.max(-100000,Math.min(100000,Math.round(n*100)))
  return {x:pack(p.x),z:pack(p.z)}
 }
 function send(){
  timer=null
  last=performance.now()
  if(!room.connected||!latest)return
  const piece=held()
  room.signal({...latest,type:piece?.type??-1,color:piece?.color||'#ffffff',r:piece?.r||0}).catch(()=>{})
 }
 function push(){
  if(!timer)timer=setTimeout(send,Math.max(1,101-performance.now()+last))
 }
 const canvas=renderer.domElement
 canvas.addEventListener('pointermove',e=>{latest=project(e);push()})
 canvas.addEventListener('pointerdown',e=>{
  latest=project(e)
  if(!placing)return
  e.stopImmediatePropagation()
  placing=false
  document.body.classList.remove('marking')
  react(0)
 },true)
 const icons=['📍','❤️','👏','🌱','✨','👍']
 const bar=document.getElementById('emotes')
 function react(icon){
  room.react({...latest||{x:0,z:0},icon}).catch(()=>{})
  bar.hidden=true
 }
 icons.forEach((icon,i)=>{
  const button=document.createElement('button')
  button.textContent=icon
  button.title=i?'Tepki gönder':'Buraya bak'
  button.onclick=()=>{
   if(i)react(i)
   else{placing=true;document.body.classList.add('marking');bar.hidden=true}
  }
  bar.append(button)
 })
 function tag(uid){
  const el=document.createElement('div')
  el.className='peer'
  const person=room.seats.find(p=>p.uid===uid)
  el.style.setProperty('--peer',person?.color||'#36775c')
  el.textContent=person?.name||'Oyuncu'
  document.body.append(el)
  return el
 }
 const vec=new T.Vector3()
 function locate(node,x,z){
  vec.set(x/100,0,z/100).project(camera)
  node.style.transform='translate('+((vec.x+1)*innerWidth/2)+'px,'+((1-vec.y)*innerHeight/2)+'px)'
 }
 function animate(){
  for(const t of tags.values()){
   t.x+=(t.to.x-t.x)*.22
   t.z+=(t.to.z-t.z)*.22
   locate(t.node,t.x,t.z)
  }
  for(const p of pings.values())locate(p.node,p.x,p.z)
  requestAnimationFrame(animate)
 }
 animate()
 return {push,signals(data){
  for(const [id,t] of tags)if(!data[id]){t.node.remove();tags.delete(id)}
  for(const [uid,s] of Object.entries(data)){
   if(uid===room.uid)continue
   if(!tags.has(uid))tags.set(uid,{node:tag(uid),x:s.x,z:s.z})
   const t=tags.get(uid),p=parts[s.type]
   t.to=s
   t.node.querySelector('span')?.remove()
   if(p){
    const span=document.createElement('span')
    span.innerHTML=thumbnail(s)
    span.append(p.kind+' '+(s.r%2?p.w:p.d)+'×'+(s.r%2?p.d:p.w))
    t.node.append(span)
   }
  }
 },reactions(data){
  for(const [uid,p] of Object.entries(data)){
   if(Date.now()-p.time>5000||pings.get(uid)?.time===p.time)continue
   pings.get(uid)?.node.remove()
   const node=tag(uid)
   node.textContent+=' '+icons[p.icon]
   node.classList.add('ping')
   pings.set(uid,{...p,node})
   setTimeout(()=>node.remove(),3500)
  }
 }}
}
