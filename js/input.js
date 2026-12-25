import * as T from 'three'
import {controls,camera,renderer} from './scene.js'

export function bind(api){
 const photo=()=>document.body.classList.contains('photo')
 const canvas=renderer.domElement, fingers=new Set()
 let start,boardDrag,drag=false,orbit=false,touch=false
 let rightPress=null
 const moved=e=>Math.hypot(e.clientX-rightPress.clientX,e.clientY-rightPress.clientY)>5
 const holdMs=340
 canvas.addEventListener('pointerdown',e=>{
  if(document.body.classList.contains('marking'))return
  if(photo())return
  fingers.add(e.pointerId)
  touch=e.pointerType==='touch'
  rightPress=e.pointerType==='mouse'&&e.button===2&&fingers.size===1?e:null
  if(fingers.size>1||e.button!==0){
   start=null
   if(!touch&&!rightPress)api.hide()
   return
  }
  canvas.setPointerCapture(e.pointerId)
  start=e
  drag=false
  boardDrag=touch?api.touchStart(e):null
  orbit=touch&&!boardDrag
  controls.touches.ONE=orbit?T.TOUCH.ROTATE:null
 },true)
 // Decide before OrbitControls sees any movement. Small finger jitter is a tap.
 canvas.addEventListener('pointermove',e=>{
  if(rightPress&&e.pointerId===rightPress.pointerId){
   if(!moved(e)){e.stopImmediatePropagation();return}
   rightPress=null
  }
  if(e.pointerType!=='touch'||!start||start.pointerId!==e.pointerId||photo())return
  if(!drag){
   if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<9){
    e.stopImmediatePropagation()
    return
   }
   drag=true
   if(boardDrag===null)orbit=e.timeStamp-start.timeStamp<holdMs||!api.canDrag(start)
   if(!orbit&&!boardDrag)api.begin(start)
  }
  if(!orbit){
   e.stopImmediatePropagation()
   api.hover(e,!boardDrag)
  }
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
   if(!orbit&&!boardDrag)api.begin(start)
  }
  if(drag&&!orbit)api.hover(e,true)
 }
 canvas.onpointerup=e=>{
  if(photo())return
  fingers.delete(e.pointerId)
  if(rightPress&&e.pointerId===rightPress.pointerId){
   const click=e.button===2&&!moved(e)&&e.timeStamp-rightPress.timeStamp<450
   rightPress=null
   if(click)api.rightClick(e)
  }
  if(start&&start.pointerId===e.pointerId&&!(drag&&orbit)){
   const swipe=e.pointerType==='touch'&&!drag&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>=9
   if(!swipe)api.release(e,drag,boardDrag)
  }
  start=null
 }
 canvas.onpointercancel=e=>{
  rightPress=null
  if(photo())return
  fingers.delete(e.pointerId)
  start=null
  if(e.pointerType==='touch')api.hide()
  else api.cancel()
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
 controls.addEventListener('change',()=>touch?api.cameraMoved():api.hide())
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
