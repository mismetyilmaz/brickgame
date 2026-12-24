import * as T from 'three'
import {controls,camera,renderer} from './scene.js'

export function bind(api){
 const photo=()=>document.body.classList.contains('photo')
 const canvas=renderer.domElement, fingers=new Set()
 let start,drag=false,orbit=false
 canvas.addEventListener('pointerdown',e=>{
  if(document.body.classList.contains('marking'))return
  if(photo())return
  fingers.add(e.pointerId)
  const touch=e.pointerType==='touch'
  if(fingers.size>1||e.button!==0){
   start=null
   api.hide()
   return
  }
  canvas.setPointerCapture(e.pointerId)
  start=e
  drag=false
  orbit=touch&&!api.canDrag(e)
  controls.touches.ONE=orbit?T.TOUCH.ROTATE:null
 },true)
 canvas.onpointermove=e=>{
  if(photo())return
  if(document.body.classList.contains('marking'))return
  if(!start){
   if(!e.buttons&&!fingers.size&&e.pointerType==='mouse')api.hover(e)
   return
  }
  if(!drag&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>7){
   drag=true
   if(!orbit)api.begin(start)
  }
  if(drag&&!orbit)api.hover(e,true)
 }
 canvas.onpointerup=e=>{
  if(photo())return
  fingers.delete(e.pointerId)
  if(start&&!(drag&&orbit))api.release(e,drag)
  start=null
 }
 canvas.onpointercancel=e=>{
  if(photo())return
  fingers.delete(e.pointerId)
  start=null
  api.cancel()
 }
 canvas.onpointerleave=e=>{if(!start)api.leave(e)}
 canvas.addEventListener('wheel',e=>{
  if(photo())return
  if(e.shiftKey){
   e.preventDefault()
   e.stopImmediatePropagation()
   api.rotate()
  }else api.hide()
 },{capture:true,passive:false})
 canvas.oncontextmenu=e=>e.preventDefault()
 controls.addEventListener('change',api.hide)
 addEventListener('keydown',e=>{
  if(e.target.closest?.('#chatPanel')||document.querySelector('dialog[open]'))return
  if(photo()){
   if(e.key==='Escape')document.getElementById('back').click()
   return
  }
  if(e.key==='Escape')document.getElementById('catalog').hidden=true
  const key=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey){
   if(key==='z'||key==='y'){
    e.preventDefault()
    api.history(key==='y'||e.shiftKey)
   }
   return
  }
  if(key==='escape')api.cancel()
  if(key==='r'&&!e.repeat)api.rotate()
  if(key==='delete')api.remove()
  if(['w','a','s','d'].includes(key)){
   const v=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0)
   if(key==='w'||key==='s')v.crossVectors(camera.up,v)
   v.multiplyScalar((key==='w'||key==='d'?1:-1)*.55/camera.zoom)
   camera.position.add(v)
   controls.target.add(v)
   controls.update()
  }
 })
}
