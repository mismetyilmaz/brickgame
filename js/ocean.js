import * as T from 'three'
import {renderer,scene} from './scene.js'
import {prefs} from './preferences.js'
import {structure} from './windmill.js'
import {unit} from './bricks.js'
import {bounds} from './rules.js'
import {submerge} from './audio.js'
import {pose} from './ocean-route.js'

const titles=['Kum ve kayalıklar','Mercan bahçesi','Tropikal balıklar','Batık korsan gemisi','Deniz kaplumbağaları','Denizanaları','Mavi balina','Araştırma istasyonu','Cam akvaryum']
const el=id=>document.getElementById(id)
const H=3*unit
export function ocean(pieces){
 const root=new T.Group(),tank=new T.Group(),stages=[],swimmers=[],owned=new Set()
 root.name='Okyanus'
 root.add(tank)
 const groups=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const pause=el('pauseMill'),dive=el('goDive'),dialog=el('diveView'),follow=el('trackFish')
 let phase=0,last=-1,t=0,paused=false,night,reduced,complete=false
 const own=item=>(owned.add(item),item)
 const material=color=>own(new T.MeshStandardMaterial({color,roughness:.42}))
 const dark=material(0x182b45),brass=material(0xffbf49),white=material(0xfff5de)
 const luminous=material(0xffffff),glow=material(0xffffff),timber=material(0x844735)
 const cube=own(new T.BoxGeometry()),ball=own(new T.SphereGeometry(1,10,8))
 function add(parent,node,x=0,y=0,z=0){
  node.position.set(x,y,z);parent.add(node);return node
 }
 function shape(parent,geo,mat,x,y,z,w,h,d){
  const mesh=add(parent,new T.Mesh(geo,mat),x,y,z)
  mesh.scale.set(w,h,d);return mesh
 }
 function bricks(parent,rows,mat){
  if(!rows.length)return
  const node=structure(rows,mat)
  own(node.userData.material);parent.add(node)
 }
 function finish(n){
  const rows=groups[n-1]
  const group=stages[n]=add(tank,new T.Group())
  if(n===1){bricks(group,rows);return}
  group.position.y=7*H
  if(n===2){
   for(const side of [false,true]){
    const reef=add(group,new T.Group(),0,0,side?-42:-40)
    bricks(reef,rows.filter(p=>(p.z>=54)===side),glow)
   }
  }else if(n===4){
   group.position.z=-26
   bricks(group,rows)
   for(const x of [-18,-14,-10])shape(group,ball,brass,x,4.5,23.98,.77,.77,.18)
   const flag=shape(group,cube,dark,-10,19,17,4,3,.16)
   flag.rotation.z=-.13
   shape(group,ball,white,-10,19.3,17.18,.74,.65,.13)
   for(const side of [-1,1])shape(group,cube,white,-10,18.3,17.19,2,.2,.1).rotation.z=side*.4
   for(let j=0;j<5;j++)shape(group,cube,white,-15,12.8+j,17+.5*Math.sin(j*.75),3.8,.99,.27)
  }else if(n===8){
   group.position.z=-26
   bricks(group,rows.filter(p=>!['#47bcb8','#79c8da'].includes(p.color)))
   bricks(group,rows.filter(p=>['#47bcb8','#79c8da'].includes(p.color)),luminous)
   shape(group,cube,white,13,19,18,.36,5,.36)
   shape(group,ball,brass,13,21.7,18,.68,.68,.68)
  }
 }
 function creature(id,rows){
  const body=add(tank,new T.Group()),jelly=id.startsWith('jelly'),turtle=id.startsWith('turtle'),whale=id==='whale'
  body.name=id;body.visible=false
  const boxes=rows.map(bounds)
  const cx=(Math.min(...boxes.map(b=>b.x))+Math.max(...boxes.map(b=>b.X)))/2
  const cz=(Math.min(...boxes.map(b=>b.z))+Math.max(...boxes.map(b=>b.Z)))/2
  const cy=Math.max(...boxes.map(b=>b.Y))*unit/2
  const pivot=(a,b,c)=>{
   const joint=add(body,new T.Group(),a-cx,b-cy,c-cz)
   add(joint,new T.Group(),32-a,-b,32-c)
   return joint
  }
  const fins=[],core=[],strands=[]
  for(const p of rows){
   if(whale?p.x<21:turtle?p.z<46||p.z>=56:!jelly&&p.x<cx-5)fins.push(p)
   else core.push(p)
  }
  const center=add(body,new T.Group(),32-cx,-cy,32-cz)
  bricks(center,core,jelly?luminous:undefined)
  const joints=[]
  if(turtle){
   for(const side of [-1,1]){
    const joint=pivot(cx,1,cz+side*5)
    bricks(joint.children[0],fins.filter(p=>(p.z<cz)===(side<0)))
    joints.push(joint)
   }
  }else if(jelly){
   for(let k=0;k<7;k++){
    const a=k*2*Math.PI/7
    const strand=add(body,new T.Group(),3*Math.cos(a),-cy,3*Math.sin(a))
    const len=5+k%3
    shape(strand,cube,luminous,0,-len/2,0,.44,len,.44)
    strands.push(strand)
   }
  }else{
   const joint=pivot(whale?21:cx-5,cy,cz)
   bricks(joint.children[0],fins)
   joints.push(joint)
  }
  if(whale||turtle)for(const side of [-1,1]){
   const a=whale?10:8,z=side*(whale?6.04:3)
   shape(body,ball,white,a,0,z,.91,.91,.29)
   shape(body,ball,dark,a+.23,.1,z+side*.19,.6,.63,.21)
  }
  const scale=whale?.84:turtle?.49:jelly?.56:.42
  body.scale.setScalar(scale)
  swimmers.push({id,rows,body,joints,strands,scale})
 }
 for(const id of new Set(pieces.map(p=>p.part).filter(Boolean)))creature(id,pieces.filter(p=>p.part===id))
 // Identical bricks may be swapped. Only the occupied target cell identifies
 // which swimmer a placed brick belongs to, even after undo or a saved game.
 const swimmerAt=new Map()
 const cell=(stage,p)=>stage+'/'+p.x+','+p.y+','+p.z
 for(const {rows,body} of swimmers){
  for(const p of rows)swimmerAt.set(cell(p.phase,p),body)
 }
 const glass=own(new T.MeshBasicMaterial({color:0x54dce7,transparent:true,depthWrite:false,opacity:.14,side:T.DoubleSide}))
 const water=shape(tank,cube,glass,0,33,-11,56,52,34)
 const frame=add(tank,new T.Group())
 for(const z of [-29,7])shape(frame,cube,dark,0,60,z,60,1.6,2)
 for(const x of [-29,29])shape(frame,cube,dark,x,60,-11,2,1.6,36)
 const ripple=own(new T.MeshBasicMaterial({color:0xb8f8ff,transparent:true,opacity:.24,depthWrite:false}))
 const glints=Array.from({length:21},(_,i)=>shape(tank,cube,ripple,0,59.1,-26+i*1.5,2+i%6,.08,.23))
 const bubbles=add(tank,new T.InstancedMesh(ball,ripple,96))
 bubbles.frustumCulled=false
 const light=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:{value:0}},
  vertexShader:`varying vec2 v;
   void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;
   uniform float time;
   void main(){
    float a=sin(v.x*.8+time+sin(v.y*.6-time));
    float b=cos(v.y*.9-time*.7+cos(v.x*.5+time));
    float k=1.-smoothstep(.0,.22,abs(a+b*.85));
    gl_FragColor=vec4(.6,.94,1.,.13*k);
   }`
 }))
 const floorLight=add(tank,new T.Mesh(own(new T.PlaneGeometry(56,34)),light),0,7*H+.21,-11)
 floorLight.rotation.x=-Math.PI/2
 const transform=new T.Matrix4()
 function animate(){
  light.uniforms.time.value=t*.55
  for(const {body,id,joints,strands,scale} of swimmers){
   if(!body.visible)continue
   const [x,y,z,yaw]=pose(id,t)
   body.position.set(x,y,z);body.rotation.y=yaw
   if(strands.length){
    body.scale.y=scale*(1+.13*Math.sin(t*2.8+x))
    strands.forEach((s,k)=>s.rotation.z=.18*Math.sin(t*2+k+x))
   }else if(joints.length===2){
    joints.forEach((s,k)=>s.rotation.x=(k?1:-1)*.45*Math.sin(t*2+x*.1))
   }else if(id==='whale')joints[0].rotation.z=.23*Math.sin(t*1.55)
   else joints[0].rotation.y=.45*Math.sin(t*6+x)
  }
  for(let i=0;i<96;i++){
   const y=(t*(2+i%4)+i*17.3)%50+8,r=.12+.07*(i%4)
   bubbles.setMatrixAt(i,transform.makeScale(r,r,r).setPosition((i%4-1.5)*14+Math.sin(t+i),y,-26+i%5))
  }
  bubbles.instanceMatrix.needsUpdate=true
  glints.forEach((g,i)=>{
   g.position.x=19*Math.sin(i*18+t*.21)
   g.rotation.y=.13*Math.sin(i+t)
  })
 }
 const sea=new T.Scene(),lens=new T.PerspectiveCamera(72,1,.15,130)
 const sky=new T.HemisphereLight(0xbbffff,0x5d91ac,2.1)
 const sun=add(sea,new T.DirectionalLight(0xfff4d6,2.8),12,46,20)
 sea.add(sky)
 const eye=new T.Vector3(0,27,4)
 let yaw=0,pitch=0,drag,target=null,move=0
 function view(){
  lens.aspect=innerWidth/innerHeight
  lens.updateProjectionMatrix()
  if(target?.visible){
   const {x,y,z}=target.position
   lens.position.set(Math.max(-26,Math.min(26,x*.78)),y+2,Math.min(4.8,z+10))
   lens.lookAt(x,y,z)
  }else{
   lens.position.copy(eye)
   lens.rotation.set(pitch,yaw,0,'YXZ')
  }
  renderer.render(sea,lens)
 }
 function release(){
  move=0;drag=null;target=null
  follow.setAttribute('aria-pressed','false')
 }
 function surface(){
  if(scene.userData.dive!==view)return
  release()
  delete scene.userData.dive
  root.add(tank)
  submerge(false)
  document.body.classList.remove('diving')
  last=-1
 }
 dive.onclick=()=>{
  if(dialog.open)return
  eye.set(0,27,4);yaw=pitch=0
  sea.add(tank)
  scene.userData.dive=view
  submerge(true)
  document.body.classList.add('diving')
  dialog.showModal()
  last=-1
 }
 el('surface').onclick=()=>dialog.close()
 dialog.onclose=surface
 follow.onclick=()=>{
  const fish=swimmers.filter(c=>c.id.startsWith('fish')&&c.body.visible)
  const index=fish.findIndex(c=>c.body===target)
  release()
  target=fish[index+1]?.body
  follow.setAttribute('aria-pressed',!!target)
 }
 dialog.onpointerdown=e=>{
  const button=e.target.closest('button')
  if(button&&!button.dataset.swim)return
  release()
  e.target.setPointerCapture(e.pointerId)
  if(button)move=Number(button.dataset.swim)
  else drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}
 }
 dialog.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  yaw=drag.yaw+(drag.x-e.clientX)*.006
  pitch=Math.max(-1.45,Math.min(1.45,drag.pitch+(drag.y-e.clientY)*.006))
 }
 dialog.onpointerup=dialog.onpointercancel=()=>{drag=null;move=0}
 function swim(dt){
  eye.x=Math.max(-26,Math.min(26,eye.x-Math.sin(yaw)*Math.cos(pitch)*dt))
  eye.z=Math.max(-26,Math.min(4.8,eye.z-Math.cos(yaw)*Math.cos(pitch)*dt))
  eye.y=Math.max(10,Math.min(57,eye.y+Math.sin(pitch)*dt))
 }
 dialog.onkeydown=e=>{
  if(['w','s','ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();release();swim(['w','ArrowUp'].includes(e.key)?1:-1)
  }
 }
 return {
  setup(){
   scene.add(root)
   pause.textContent='Akışı durdur'
   pause.onclick=()=>{
    paused=!paused
    pause.textContent=paused?'Akışı başlat':'Akışı durdur'
    last=-1
   }
  },
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/9 · '+titles[phase-1]},
  moving:p=>swimmerAt.get(cell(phase,p))?.visible===true,
  clear(p){
   if(phase===1)return true
   const b=bounds(p)
   return b.X<=4||p.x>=60||b.Z<=4||p.z>=38
  },
  change(missing){
   const next=missing.values().next().value?.phase||9
   const changed=phase!==next
   let dirty=changed||complete!==!missing.size
   complete=!missing.size
   phase=next
   for(const c of swimmers){
    const ready=c.rows.every(p=>!missing.has(p))
    if(c.body.visible!==ready)dirty=true
    c.body.visible=ready
   }
   if(!dirty)return false
   for(const n of [1,2,4,8])if(n<phase&&!stages[n])finish(n)
   stages.forEach((m,n)=>m.visible=n<phase)
   tank.visible=phase>1
   frame.visible=complete
   water.visible=complete&&!dialog.open
   glints.forEach(g=>g.visible=complete)
   dive.hidden=phase<2
   pause.hidden=phase<2
   follow.hidden=!swimmers.some(c=>c.id.startsWith('fish')&&c.body.visible)
   if(dialog.open&&phase<2)dialog.close()
   last=-1;animate()
   renderer.shadowMap.needsUpdate=true
   return changed
  },
  tick(now){
   const darkMode=scene.userData.environment===2
   const dt=last<0?0:Math.min(.1,(now-last)/1000)
   if(!dialog.open&&last>=0&&night===darkMode&&reduced===prefs.reduced&&(paused||phase<2||reduced||now-last<32))return false
   if(night!==darkMode){
    night=darkMode
    glow.emissive.setHex(night?0x753455:0)
    luminous.emissive.setHex(night?0x348eac:0x092129)
    const color=night?0x062244:0x107492
    sea.background=new T.Color(color)
    sea.fog=new T.FogExp2(color,night?.035:.024)
    sky.intensity=night?1:2.1
    sun.intensity=night?.9:2.8
   }
   reduced=prefs.reduced
   water.visible=complete&&!dialog.open
   if(dialog.open&&move)swim(dt*move*9)
   if(!paused&&!reduced)t+=dt
   last=now;animate()
   return true
  },
  dispose(){
   if(dialog.open)dialog.close()
   surface()
   root.removeFromParent()
   for(const b of [pause,dive]){b.hidden=true;b.onclick=null}
   follow.onclick=el('surface').onclick=null
   dialog.onclose=dialog.onkeydown=dialog.onpointerdown=dialog.onpointermove=dialog.onpointerup=dialog.onpointercancel=null
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const m of owned)m.dispose()
  }
 }
}
