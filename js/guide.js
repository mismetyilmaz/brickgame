import * as T from 'three'
import {geometry,paint,position,unit} from './bricks.js'
import {bounds} from './rules.js'
import {camera,controls,scene} from './scene.js'
let renderer,angle=.55,redraw,pending=false
function queueMini(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  if(!document.hidden&&renderer.domElement.getClientRects().length)redraw()
 })
}
document.addEventListener("visibilitychange",()=>{if(renderer&&!document.hidden)queueMini()})
export function mini(pieces){
 const canvas=document.getElementById('mini')
 if(!renderer){
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  // Keep the small guide sharp even when it starts inside a collapsed panel.
  renderer.setDrawingBufferSize(320,260,Math.min(devicePixelRatio,3))
  new ResizeObserver(queueMini).observe(canvas)
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{
   if(canvas.hasPointerCapture(e.pointerId)){angle+=e.movementX*.025;queueMini()}
  }
 }
 const world=new T.Scene(),light=new T.DirectionalLight(0xfff5df,2)
 light.position.set(4,8,5)
 world.add(light,new T.HemisphereLight(0xffffff,0xffd0bd,1.9))
 const models=pieces.map(p=>{
  const m=new T.Mesh(geometry(p.type),paint(p.color))
  position(m,p)
  world.add(m)
  return m
 })
 const box=new T.Box3().setFromObject(world),center=box.getCenter(new T.Vector3())
 const h=box.getBoundingSphere(new T.Sphere()).radius*1.03
 const cam=new T.OrthographicCamera(-h*1.23,h*1.23,h,-h,.1,120)
 redraw=()=>{
  cam.position.set(Math.sin(angle)*36,19,Math.cos(angle)*36).add(center)
  cam.lookAt(center)
  renderer.render(world,cam)
 }
 let shown
 return layer=>{
  if(layer===shown)return
  shown=layer
  models.forEach((m,i)=>{m.visible=pieces[i].y<=layer})
  queueMini()
 }
}
import {prefs} from './preferences.js'
import {melody} from './audio.js'
export {unlock} from './audio.js'
export function celebrate(pieces,refresh,kind){
 melody()
 if(prefs.reduced)return
 const height=kind==='wizard'?38:kind==='kakao'?28:kind==='ame'?28:kind==='paris'?32:kind==='cabin'?26:kind==='cruise'?19:kind==='hotel'?66:kind==='tower'?58:kind==='valley'?28:kind==='port'?22:kind==='flight'?22:kind==='aquarium'?60:kind==="tree"?72:kind==="sky"?60:Math.max(...pieces.map(p=>bounds(p).Y))*unit
 const glow=new T.PointLight(0xffe2a2,0,45)
 glow.position.set(3,height+3,4)
 scene.add(glow)
 const start=performance.now()
 let frame
 function stop(){
  cancelAnimationFrame(frame)
  scene.remove(glow)
  controls.removeEventListener('start',stop)
  refresh()
 }
 function spin(now){
  if(prefs.reduced)return stop()
  const t=Math.min(1,(now-start)/11000),a=t*Math.PI*2+.5
  glow.intensity=100*Math.sin(Math.PI*t)
  controls.target.set(0,height*.5,kind==='aquarium'?-9:kind==="sky"?-4:0)
  camera.position.set(32*Math.sin(a),height*.5+17,32*Math.cos(a))
  camera.zoom=Math.min(2,(camera.top-camera.bottom)/Math.max(16,height+6),(camera.right-camera.left)/18)
  if(kind==="wizard"||kind==="kakao"||kind==="ame"||kind==="paris"||kind==="cabin"||kind==="cruise")camera.zoom=Math.min((camera.top-camera.bottom)/86,(camera.right-camera.left)/96)
  if(kind==="hotel"||kind==="tower")camera.zoom=Math.min((camera.top-camera.bottom)/86,(camera.right-camera.left)/65)
  if(kind==="valley"||kind==="port"||kind==="flight"||kind==="aquarium"||kind==="sky"||kind==="tree")camera.zoom=Math.min((camera.top-camera.bottom)/90,(camera.right-camera.left)/100)
  camera.updateProjectionMatrix()
  controls.update()
  refresh()
  if(t<1)frame=requestAnimationFrame(spin)
  else stop()
 }
 controls.addEventListener('start',stop)
 frame=requestAnimationFrame(spin)
 return stop
}

// Render just the held brick when the viewing direction changes, without
// redrawing the entire model in the layer guide.
let held
export function drawHeld(canvas,p,r){
 if(!held){
  const surface=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  surface.setSize(288,288,false)
  const world=new T.Scene(),light=new T.DirectionalLight(0xfff5df,2.2)
  light.position.set(4,9,5)
  const brick=new T.Mesh(geometry(p.type),paint(p.color))
  world.add(brick,light,new T.HemisphereLight(0xffffff,0xffd0bd,1.8))
  held={surface,world,brick,view:new T.OrthographicCamera(-1,1,1,-1,.1,50)}
 }
 const {surface,world,brick,view}=held
 const shape=geometry(p.type),color=paint(p.color)
 if(held.ready&&brick.geometry===shape&&brick.material===color&&brick.rotation.y===r*Math.PI/2&&1-Math.abs(view.quaternion.dot(camera.quaternion))<1e-7)return
 held.ready=true
 brick.geometry=shape
 brick.material=color
 brick.rotation.y=r*Math.PI/2
 const box=new T.Box3().setFromObject(brick)
 const center=box.getCenter(new T.Vector3())
 view.quaternion.copy(camera.quaternion)
 view.position.set(0,0,16).applyQuaternion(view.quaternion).add(center)
 view.updateMatrixWorld()
 const span=box.applyMatrix4(view.matrixWorldInverse).getSize(new T.Vector3())
 view.zoom=1.84/Math.max(span.x,span.y)
 view.updateProjectionMatrix()
 surface.render(world,view)
}

export function portrait(root,canvas){
 const world=new T.Scene()
 const light=new T.DirectionalLight(0xfff4dd,2)
 light.position.set(5,12,9)
 world.add(root,light,new T.HemisphereLight(0xffffff,0xffdebc,2))
 const box=new T.Box3().setFromObject(root),center=box.getCenter(new T.Vector3())
 const h=box.getSize(new T.Vector3()).length()*.49
 const cam=new T.OrthographicCamera(-h*1.23,h*1.23,h,-h,.1,120)
 cam.position.set(14,12,44).add(center)
 cam.lookAt(center)
 renderer.render(world,cam)
 canvas.getContext('2d').drawImage(renderer.domElement,0,0,canvas.width,canvas.height)
 world.remove(root)
 queueMini()
}
