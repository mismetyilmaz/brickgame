import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {geometry,position,unit} from './bricks.js'
import {prefs} from './preferences.js'
import {portrait} from './guide.js'
const el=id=>document.getElementById(id)
function structure(pieces,mat=new T.MeshStandardMaterial({roughness:.37})){
 const root=new T.Group(),dummy=new T.Object3D()

 for(const type of new Set(pieces.map(p=>p.type))){
  const rows=pieces.filter(p=>p.type===type)
  const mesh=new T.InstancedMesh(geometry(type),mat,rows.length)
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
export function windmill(pieces,install,refresh,wheel=false){
 const groups=[1,2,3,4].map(n=>pieces.filter(p=>p.phase===n))
 const [tower,blades,joints]=groups
 const body=structure(tower),rotor=structure(blades.filter(p=>p.pod==null))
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
 hub.position.set(0,(wheel?15:14)*3*unit,wheel?-1.5:3.05)
 rotor.position.set(0,hub.position.y,wheel?-1:4.25)
 rotor.rotation.order='ZXY'
 rotor.rotation.x=Math.PI/2
 rotor.rotation.z=wheel?0:.65
 rotor.name='Windmill rotor'
 body.name='Windmill tower'
 const nodes=[body,rotor]
 const buttons=[el('mountBody'),el('mountRotor')]
 buttons[0].querySelector('span').textContent=wheel?'Dönme dolap ayağı':'Değirmen gövdesi'
 buttons[1].querySelector('span').textContent=wheel?'Çark ve kabinler':'Pervane'
 const pause=el('pauseMill'),action=el('millAction')
 let phase=0,installed=-1,selected=false,paused=prefs.reduced,reduced=prefs.reduced,last=0
 const end=joints.map(p=>pieces.indexOf(p))
 let preview,center
 function clearPreview(){
  if(!preview)return
  scene.remove(preview)
  preview.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
  preview.userData.material.dispose()
  preview=null
 }
 function pickStructure(){
  clearPreview()
  const target=nodes[installed]
  center=new T.Box3().setFromObject(target).getCenter(new T.Vector3())
  preview=target.clone()
  const material=new T.MeshStandardMaterial({transparent:true,opacity:.86,roughness:.4})
  preview.userData.material=material
  preview.traverse(m=>{if(m.isInstancedMesh)m.material=material})
  scene.add(preview)
  const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion)
  preview.position.addScaledVector(right,-.42*camera.right/camera.zoom)
 }
 // Move in the plane through the assembly centre parallel to the screen.
 function aim(e){
  const projected=center.clone().project(camera)
  const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2
  const distance=Math.hypot((x-projected.x)*innerWidth/2,(y-projected.y)*innerHeight/2)
  const snap=distance<=Math.max(40,Math.min(innerWidth,innerHeight)*.115)
  preview.position.copy(nodes[installed].position)
  if(!snap)preview.position.add(new T.Vector3(x,y,projected.z).unproject(camera).sub(center))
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
  action.textContent=selected?'Hedefe sürükle · İptal':installed?(wheel?'Sepetten çarkı al':'Sepetten pervaneyi al'):'Sepetten gövdeyi al'
  pause.hidden=phase!==4
  pause.textContent=wheel?(paused?'Çarkı çalıştır':'Çarkı durdur'):paused?'Pervaneyi çalıştır':'Pervaneyi durdur'
  renderer.shadowMap.needsUpdate=true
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
  controls.target.set(0,10,-1)
  camera.position.set(13,19,48)
  controls.update()
  camera.zoom=Math.min(camera.top/19,camera.right/16)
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
   if(preview&&drag&&aim(e))install({...joints[installed],id:end[installed]})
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
   clearPreview()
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
   if(phase!==4)return false
   const fade=!!el('putBack').offsetWidth
   const mat=rotor.userData.material
   if(mat.transparent!==fade){
    mat.transparent=fade;mat.opacity=fade?.24:1;mat.depthWrite=!fade;mat.needsUpdate=true
    refresh()
   }
   if(reduced!==prefs.reduced){paused=reduced=prefs.reduced;redraw()}
   if(paused)return false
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
