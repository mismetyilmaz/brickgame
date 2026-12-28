import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const titles=['Giriş lobisi', 'Kış bahçesi', 'Deniz ofisleri', 'Güneş terası', 'Bulut oteli', 'Sonsuzluk havuzu', 'Panorama', 'Gökyüzü bahçesi', 'Yıldız süitleri', 'Seyir terası', 'Gökyüzü salonu', 'Helikopter pisti']
const el=id=>document.getElementById(id)
const level=15*unit*.45,section=4*level
const cream=0xfff3d7,navy=0x304163,red=0xed5643,gold=0xffbd42,iron=0x505567
export function tower(pieces,refresh){
 const world=new T.Group(),owned=new Set()
 world.name='Bulutların Üzerinde'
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
 const windows=[]
 stages.forEach((stage,i)=>{
  stage.position.y=i*section
  const facade=add(stage,structure(rows[i],plastic),0,0,-16)
  facade.scale.y=.45
  const depth=10-Math.floor(i/4),width=depth+2
  const panes=[]
  for(let j=0;j<4;j++){
   for(const sign of [-1,1])for(let k=-2;k<=2;k++){
    const x=k*3.35
    if((j*7+k+sign+i)%3)panes.push([x,level*(j+.5),sign*(depth+.025),2.25,1.02,.07,0xffdb8d])
    if((j+i+k*3+sign)%4)panes.push([sign*(width+.025),level*(j+.5),k*2.38,.07,1.02,1.68,0xffedac])
   }
  }
  windows.push(detail(stage,panes,light))
  if(i%2===1&&i<11){
   const y=section-level*.45
   const terrace=[[0,y,depth+2,2*width+3,.46,4.5,cream],[0,y+.49,depth+4,2*width+3,.72,.24,navy]]
   for(const side of [-1,1]){
    terrace.push([side*(width+1.25),y+.55,depth+2,.35,.8,4,navy])
    for(const x of [width-1,width-4]){
     terrace.push([side*x,y+1.2,depth+2,.44,2,.44,0x935844],[side*x,y+2.3,depth+2,2.25,2.1,2.2,0x35836a],[side*x,y+3.55,depth+2,1.46,.74,1.45,0x9dcc65])
    }
   }
   if(i===5)terrace.push([0,y+.32,depth+2,10,.19,3.4,0x47bcb8])
   else for(let x=-3;x<=3;x+=2)terrace.push([x,y+.64,depth+2,1.6,.9,1.5,0x9dcc65])
   detail(stage,terrace)
  }
  const rails=[]
  for(const z of [-3,3]){
   for(const dz of [-1.6,1.6])rails.push([13.15,section/2,z+dz,.33,section,.23,navy])
   rails.push([(13+width)/2,.25,z,13.6-width,.36,3.7,iron])
  }
  detail(stage,rails)
 })
 const lobby=stages[0]
 detail(lobby,[[0,.38,0,32,.7,29,navy],[0,.87,0,30,.35,27,cream],[0,4.8,11.8,13,.55,5,navy],[0,2.65,10.1,9,3.3,.4,0x247e99],[0,2.6,10.45,.32,3.3,.3,gold],
  ...[-1,1].flatMap(side=>[[side*5.6,2.7,13,.58,4,.58,gold],[side*10,1.5,12,5,1,2,0x35836a],[side*10,2.2,12,4,.6,1.7,0x9dcc65]])])
 detail(lobby,[[0,4.8,14.36,12,.17,.12,0xffda82]],light)
 const cars=[-3,3].map((z,i)=>{
  const car=group(world,14,0,z)
  car.name="Asansör "+i
  detail(car,[[0,0,0,2.2,3.6,3.2,0x247e99],[0,1.9,0,2.6,.5,3.6,cream],[0,-1.9,0,2.6,.5,3.6,i?red:gold],[1.13,0,0,.15,3.4,.22,cream]])
  detail(car,[[1.12,1.36,0,.16,.22,3,0xffe5a4]],light)
  return car
 })
 const mast=group(world,-17,0,-4),arm=group(world,-17,0,-4)
 const truss=[]
 for(const side of [-1,1])truss.push([side*.95,.5,0,.34,1,.7,gold])
 for(let j=0;j<25;j++)truss.push([0,(j+.5)/25,0,2,.006,.5,gold])
 detail(mast,truss)
 detail(arm,[[8,0,0,34,.65,1.3,gold],[8,1.6,0,34,.28,1,gold],[-7,-.8,0,4,1.8,2.4,iron],[1,2,0,3,3,2,navy],[1,3.6,0,3.4,.4,2.5,gold],...Array.from({length:16},(_,i)=>[i*2-7,.8,0,2.5,.28,.45,gold,i%2?.66:-.66])])
 const hook=group(arm)
 detail(hook,[[0,-2,0,.13,4,.13,iron],[0,-4,0,2.6,.9,1.6,red]])
 const roof=group(stages[11],0,section+.22,0)
 detail(roof,[[0,0,0,15,.35,14,navy],[-2,.22,0,1,.15,7,cream],[2,.22,0,1,.15,7,cream],[0,.22,0,4,.15,1,cream],...Array.from({length:28},(_,j)=>[6*Math.cos(j*Math.PI/14),.23,6*Math.sin(j*Math.PI/14),.8,.12,.8,gold])])
 const heli=group(roof),rotor=group(heli,0,3,0)
 detail(heli,[[0,1,0,4,2,2.2,red],[1.66,1.53,0,1.9,1.44,2.25,navy],[-3,1,0,5,.65,.65,red],[-5,1.8,0,.78,2,.5,gold],[0,2.5,0,.4,1,.4,iron],[0,-.1,1,4,.3,.35,iron],[0,-.1,-1,4,.3,.35,iron]])
 detail(rotor,[[0,0,0,10,.16,.48,iron],[0,0,0,.48,.16,10,iron]])
 const mist=own(new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false}))
 const clouds=Array.from({length:6},(_,i)=>{
  const cloud=group(world)
  detail(cloud,[[-3,0,0,8,1.4,4,cream],[1,1,0,6,2.4,5,0xffffff],[1.5,2.5,0,3.6,1.2,3.7,0xfdfaff],[-3,1,0,3,1.8,3,0xeef9ff],[5,0,0,6,1.6,4,0xf0fcff]],mist)
  return cloud
 })
 const pause=el('pauseMill'),watch=el('followTrain')
 let phase=0,done=false,t=0,last=-1,paused=false,night,restore,shift=0,previous=0
 function animate(){
  const height=(done?12:phase-1)*section
  mast.visible=arm.visible=!done
  mast.scale.y=arm.position.y=height+10
  arm.rotation.y=-.57+.55*Math.sin(t*.37)
  hook.position.x=13+7*Math.cos(t*.71)
  cars.forEach((car,i)=>{
   car.visible=height>0
   car.position.y=2.25+(height-4.5)*(.5+.5*Math.sin(.43*t+i*Math.PI))
  })
  clouds.forEach((cloud,i)=>{
   const y=45+i*9
   cloud.visible=height>y
   cloud.position.set((i%2?1:-1)*(22+4*Math.cos(.19*t+i)),y,8*Math.sin(i+t*.12))
  })
  const a=t*.32,f=Math.max(0,Math.sin(a))
  heli.position.set(14*f*Math.cos(a*4),.62+9*f,14*f*Math.sin(a*4))
  heli.rotation.y=-4*a
  rotor.rotation.y=t*12
  windows.forEach((m,i)=>m.visible=night||i%3===1)
 }
 function resetWatch(){
  restore=null
  watch.textContent='Kuleyi izle'
 }
 return {
  setup(){
   scene.add(world)
   pause.hidden=false
   pause.textContent='Kuleyi durdur'
   pause.onclick=()=>{paused=!paused;last=-1;pause.textContent=paused?'Kuleyi çalıştır':'Kuleyi durdur'}
   watch.onclick=()=>{
    if(restore){
     camera.position.copy(restore.eye);controls.target.copy(restore.at);camera.zoom=restore.zoom
     resetWatch()
    }else{
     restore={eye:camera.position.clone(),at:controls.target.clone(),zoom:camera.zoom}
     watch.textContent='İnşaata dön'
     const h=(done?12:phase-1)*section*world.scale.y
     controls.target.set(0,h/2,world.position.z)
     camera.position.copy(controls.target).add(new T.Vector3(38,20,72))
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
   world.scale.setScalar(done?.56:.36)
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
