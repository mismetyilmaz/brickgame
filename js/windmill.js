import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {geometry,position,unit} from './bricks.js'
import {prefs} from './preferences.js'
import {coveredTops} from './coverage.js'
import {size} from './rules.js'
import {sound} from './audio.js'
import {portrait} from './guide.js'
const el=id=>document.getElementById(id)
export function structure(pieces,mat=new T.MeshStandardMaterial({roughness:.37})){
 const root=new T.Group(),dummy=new T.Object3D()

 const covered=coveredTops(pieces),groups=new Map()
 for(const piece of pieces){
  const shape=geometry(piece.type,covered(piece))
  if(!groups.has(shape))groups.set(shape,[])
  groups.get(shape).push(piece)
 }
 for(const [shape,rows] of groups){
  const mesh=new T.InstancedMesh(shape,mat,rows.length)
  rows.forEach((p,i)=>{
   position(dummy,p)
   dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix)
   mesh.setColorAt(i,new T.Color(p.color))
  })
  mesh.receiveShadow=true
  root.add(mesh)
 }
 root.userData.material=mat
 return root
}
export function windmill(pieces,install,refresh,kind='windmill'){
 const wheel=kind==='wheel',clock=kind==='clock'
 const groups=[1,2,3,4].map(n=>pieces.filter(p=>p.phase===n))
 const [tower,blades,joints]=groups
 const body=structure(tower),rotor=structure(blades.filter(p=>p.pod==null&&!p.hand))
 const hands=[]
 if(clock){
  for(const name of ['hour','minute']){
   const pivot=new T.Group()
   pivot.name=name
   const hand=structure(blades.filter(p=>p.hand===name),rotor.userData.material)
   // Centre the common stud on the axle before turning the dial upright.
   hand.position.set(.5,0,.5)
   pivot.add(hand)
   hands.push(pivot)
   rotor.add(pivot)
  }
 }
 let minutes=610
 function showTime(){
  hands[0].rotation.y=-minutes*Math.PI/360
  hands[1].rotation.y=Math.PI/2-minutes*Math.PI/30
 }
 if(clock)showTime()
 const cabins=[]
 if(wheel){
  for(let i=0;i<8;i++){
   const cabin=structure(blades.filter(p=>p.pod===i),rotor.userData.material)
   const pivot=new T.Group()
   new T.Box3().setFromObject(cabin).getCenter(pivot.position)
   cabin.position.copy(pivot.position).negate()
   pivot.add(cabin)
   rotor.add(pivot)
   cabins.push(pivot)
  }
 }
 const hub=new T.Mesh(new T.CylinderGeometry(.78,.78,wheel?1.7:2.65,20),new T.MeshStandardMaterial({color:'#935844'}))
 hub.rotation.x=Math.PI/2
 hub.position.set(0,(clock?17:wheel?15:14)*3*unit,clock?1.15:wheel?-1.5:3.05)
 rotor.position.set(0,hub.position.y,clock?2.45:wheel?-1:4.25)
 rotor.rotation.order='ZXY'
 rotor.rotation.x=Math.PI/2
 rotor.rotation.z=wheel||clock?0:.65
 rotor.name='Windmill rotor'
 body.name='Windmill tower'
 const nodes=[body,rotor]
 const buttons=[el('mountBody'),el('mountRotor')]
 buttons[0].querySelector('span').textContent=clock?'Saat kulesi':wheel?'Dönme dolap ayağı':'Değirmen gövdesi'
 buttons[1].querySelector('span').textContent=clock?'Saat kadranı':wheel?'Çark ve kabinler':'Pervane'
 const pause=el('pauseMill'),action=el('millAction')
 let phase=0,installed=-1,selected=false,paused=prefs.reduced,reduced=prefs.reduced,last=0
 const end=joints.map(p=>pieces.indexOf(p))
 // Grab the footprint on the board, then the spindle on the built support.
 const footprint=new T.Box3().setFromObject(body).getCenter(new T.Vector3())
 footprint.y=0
 const ground=new T.Plane(new T.Vector3(0,1,0),0)
 const facade=new T.Plane(new T.Vector3(0,0,1),-rotor.position.z)
 const ray=new T.Raycaster(),point=new T.Vector3()
 const pin=new T.Mesh(new T.RingGeometry(.72,1,40),new T.MeshBasicMaterial({
  color:0xffda73,depthTest:false,transparent:true,side:T.DoubleSide
 }))
 pin.renderOrder=20
 let preview,settling
 function clearPreview(){
  if(!preview)return
  scene.remove(preview,pin)
  preview.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
  preview.userData.material.dispose()
  preview=null
 }
 function pickStructure(){
  clearPreview()
  const target=nodes[installed]
  pin.position.copy(installed?rotor.position:footprint)
  pin.rotation.x=installed?0:-Math.PI/2
  pin.material.color.setHex(0xffda73)
  scene.add(pin)
  sound('lift',joints[installed])
  preview=target.clone()
  const material=new T.MeshStandardMaterial({transparent:true,opacity:.86,roughness:.4})
  preview.userData.material=material
  preview.traverse(m=>{if(m.isInstancedMesh)m.material=material})
  scene.add(preview)
  preview.position.x-=wheel?3:5
  if(installed)preview.position.z+=.45
  else preview.position.y=.24
  preview.name='Assembly preview'
 }
 function aim(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const pos=preview.position
  const tolerance=T.MathUtils.clamp(24*(camera.top-camera.bottom)/(camera.zoom*innerHeight),1,2.2)
  let snap=false
  if(!installed){
   if(!ray.ray.intersectPlane(ground,point))return false
   const limit=size/2
   // Keep the offset between the footprint centre and the board origin.
   pos.set(Math.round(T.MathUtils.clamp(point.x,-limit,limit)-footprint.x),.24,
           Math.round(T.MathUtils.clamp(point.z,-limit,limit)-footprint.z))
   snap=point.distanceTo(footprint)<=tolerance
  }else{
   // Use the actual front bricks for height and lateral alignment. Bridge
   // openings in the frame with the vertical plane through the spindle.
   const contact=ray.intersectObject(body,true)[0]
   if(contact)point.copy(contact.point)
   else if(!ray.ray.intersectPlane(facade,point))return false
   const axle=rotor.position
   const dx=Math.round(T.MathUtils.clamp(point.x,-size/2,size/2))
   const dy=Math.round((point.y-axle.y)/(3*unit))*3*unit
   pos.set(dx,T.MathUtils.clamp(axle.y+dy,11,26),Math.max(axle.z+.35,point.z+.45))
   snap=ray.ray.distanceToPoint(axle)<=tolerance
  }
  if(snap)pos.copy(nodes[installed].position)
  pin.material.color.setHex(snap?0x77ffac:0xffda73)
  preview.userData.material.emissive.setHex(snap?0x207548:0)
  refresh()
  return snap
 }
 function redraw(){
  body.visible=phase>=3
  hub.visible=body.visible&&installed>0
  rotor.visible=phase>=3&&installed>=1
  nodes.forEach((node,i)=>{
   const ghost=i>=installed
   const mat=node.userData.material
   mat.transparent=ghost
   mat.depthWrite=!ghost
   mat.opacity=ghost?(selected?.54:.21):1
   mat.needsUpdate=true
   node.children.forEach(m=>m.castShadow=!ghost&&node===body)
  })
  buttons.forEach((button,i)=>{
   button.hidden=phase<=i+1
   button.disabled=phase!==3||installed!==i
   button.querySelector('small').textContent=installed>i?'Takıldı':button.disabled?'Sepette':'Seç'
  })
  el('builtParts').hidden=phase<2
  action.hidden=phase!==3
  action.textContent=selected?'Hedefe sürükle · İptal':installed?(clock?'Sepetten kadranı al':wheel?'Sepetten çarkı al':'Sepetten pervaneyi al'):'Sepetten gövdeyi al'
  pause.hidden=phase!==4
  pause.textContent=clock?(paused?'Saati çalıştır':'Saati durdur'):wheel?(paused?'Çarkı çalıştır':'Çarkı durdur'):paused?'Pervaneyi çalıştır':'Pervaneyi durdur'
  refresh()
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>{
   if(phase!==3||i!==installed)return
   el('basketDialog').close()
   pickStructure()
   selected=true
   redraw()
  }
 })
 action.onclick=()=>{
  if(phase!==3)return
  if(!selected){el('basketButton').click();return}
  clearPreview()
  selected=false
  redraw()
 }
 pause.onclick=()=>{paused=!paused;redraw()}
 function focus(){
  controls.target.set(0,clock?17:10,-1)
  camera.position.set(13,36,48)
  controls.update()
  camera.zoom=Math.min(camera.top/(clock?26:19),camera.right/16)
  camera.updateProjectionMatrix()
  refresh()
 }
 return {
  get phase(){return phase},
  get assembling(){return phase===3},
  get stage(){return groups[phase-1]},
  active:id=>pieces[id]?.phase===phase,
  get carrying(){return !!preview},
  move(e){if(preview)aim(e)},
  mount(e,drag){
   if(phase!==3)return false
   if(preview&&(drag||e.pointerType==='mouse')&&aim(e))install({...joints[installed],id:end[installed]})
   return true
  },
  change(missing){
   let next=1
   while(next<4&&!groups[next-1].some(p=>missing.has(p)))next++
   const count=Number(!missing.has(joints[0]))+Number(!missing.has(joints[1]))
   if(next===phase&&installed===count)return false
   const changed=next!==phase
   if(phase&&next===phase+1&&phase<=2&&!prefs.reduced){
    const thumb=buttons[phase-1].querySelector('canvas')
    const fly=document.createElement('canvas')
    fly.width=thumb.width;fly.height=thumb.height
    fly.getContext('2d').drawImage(thumb,0,0)
    fly.className='millFly'
    document.body.append(fly)
    const b=el('basketButton').getBoundingClientRect()
    fly.animate([{transform:'scale(1.2)'},{transform:'translate('+(b.x+b.width/2-innerWidth/2)+'px,'+(b.y+b.height/2-innerHeight/2)+'px) scale(.15)'}],{duration:820,easing:'ease-in-out'}).onfinish=()=>fly.remove()
   }
   if(phase===3&&count===installed+1&&!prefs.reduced){
    settling={node:nodes[installed],axis:installed?'z':'y',start:performance.now()}
   }
   clearPreview()
   renderer.shadowMap.needsUpdate=true
   phase=next;installed=count;selected=false
   el('basketDialog').close()
   redraw()
   return changed
  },
  setup(){
   nodes.forEach((node,i)=>portrait(node,buttons[i].querySelector('canvas')))
   scene.add(body,hub,rotor)
   redraw()
  },
  focus,
  tick(now){
   const dt=Math.min(.1,(now-last)/1000)
   last=now
   if(settling){
    const {node,axis,start}=settling
    const t=T.MathUtils.clamp((now-start)/210,0,1)
    node.scale[axis]=1-.045*Math.sin(t*Math.PI*2)*(1-t)
    if(t<1)return true
    node.scale[axis]=1
    settling=null
    refresh()
   }
   if(phase!==4)return false
   const fade=!clock&&!!el('putBack').offsetWidth
   const mat=rotor.userData.material
   if(mat.transparent!==fade){
    mat.transparent=fade;mat.opacity=fade?.24:1;mat.depthWrite=!fade;mat.needsUpdate=true
    refresh()
   }
   if(reduced!==prefs.reduced){paused=reduced=prefs.reduced;redraw()}
   if(paused)return false
   if(clock){
    minutes=(minutes+dt*2)%720
    showTime()
    return true
   }
   rotor.rotation.z-=dt*(wheel?.116:.19)
   // The flat build turns upright around X, so local Y is the axle.
   for(const pivot of cabins)pivot.rotation.y=-rotor.rotation.z
   return true
  },
  dispose(){
   clearPreview()
   scene.remove(body,hub,rotor)
   hub.geometry.dispose();hub.material.dispose()
   for(const node of nodes){
    node.userData.material.dispose()
    node.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   }
   action.hidden=pause.hidden=el('builtParts').hidden=true
   action.onclick=pause.onclick=null
   buttons.forEach(b=>b.onclick=null)
  }
 }
}
