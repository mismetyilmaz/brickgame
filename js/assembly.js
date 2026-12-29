import * as T from 'three'
import {camera,controls} from './scene.js'
import {prefs} from './preferences.js'
import {sound} from './audio.js'

// Orthographic screen plane through the mounting point, independent of model scale.
export function assembly(world,part,label,commit,refresh){
 const ghost=part.clone()
 const tint=new T.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false,color:0xfff3be,opacity:.45})
 ghost.traverse(m=>{if(m.isMesh){
  m.material=tint;m.instanceColor=null;m.renderOrder=12
 }})
 world.add(ghost,part)
 world.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(ghost)
 const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 const panel=document.createElement('dialog')
 panel.id='assembly'
 panel.innerHTML='<div><button>⌂</button><strong></strong></div><i></i><p aria-live="polite"></p>'
 const en=prefs.lang==='en',home=panel.querySelector('button'),tip=panel.querySelector('p')
 const hint=en?'Drag the section to its glow or tap the target':'Bölümü ışığa sürükle veya hedefe dokun'
 tip.textContent=hint
 home.setAttribute('aria-label',en?'Home':'Ana sayfa')
 home.onclick=()=>document.getElementById('goHome').click()
 panel.querySelector('strong').textContent=label
 panel.oncancel=e=>e.preventDefault()
 document.body.append(panel)
 document.body.classList.add('mounting')
 panel.showModal()
 const enabled=controls.enabled
 controls.enabled=false
 let pointer,dx,dy,near,busy=false,scale,targetY,rest,start=performance.now()
 function move(x,y){
  near=Math.hypot(x-innerWidth/2,y-targetY)<Math.max(44,Math.min(innerWidth,innerHeight)*.115)
  panel.classList.toggle('ready',near)
  tint.color.set(near?0x69ffc1:0xfff3be)
  // Bring the carried module forward without changing its projected size.
  part.position.set((x-innerWidth/2)*scale,(targetY-y)*scale,Math.max(68,size.length()+8,innerHeight*scale*1.15))
   .applyQuaternion(camera.quaternion).divide(world.scale)
  refresh()
 }
 function focus(){
  pointer=null
  const dir=new T.Vector3(.43,.66,1).normalize()
  const width=camera.right-camera.left,height=camera.top-camera.bottom
  camera.zoom=T.MathUtils.clamp(Math.min(width*.75/(size.x+.41*size.z),height*.245/(size.y+.54*size.z+.22*size.x)),controls.minZoom,controls.maxZoom)
  scale=height/camera.zoom/innerHeight
  targetY=innerHeight*.34;rest=innerHeight*.70
  camera.position.copy(center).addScaledVector(dir,160)
  camera.lookAt(center)
  controls.target.copy(center).add(new T.Vector3(0,-.17*height/camera.zoom,0).applyQuaternion(camera.quaternion))
  camera.position.copy(controls.target).addScaledVector(dir,160)
  camera.updateProjectionMatrix();controls.update()
  move(innerWidth/2,rest)
 }
 async function place(){
  if(busy)return
  busy=true
  move(innerWidth/2,targetY)
  try{
   await commit()
   sound('snap',{type:8})
  }catch{
   busy=false
   tip.textContent=en?'Try again when connected':'Bağlantını kontrol edip tekrar dene'
   move(innerWidth/2,rest)
  }
 }
 panel.onpointerdown=e=>{
  if(busy||e.button!==0||pointer!=null||e.target.closest('button'))return
  pointer=e.pointerId
  panel.setPointerCapture(pointer)
  dx=e.clientX-innerWidth/2;dy=e.clientY-rest
  if(Math.abs(dy)>innerHeight*.15)dx=dy=0
  move(e.clientX-dx,e.clientY-dy)
 }
 panel.onpointermove=e=>{if(pointer===e.pointerId)move(e.clientX-dx,e.clientY-dy)}
 panel.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  pointer=null
  move(e.clientX-dx,e.clientY-dy)
  if(near||Math.hypot(e.clientX-innerWidth/2,e.clientY-targetY)<44)place()
  else move(innerWidth/2,rest)
 }
 panel.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;move(innerWidth/2,rest)}
 }
 panel.tabIndex=-1;panel.focus()
 panel.onkeydown=e=>{
  if(e.key==='Enter'&&e.target===panel){e.preventDefault();place()}
 }
 addEventListener('resize',focus)
 return {focus,tick(now){
  if(prefs.reduced||now-start>1100)return false
  tint.opacity=.45+.17*Math.sin((now-start)*Math.PI/550)
  return true
 },dispose(){
  removeEventListener('resize',focus)
  controls.enabled=enabled
  panel.close();panel.remove();document.body.classList.remove('mounting')
  for(const group of [part,ghost]){
   group.removeFromParent()
   group.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
  }
  tint.dispose()
 }}
}
