import * as T from 'three'
import {scene,controls,camera} from './scene.js'
import {prefs} from './preferences.js'
import {structure} from './windmill.js'
import {portrait} from './guide.js'
import {sound,railway} from './audio.js'
import {bounds} from './rules.js'
const el=id=>document.getElementById(id)
const radius=16,turn=radius*Math.PI,loop=40+2*turn
// Arc length along two straights and two semicircles. The platform is at +Z.
function pose(distance){
 const s=((distance+10)%loop+loop)%loop
 if(s<20)return [s-10,16,0]
 if(s<20+turn){
  const a=(s-20)/radius
  return [10+radius*Math.sin(a),radius*Math.cos(a),a]
 }
 if(s<40+turn)return [30+turn-s,-16,Math.PI]
 const a=(s-40-turn)/radius
 return [-10-radius*Math.sin(a),-radius*Math.cos(a),Math.PI+a]
}
function place(car,s){
 const [x,z,a]=pose(s)
 car.position.set(x,2.31,z)
 car.rotation.y=a
}
const names=['','1/6 · Lokomotif','2/6 · Yolcu vagonu','2/6 · Yük vagonu','3/6 · Demiryolu','3/6 · Treni kur','4/6 · İstasyon','5/6 · Kasaba','6/6 · Doğa ve tünel']
export function train(pieces,install,refresh,stopOrbit){
 const groups=Array.from({length:9},(_,i)=>pieces.filter(p=>p.phase===i))
 const world=new T.Group()
 const resources=new Set()
 function own(v){resources.add(v);return v}
 function mesh(parent,geo,color,x,y,z){
  const mat=typeof color==='object'?color:own(new T.MeshStandardMaterial({color}))
  const m=new T.Mesh(own(geo),mat)
  m.position.set(x,y,z);parent.add(m)
  return m
 }
 const tracks=new T.Group()
 world.add(tracks)
 for(const side of [-1,1]){
  const path=[]
  for(let i=0;i<180;i++){
   const [x,z,a]=pose(loop*i/180)
   path.push(new T.Vector3(x+side*1.35*Math.sin(a),1.25,z+side*1.35*Math.cos(a)))
  }
  mesh(tracks,new T.TubeGeometry(new T.CatmullRomCurve3(path,true),240,.115,8,true),0x777986,0,0,0)
 }
 const ties=new T.InstancedMesh(own(new T.BoxGeometry(.5,.18,4)),own(new T.MeshStandardMaterial({color:0x613c30})),88)
 for(let i=0;i<ties.count;i++){
  const [x,z,a]=pose(loop*i/ties.count)
  ties.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(x,1.1,z))
 }
 tracks.add(ties)
 const wheels=[],cars=[],blocks=[],windows=[]
 for(let i=0;i<3;i++){
  const car=new T.Group(),block=structure(groups[i+1])
  car.name=['Engine','Passenger','Freight'][i]
  car.add(block);car.scale.setScalar(.41)
  cars.push(car);blocks.push(block)
  for(const x of [-7,-3,3,7])for(const side of [-1,1]){
   const wheel=mesh(car,new T.CylinderGeometry(1.46,1.46,.66,16),0x292736,x,-.8,side*3.31)
   wheel.rotation.x=Math.PI/2
   mesh(wheel,new T.BoxGeometry(2.46,.16,.34),0xc74732,0,side*.35,0)
   mesh(wheel,new T.CylinderGeometry(.42,.42,.24,12),0xffbc46,0,side*.42,0)
   wheels.push(wheel)
  }
  if(i===1)for(const x of [-8,-4,4,8])for(const side of [-1,1])
   windows.push(mesh(car,new T.BoxGeometry(3.24,2.32,.12),0xffde88,x,7.18,side*4))
 }
 const couplers=[1,2].map(()=>mesh(world,new T.BoxGeometry(1,.24,.24),0x393040,0,0,0))
 function couple(){
  for(const [i,bar] of couplers.entries()){
   bar.visible=mounted>i+1
   if(!bar.visible)continue
   const a=cars[i],b=cars[i+1]
   const rear=new T.Vector3(-4,0,0).applyQuaternion(a.quaternion).add(a.position)
   const front=new T.Vector3(4,0,0).applyQuaternion(b.quaternion).add(b.position)
   bar.position.lerpVectors(rear,front,.5)
   bar.scale.x=rear.distanceTo(front)+.32
   bar.rotation.y=-Math.atan2(rear.z-front.z,rear.x-front.x)
  }
 }
 const lamp=mesh(cars[0],new T.SphereGeometry(.83,12,8),0xffca63,10,4.5,0)
 const light=new T.PointLight(0xffca71,0,9)
 cars[0].add(light);light.position.set(12,4,0)
 const smoke=Array.from({length:7},()=>mesh(world,new T.SphereGeometry(1,10,7),own(new T.MeshBasicMaterial({color:0xfff7e0,transparent:true,depthWrite:false})),0,0,0))
 const scenery=[4,6,7].map(n=>{
  const m=structure(groups[n]);world.add(m);return m
 })
 // Architectural trim stays with the completed scenery.
 const stationTrim=new T.Group(),shops=new T.Group()
 scenery[1].add(stationTrim);scenery[2].add(shops)
 function strip(parent,x,y,z,width,height,depth,color){
  return mesh(parent,new T.BoxGeometry(width,height,depth),color,x,y,z)
 }
 const face=mesh(stationTrim,new T.CylinderGeometry(1.42,1.42,.35,24),0xffebbe,0,10,10.3)
 face.rotation.x=Math.PI/2
 strip(stationTrim,0,10.45,10.52,.14,1,.12,0x333347)
 strip(stationTrim,.34,10.15,10.52,.83,.15,.12,0x333347).rotation.z=.46
 for(const x of [-13,13]){
  strip(stationTrim,x,3.4,10.4,4,.32,1.3,0x9c5734)
  strip(stationTrim,x,4.05,9.9,4,1.1,.22,0xa65d41)
  for(const dx of [-1.5,1.5])strip(stationTrim,x+dx,2.6,10.4,.33,1.6,.33,0x313b42)
 }
 for(const [i,x] of [-12,0,12].entries()){
  for(const dx of [-4,0,4])for(const y of [2.9,7.7,12.5]){
   if(!dx&&y<3)continue
   strip(shops,x+dx,y,.1,.24,2.12,.24,0xffecba)
   strip(shops,x+dx,y-1,.15,3.8,.24,.46,0xffecba)
  }
  for(let j=0;j<10;j++){
   const c=j%2?0xffecba:[0xbb4039,0x387561,0xd58b32][i]
   strip(shops,x+j-4.5,5.1,.93,.99,.23,2.1,c).rotation.x=.21
  }
 }
 const lanterns=[]
 for(const x of [-15,15]){
  strip(shops,x,3,1,.28,6,.28,0x303846)
  const glow=mesh(shops,new T.SphereGeometry(.72,12,8),0xffdd93,x,6,1)
  lanterns.push(glow)
  strip(shops,x,6.75,1,1.3,.24,1.3,0x304044)
 }
 // Bakery and coffee shop emblems on the upper facades.
 for(const x of [-12,12]){
  const plate=mesh(shops,new T.CylinderGeometry(1.65,1.65,.26,24),0x633e30,x,10,.28)
  plate.rotation.x=Math.PI/2
 }
 const loaf=mesh(shops,new T.SphereGeometry(1,16,10),0xf9af4b,-12,10,.51)
 loaf.scale.set(1.28,.68,.18)
 for(const x of [-12.55,-12,-11.45])strip(shops,x,10.2,.7,.16,.6,.1,0xffe5b4).rotation.z=-.38
 mesh(shops,new T.TorusGeometry(.43,.12,8,18),0xffefd4,12.75,10,.56)
 strip(shops,11.9,10,.57,1.5,1,.3,0xffefd4)
 strip(shops,12,9.29,.57,2.12,.16,.3,0xffefd4)
 const markers=groups[5]
 const buttons=['mountBody','mountRotor','mountCargo'].map(el)
 const pause=el('pauseMill'),action=el('millAction'),follow=el('followTrain')
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-1.3),hit=new T.Vector3()
 const ring=mesh(world,new T.RingGeometry(.94,1.27,36),own(new T.MeshBasicMaterial({color:0xffcb45,depthTest:false,transparent:true,side:T.DoubleSide})),0,1.5,0)
 ring.rotation.x=-Math.PI/2;ring.renderOrder=25
 let phase=0,mounted=0,selected=false,complete=false,tracking=false
 let distance=10,speed=0,station=10+loop,wait=0,elapsed=0,beat=0,last=0
 let reduced=prefs.reduced,paused=reduced
 const slot=i=>10-i*10
 function focus(){
  controls.target.set(0,1,15)
  camera.position.set(8,39,43)
  camera.zoom=Math.min(camera.top/18,camera.right/21)
  controls.update();camera.updateProjectionMatrix();camera.updateMatrixWorld();refresh()
 }
 function track(on){
  tracking=on
  follow.textContent=on?'Takibi bırak':'Treni izle'
  if(on)stopOrbit()
  else{
   controls.target.set(0,4,0);camera.position.set(12,48,54)
   camera.zoom=Math.min(camera.top/43,camera.right/40)
   camera.updateProjectionMatrix();controls.update()
  }
  refresh()
 }
 function redraw(){
  const assembly=phase===5
  tracks.visible=phase>=5
  scenery.forEach((m,i)=>m.visible=phase>[4,6,7][i])
  el('builtParts').hidden=phase<2
  buttons.forEach((b,i)=>{
   b.hidden=phase<=i+1
   b.disabled=!assembly||mounted!==i
   b.querySelector('small').textContent=i<mounted?'Takıldı':b.disabled?'Sepette':'Seç'
   cars[i].visible=i<mounted||assembly&&i===mounted
   if(assembly)place(cars[i],slot(i))
   const m=blocks[i].userData.material
   m.transparent=i>=mounted;m.opacity=i<mounted?1:selected?.85:.29
   m.depthWrite=!m.transparent;m.emissive.setHex(0);m.needsUpdate=true
   cars[i].children.forEach(child=>{if(child!==blocks[i])child.visible=i<mounted})
  })
  couple()
  action.hidden=!assembly
  action.textContent=selected?'Raya sürükle · İptal':'Sepetten al'
  ring.visible=assembly
  ring.position.x=slot(mounted);ring.position.z=16
  ring.material.color.setHex(0xffcb45)
  pause.hidden=phase<6
  pause.textContent=paused?'Treni çalıştır':'Treni durdur'
  follow.hidden=!complete
  refresh()
 }
 function aim(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  if(!ray.ray.intersectPlane(plane,hit))return false
  const ok=Math.hypot(hit.x-slot(mounted),hit.z-16)<2.8
  const car=cars[mounted]
  if(ok)place(car,slot(mounted))
  else car.position.set(Math.round(hit.x),2.66,Math.round(hit.z))
  blocks[mounted].userData.material.emissive.setHex(ok?0x24764d:0)
  ring.material.color.setHex(ok?0x87ff99:0xffcb45)
  refresh();return ok
 }
 const occupied=new Map()
 function cells(p,fn){
  const b=bounds(p)
  for(let x=b.x;x<b.X;x++)for(let z=b.z;z<b.Z;z++)if(fn(x,z))return true
  return false
 }
 return {
  get phase(){return phase},get label(){return names[phase]},
  get stage(){return groups[phase]},get assembling(){return phase===5},
  get carrying(){return selected},active:id=>pieces[id]?.phase===phase,
  clear:p=>!cells(p,(x,z)=>(occupied.get(x*64+z)||0)>p.y||(phase>=6&&p.y<25&&Math.abs(Math.hypot(Math.max(0,Math.abs(x-31.5)-10),z-31.5)-16)<2.6)),
  focus,
  setup(){
   scene.add(world)
   buttons.forEach((b,i)=>{
    b.querySelector('span').textContent=['Lokomotif','Yolcu vagonu','Yük vagonu'][i]
    portrait(cars[i],b.querySelector('canvas'))
    world.add(cars[i])
    b.onclick=()=>{
     if(phase!==5||mounted!==i)return
     el('basketDialog').close()
     selected=true;redraw();cars[i].position.z+=6
     sound('lift',markers[i])
    }
   })
   action.onclick=()=>{if(!selected)el('basketButton').click();else{selected=false;redraw()}}
   pause.onclick=()=>{paused=!paused;redraw()}
   follow.onclick=()=>track(!tracking)
   follow.textContent='Treni izle'
  },
  change(missing){
   let next=1
   while(next<8&&!groups[next].some(q=>missing.has(q)))next++
   const count=markers.filter(q=>!missing.has(q)).length
   const changed=next!==phase
   if(!changed&&mounted===count&&complete===!missing.size)return false
   if(mounted===2&&count===3)railway(true)
   if(next===7&&phase===6)station=10+loop*Math.ceil((distance+7-10)/loop)
   phase=next;mounted=count;selected=false;complete=!missing.size
   if(!complete&&tracking)track(false)
   occupied.clear()
   for(const n of [4,6,7])if(n<phase)for(const p of groups[n])cells(p,(x,z)=>{occupied.set(x*64+z,bounds(p).Y)})
   el('basketDialog').close()
   redraw()
   return changed
  },
  move(e){if(selected)aim(e)},
  mount(e,drag){
   if(phase===5){
    if(selected&&(drag||e.pointerType==='mouse')&&aim(e)){
     const p=markers[mounted]
     install({...p,id:pieces.indexOf(p)})
    }
    return true
   }
   if(!drag&&phase>=6&&!el('putBack').offsetWidth){
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
    if(ray.intersectObject(cars[0],true).length){railway(true);return true}
   }
   return false
  },
  tick(now){
   const dt=Math.min(.1,(now-last)/1000);last=now
   if(phase<6){
    smoke.forEach(m=>m.visible=false)
    return false
   }
   if(reduced!==prefs.reduced){paused=reduced=prefs.reduced;redraw()}
   if(!paused){
    elapsed+=dt
    if(wait>0){
     wait-=dt
     if(wait<=0)railway(true)
    }else{
     const left=phase>=7?station-distance:Infinity
     speed=Math.min(5.8,speed+dt*2.1,Math.sqrt(Math.max(0,4*left)))
     distance+=dt*speed
     if(distance>=station&&phase>=7){distance=station;station+=loop;wait=4;speed=0}
     if(distance>beat){railway();beat=distance+2.7}
    }
   }
   cars.forEach((car,i)=>place(car,distance-10*i))
   couple()
   for(const wheel of wheels)wheel.rotation.y=-distance/.599
   const dark=scene.userData.environment===2
   for(const bulb of lanterns)bulb.material.emissive.setHex(dark?0xffb138:0)
   lamp.material.emissive.setHex(dark?0xffb336:0)
   light.intensity=dark?12:0
   for(const win of windows){win.visible=dark;win.material.emissive.setHex(0x995519)}
   for(const [i,m] of smoke.entries()){
    const u=(elapsed*.65+i/7)%1
    const [x,z]=pose(distance+2.9-u*speed*1.35)
    m.visible=!paused&&!(z<0&&Math.abs(x)<9)
    m.position.set(x,7.85+u*4,z+Math.sin(i+elapsed)*.28*u)
    m.scale.setScalar(.32+.82*u);m.material.opacity=.43*(1-u)
   }
   if(tracking){
    const [x,z,a]=pose(distance)
    controls.target.set(x,3,z)
    camera.position.set(x-24*Math.cos(a)+14*Math.sin(a),21,z+24*Math.sin(a)+14*Math.cos(a))
    camera.zoom=Math.min(camera.top/15,camera.right/15)
    camera.updateProjectionMatrix()
   }
   return !paused||tracking
  },
  dispose(){
   scene.remove(world)
   world.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const m of [...blocks,...scenery])m.userData.material.dispose()
   for(const r of resources)r.dispose()
   for(const b of [...buttons,action,pause,follow,el('builtParts')]){b.hidden=true;b.onclick=null}
  }
 }
}
