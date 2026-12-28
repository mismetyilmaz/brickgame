import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const titles=['Resepsiyon', 'Günaydın restoranı', 'Pastane', 'Kütüphane', 'Sinema', 'Spor salonu', 'Lavanta odası', 'Spa', 'Gül süiti', 'Kış bahçesi', 'Panorama süiti', 'Çatı havuzu ve pist']
const el=id=>document.getElementById(id)
const section=36*unit
const cream=0xfff3d7,navy=0x304163,red=0xed5643,gold=0xffbd42,iron=0x505567
export function hotel(pieces,refresh){
 const world=new T.Group(),owned=new Set()
 world.name='Dikey Yaşam Oteli'
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node);node.position.set(x,y,z);return node
 }
 const group=(parent,...args)=>add(parent,new T.Group(),...args)
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const stages=titles.map(()=>group(world))
 const own=item=>(owned.add(item),item)
 const cube=own(new T.BoxGeometry()),plastic=own(new T.MeshStandardMaterial({roughness:.42}))
 const dummy=new T.Object3D()
 function pool(parent,count,mat=plastic){
  const m=add(parent,new T.InstancedMesh(cube,mat,count))
  m.frustumCulled=false
  return m
 }
 function set(m,i,x,y,z,w,h,d,c,angle=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.z=angle
  dummy.updateMatrix()
  m.setMatrixAt(i,dummy.matrix)
  if(c!=null)m.setColorAt(i,new T.Color(c))
 }
 function detail(parent,items,mat){
  const m=pool(parent,items.length,mat)
  items.forEach((a,i)=>set(m,i,...a))
  return m
 }
 const light=own(new T.MeshBasicMaterial())
 const accents=[red,0x47bcb8,gold,0x35836a,red,0x5265a3,0xb298de,0x79c8da,0xf598ae,0x9dcc65,0x247e99,cream]
 const guests=[],lights=[]
 const person=(parent,i)=>{
  const g=group(parent)
  const skin=[0xffce9b,0xc48159,0xf3a978][i%3]
  detail(g,[[0,3.6,0,1.62,1.55,1.35,skin],[0,4.43,0,1.8,.58,1.56,i%2?navy:0x743b30],[0,2,0,1.6,1.72,1.18,accents[(i+3)%11]],
   ...[-1,1].flatMap(s=>[[s*.33,3.7,.69,.17,.24,.08,navy],[s*.96,2.05,0,.32,1.38,.87,skin]])])
  const legs=[-1,1].map(s=>{
   const leg=group(g,s*.44,1.22,0)
   detail(leg,[[0,-.6,0,.69,1.2,.9,navy]])
   return leg
  })
  return {g,legs}
 }
 stages.forEach((stage,i)=>{
  stage.position.y=section*i
  add(stage,structure(rows[i],plastic),0,0,-16)
  if(i===11)return
  const items=[],lit=[]
  const box=(...row)=>items.push(row)
  for(const s of [-1,1]){
   box(s*19,.45,1,2.5,.72,.72,navy)
   box(s*20,section/2,1,.55,section,.55,navy)
   box(s*17,section/2,5.15,1.68,section,.4,cream)
   box(s*17,section-.94,5.35,2,.7,.48,gold)
   box(s*11,8.9,1,.16,1.5,.16,iron)
   lit.push([s*11,8.1,1,2,.68,1.4,0xffdb8d])
  }
  box(0,.45,5.2,36,.63,.45,accents[i])
  box(0,1.05,3.3,25,.12,2.9,accents[i])
  for(const x of [-11,9]){
   for(const dx of [-3,0,3])box(x+dx,5.35,-2.9,.2,4.9,.2,cream)
   box(x,5.5,-2.87,6,.18,.24,cream)
  }
  // A recessed doorway just behind the open corridor.
  const doorX=[0,0,0,12,-13,0,0,-8,0,0,0][i]
  const door=group(stage,doorX,1,1.35)
  detail(door,[[0,3,0,3.8,6,.32,navy],[0,6.2,0,4.4,.43,.6,gold],...[-1,1].map(s=>[s*2,3,0,.31,6,.6,cream])])
  const {g,legs}=person(stage,i)
  guests.push({g,legs,doorX})
  if(i===0){
   box(-9,4.8,0,3,1.9,.5,navy)
   box(-9,4.8,.3,2.4,1.33,.15,0x79c8da)
   for(let k=-2;k<=2;k++)lit.push([k*2.3,8.25,-2.5,1.4,1.4,.3,gold])
  }
  if(i===1)for(const x of [-13,-5,3,11]){
   box(x,3,0,3,.22,1.6,cream);box(x,3.42,0,1,.72,1,gold)
  }
  if(i===2)for(let x=-15;x<14;x+=3){
   box(x,3.28,.2,1.8,.86,1.4,x%2?0xf598ae:cream)
   box(x,3.82,.2,.65,.32,.6,red)
  }
  if(i===3)for(let x=-15;x<12;x+=1.2)for(const y of [3.3,6.24])box(x,y,-.95,.8,1.66,.4,accents[Math.floor(x+2*y+20)%11])
  if(i===4){
   box(2,4.5,-.94,10,4.75,.24,navy)
   box(4,5,-.74,1.7,1.7,.28,gold)
   for(let j=0;j<8;j++)box(j-2,3.1,-.72,.98,1+Math.sin(j),.32,0x47bcb8)
  }
  if(i===5)for(const x of [-13,-5,3,11]){
   box(x,4,-1,4.5,.36,.6,iron)
   for(const s of [-1,1])box(x+s*2,4,-1,.8,1.8,1.8,navy)
  }
  if([6,8,10].includes(i))for(const x of [-10,8]){
   box(x,3.4,.24,9,1,1.8,accents[i])
   for(const s of [-1,1])box(x+s*2.25,4.12,-.5,3.75,.76,1.54,cream)
  }
  if(i===7)for(const x of [-13,-1,11])box(x,3,-.15,5.2,.3,2.8,0x47bcb8)
  if(i===9)for(let x=-14;x<=10;x+=3)box(x,3.3,.45,1,.9,1,accents[(x+14)%11])
  detail(stage,items)
  lights.push(detail(stage,lit,light))
 })
 const lifts=[-1,1].map((side,i)=>{
  const lift=group(world,side*20,0,3.3)
  lift.name='Asansör '+i
  detail(lift,[[0,.36,0,4.6,.72,4.2,gold],[0,6.2,0,4.6,.66,4.2,navy],[0,3.4,-1.9,4.1,5.5,.26,0x47bcb8],...[-1,1].map(s=>[s*2,3.45,1.88,.31,5.6,.3,iron])])
  person(lift,i+2).g.position.y=.72
  return lift
 })
 const cart=group(stages[0],0,1,3.3)
 detail(cart,[[0,.52,0,4.7,.35,1.8,gold],[0,1.45,0,3,1.5,1.64,red],[.42,2.55,0,2,.76,1.35,navy],[0,3.88,0,4.4,.27,.36,gold],...[-1,1].flatMap(s=>[[2*s,2.15,0,.24,3.4,.35,gold],[1.5*s,.22,0,.62,.44,1.32,iron]])])
 const roof=group(stages[11],10,2,-1)
 detail(roof,[[-1.5,.15,0,.74,.2,5,cream],[1.5,.15,0,.74,.2,5,cream],[0,.15,0,3,.2,.76,cream]])
 const swimmer=group(stages[11],-10,2.14,-1)
 detail(swimmer,[[0,0,0,2,.48,1,cream],[.6,.38,0,.9,.7,.94,0xffcd92],[.6,.8,0,1,.4,1,red]])
 const heli=group(roof),rotor=group(heli,0,3,0)
 detail(heli,[[0,1,0,4,2,2.2,red],[1.66,1.53,0,1.9,1.44,2.25,navy],[-3,1,0,5,.65,.65,red],[-5,1.8,0,.78,2,.5,gold],[0,2.5,0,.4,1,.4,iron],[0,-.1,1,4,.3,.35,iron],[0,-.1,-1,4,.3,.35,iron]])
 detail(rotor,[[0,0,0,10,.16,.48,iron],[0,0,0,.48,.16,10,iron]])
 const pause=el('pauseMill'),watch=el('followTrain')
 let phase=0,done=false,t=0,last=-1,paused=false,night,restore,shift=0,previous=0
 function animate(){
  const count=done?12:phase-1
  lifts.forEach((lift,i)=>{
   lift.visible=count>0
   const max=Math.max(1,count-1),u=(t*.33+i*max)%(2*max)
   const k=Math.min(u,2*max-u),f=Math.max(0,Math.min(1,(k%1-.18)/.64))
   lift.position.y=count<2?0:section*(Math.floor(k)+f*f*(3-2*f))
  })
  guests.forEach(({g,legs,doorX},i)=>{
   if(i>=count)return
   const u=(t*.065+i*.32)%1,a=Math.min(u,1-u)
   g.visible=a>.045
   const walk=Math.max(0,(a-.12)/.38)
   g.position.set(doorX+(Math.abs(doorX)>6?-doorX:(i%2?-13:13))*walk,1.12,1.32+Math.min(1,a/.12)*2.1)
   g.rotation.y=a<.12?(u>.5?Math.PI:0):Math.sign(g.position.x-doorX)*(u>.5?-1:1)*1.22
   legs[0].rotation.x=.48*Math.sin(7*t+i);legs[1].rotation.x=-legs[0].rotation.x
   lights[i].visible=night||i%2===0
  })
  cart.position.x=-8+5*Math.sin(.44*t)
  swimmer.position.x=-10+2.75*Math.sin(t)
  const a=t*.31,f=Math.max(0,Math.sin(a))
  heli.position.set(9*f*Math.cos(a*4),.64+9*f,9*f*Math.sin(a*4))
  heli.rotation.y=-4*a
  rotor.rotation.y=t*13
 }
 function resetWatch(){
  restore=null
  watch.textContent='Oteli izle'
 }
 return {
  setup(){
   scene.add(world)
   pause.hidden=false
   pause.textContent='Oteli durdur'
   pause.onclick=()=>{paused=!paused;last=-1;pause.textContent=paused?'Oteli çalıştır':'Oteli durdur'}
   watch.onclick=()=>{
    if(restore){
     camera.position.copy(restore.eye);controls.target.copy(restore.at);camera.zoom=restore.zoom
     resetWatch()
    }else{
     restore={eye:camera.position.clone(),at:controls.target.clone(),zoom:camera.zoom}
     watch.textContent='İnşaata dön'
     const h=(done?12:phase-1)*section*world.scale.y
     controls.target.set(0,h/2,world.position.z)
     camera.position.copy(controls.target).add(new T.Vector3(16,8,82))
     camera.zoom=Math.max(controls.minZoom,Math.min((camera.top-camera.bottom)/(h+22),(camera.right-camera.left)/39))
    }
    camera.updateProjectionMatrix();controls.update();refresh()
   }
  },
  resetWatch(){resetWatch();shift=0},
  get phase(){return phase},
  get stage(){return rows[phase-1]},
  get label(){return phase+'/12 · '+titles[phase-1]},
  active:id=>!done&&pieces[id]?.phase===phase,
  clear:p=>p.z>=32,
  change(missing){
   const next=missing.values().next().value?.phase||12
   if(next===phase&&done===!missing.size)return false
   phase=next;done=!missing.size
   previous=shift=0
   resetWatch();watch.hidden=phase===1
   stages.forEach((s,i)=>s.visible=done||i+1<phase)
   world.scale.setScalar(done?.48:.29)
   world.position.z=done?0:-16
   animate();renderer.shadowMap.needsUpdate=true
   return true
  },
  followLayer(y){
   if(y==null)return
   if(!restore&&camera.zoom>1)shift+=(y-previous)*unit
   previous=y
  },
  tick(now){
   const dark=scene.userData.environment===2
   if(last>=0&&now-last<32)return false
   if(last>=0&&!paused&&!prefs.reduced)t+=Math.min(.1,(now-last)/1000)
   const moving=shift!==0
   if(moving){
    const dy=prefs.reduced||Math.abs(shift)<.04?shift:shift*.26
    camera.position.y+=dy;controls.target.y+=dy;shift-=dy
    controls.update()
   }
   if(last>=0&&(paused||prefs.reduced)&&night===dark&&!moving)return false
   last=now;night=dark;animate()
   return true
  },
  dispose(){
   world.removeFromParent()
   world.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of owned)resource.dispose()
   for(const b of [pause,watch]){b.hidden=true;b.onclick=null}
  }
 }
}
