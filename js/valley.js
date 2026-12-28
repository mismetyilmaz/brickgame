import * as T from 'three'
import {scene,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const titles=['Çamlıbel vadisi', 'Taş viyadük', 'Kızıl buharlı', 'Zümrüt treni', 'Dağ garı', 'Hemzemin geçit', 'Çift hatlı tünel', 'Batı zirvesi', 'Doğu zirvesi', 'Dağ kasabası', 'Teleferik', 'Çam korusu']
const el=id=>document.getElementById(id)
const ground=15*unit,rail=ground+.55,pi=Math.PI
const cream=0xfff3d7,navy=0x304163,red=0xed5643,gold=0xffbd42,iron=0x505567
export function valley(pieces,refresh){
 const world=new T.Group(),owned=new Set()
 world.name='Çamlıbel Ekspresi'
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node);node.position.set(x,y,z);return node
 }
 const group=(parent,...args)=>add(parent,new T.Group(),...args)
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const stages=titles.map(()=>group(world))
 const own=item=>(owned.add(item),item)
 const cube=own(new T.BoxGeometry()),plastic=own(new T.MeshStandardMaterial({roughness:.42}))
 const dummy=new T.Object3D()
 function bricks(parent,n,x=0,y=0,z=0,scale=1,cx=32,cz=52,filter=()=>true){
  const frame=group(parent,x,y,z)
  frame.scale.setScalar(scale)
  const mesh=structure(rows[n-1].filter(filter),plastic)
  add(frame,mesh,32-cx,0,32-cz)
  return frame
 }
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
 bricks(stages[0],1,0,0,0,1,32,32)
 const place=(i,x,y,z,w,h,d,cx=32,cz=52,filter)=>{
  const obj=bricks(stages[i-1],i,x,y,z,1,cx,cz,filter)
  obj.scale.set(w,h,d)
  return obj
 }
 place(2,-12,3*unit,19,.333333,1,1,32,51)
 const length=r=>32+2*pi*r
 const mod=(s,l)=>(s%l+l)%l
 // Distance along a stadium, with a passing siding near the platform.
 function track(s,r,branch=false){
  const l=length(r)
  s=mod(s+8,l)
  let x,z
  if(s<16){x=s-8;z=r}
  else if(s<16+pi*r){const a=(s-16)/r;x=8+r*Math.sin(a);z=r*Math.cos(a)}
  else if(s<32+pi*r){x=24+pi*r-s;z=-r}
  else{const a=(s-32-pi*r)/r;x=-8-r*Math.sin(a);z=-r*Math.cos(a)}
  if(branch&&z>0&&Math.abs(x)<14)z-=3.4*Math.cos(pi*x/28)**2
  return {x,z}
 }
 const ties=[],steel=[]
 function strip(list,a,b,w,h,y,c){
  const dx=b.x-a.x,dz=b.z-a.z
  list.push([(a.x+b.x)/2,y,(a.z+b.z)/2,Math.hypot(dx,dz)+.04,h,w,c,-Math.atan2(dz,dx)])
 }
 function bars(parent,list){
  const m=pool(parent,list.length)
  list.forEach(([x,y,z,w,h,d,c,angle],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,0);dummy.updateMatrix()
   m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(c))
  })
 }
 for(const [r,branch] of [[22,false],[16,false],[16,true]]){
  const span=branch?28:length(r),segments=Math.ceil(span/.74)
  for(let i=0;i<segments;i++){
   const point=(k,off)=>{
    const s=(i+k)*span/segments-(branch?14:0),a=track(s,r,branch),b=track(s+.01,r,branch)
    const f=off/Math.hypot(b.x-a.x,b.z-a.z)
    return {x:a.x+(b.z-a.z)*f,z:a.z-(b.x-a.x)*f}
   }
   if(i%2===0)strip(ties,point(0,-1.55),point(0,1.55),.54,.22,ground+.24,0x764530)
   for(const off of [-.98,.98])strip(steel,point(0,off),point(1,off),.19,.22,ground+.44,iron)
  }
 }
 bars(stages[1],ties);bars(stages[1],steel)
 const points=[-1,1].map(side=>{
  const pivot=group(stages[1],side*13.7,rail,15)
  detail(pivot,[[-side*2,0,0,4,.15,.28,gold]])
  return pivot
 })
 const disc=own(new T.CylinderGeometry(.54,.54,.22,14))
 const trains=[22,16].map((r,i)=>{
  const parent=stages[2+i],wheels=[]
  const vehicles=[0,1].map(j=>{
   const car=group(parent)
   const body=place(3+i,0,.65,0,.273,.258,.26,j?46:18,51,p=>(p.x>=32)===!!j)
   for(const x of [-2.75,-.95,.95,2.75])for(const side of [-1,1]){
    const axle=group(car,x,.54,side*1.06)
    const wheel=add(axle,new T.Mesh(disc,plastic))
    wheel.rotation.x=pi/2
    detail(axle,[[0,0,side*.12,.82,.14,.09,i?gold:red],[0,0,side*.13,.14,.82,.09,cream]])
    wheels.push(axle)
   }
   car.add(body)
   detail(car,[[-3.97,.83,0,.48,.26,.5,iron],[3.85,1.5,0,.16,.46,.55,j?red:gold]])
   return car
  })
  const steam=pool(parent,9,own(new T.MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false,color:0xfff8ed})))
  vehicles[0].name=i?'Zümrüt':'Kızıl'
  return {r,vehicles,engine:vehicles[0],steam,wheels}
 })
 place(5,-4,ground,7.5,.29,.43,.32)
 detail(stages[4],[[-4,ground+.32,10.5,16,.54,1.1,cream],[-4,ground+.92,10.35,16,.24,1.2,gold]])
 // Road crosses both tracks at x=7.
 detail(stages[5],[[7,ground+.27,18,4,.32,24,iron],...[9,11,13,15,17,19,21,23,25,27,29].map(z=>[7,ground+.44,z,.12,.04,.96,cream])])
 const gates=[-1,1].map((side,i)=>{
  const x=7+side*2,z=i?25:10
  detail(stages[5],[[x,ground+1,z,.45,2,.45,iron]])
  const pivot=group(stages[5],x,ground+2,z)
  detail(pivot,Array.from({length:8},(_,j)=>[-side*(j+.5)*.5,0,0,.5,.28,.24,j%2?cream:red]))
  return pivot
 })
 const cars=[0,1].map(i=>place(6,7.88-i*1.76,ground+.47,0,.084,.17,.125,i?46:16,50,p=>(p.x>=34)===!!i))
 cars.forEach(c=>c.rotation.y=pi/2)
 place(7,0,ground,-19,.32,.65,.69)
 for(const side of [-1,1]){
  place(side<0?8:9,side*10,ground,-6,.29,side<0?1:.8,.59)
  detail(stages[6],[[side*8.8,ground+6.35,-19,.75,1.3,12.4,0x935844],[side*8.8,ground+6.35,-19,.8,.6,2,gold]])
 }
 for(let i=0;i<3;i++)place(10,(i-1)*7,ground,1,.39,.49,.39,10+20*i,52,p=>Math.floor((p.x-2)/20)===i)
 for(let i=0;i<2;i++)place(11,i?16:-16,ground,1,.15,1.04,.16,16+32*i,52,p=>(p.x>=36)===!!i)
 const cable=y=>ground+25-2*(1-(y/16)**2)
 const lines=[]
 for(const z of [.08,1.92])for(let x=-16;x<16;x++){
  lines.push([x+.5,cable(x+.5),z,1.04,.12,.12,iron,Math.atan((x+.5)/64)])
 }
 detail(stages[10],lines)
 const gondolas=[red,gold].map(c=>{
  const frame=group(stages[10])
  detail(frame,[[0,-.75,0,.18,1.5,.18,iron],[0,-1.55,0,3,.35,1.65,c],[0,-2.3,0,2.8,1.2,1.55,navy],[0,-3.22,0,3,.75,1.7,c],[0,-2.25,0,.2,1.25,1.6,cream]])
  return frame
 })
 for(const [i,[x,z]] of [[-18,5],[-15,8],[16,7],[19,-4],[12,5]].entries()){
  place(12,x,ground+1,z,.3,.45,.3,8+12*i,52,p=>Math.floor((p.x-2)/12)===i)
  detail(stages[11],[[x,ground+.6,z,1,1.2,1,0x935844]])
 }
 // Evergreen belts beyond the loops, with a clear strip beside the track.
 const grove=[]
 for(let i=0;i<34;i++){
  const side=i%2?-1:1
  const x=side*(3+((i*7)%26)),z=-29+(i%3)*1.85
  const h=2.9+(i%5)*.76
  grove.push([x,ground+.8,z,.65,1.6,.65,0x935844])
  for(let j=0;j<4;j++){
   const w=2.7-.59*j
   grove.push([x,ground+1.1+h*(j+.5)/4,z,w,h/4,w,j===3&&i%3===0?cream:i%2?0x24736a:0x35836a])
  }
 }
 detail(stages[11],grove)
 const lamps=own(new T.MeshBasicMaterial({color:0xffefad}))
 for(const x of [-12,3]){
  detail(stages[4],[[x,ground+1.9,10,.21,3.6,.21,iron],[x,ground+4.4,10,1,.21,1,navy]])
  detail(stages[4],[[x,ground+3.9,10,.67,.88,.67,cream]],lamps)
 }
 for(const x of [-8.8,8.8]){
  for(const z of [-22,-16])detail(stages[6],[[x,ground+5.4,z,.4,.45,1.35,gold]],lamps)
 }
 let phase=0,finished=false,last=-1,time=0,paused=false,night,reduced
 const pause=el('pauseMill'),cab=el('followTrain'),helm=el('goDive')
 const view=new T.Scene(),lens=new T.PerspectiveCamera(77,1,.05,200)
 const sky=add(view,new T.HemisphereLight(0xfff2db,0x88aaca,2))
 add(view,new T.DirectionalLight(0xffedcd,2.1),10,28,18)
 const dialog=document.createElement('dialog'),back=document.createElement('button')
 dialog.style.cssText='margin:0;background:transparent;box-shadow:none;top:env(safe-area-inset-top);padding:12px;left:0;right:0;margin-inline:auto'
 dialog.id='portView'
 back.textContent='Masaya dön'
 dialog.append(back)
 document.body.append(dialog)
 let aboard=false
 const eye=new T.Vector3(),look=new T.Vector3()
 function draw(){
  const engine=trains[aboard?1:0].engine
  engine.localToWorld(eye.set(2.3,3.45,0))
  engine.localToWorld(look.set(13,2.1,0))
  lens.aspect=innerWidth/innerHeight
  lens.position.copy(eye);lens.lookAt(look);lens.updateProjectionMatrix()
  renderer.render(view,lens)
 }
 function exit(){
  if(scene.userData.dive!==draw)return
  delete scene.userData.dive
  scene.add(world)
  document.body.classList.remove('diving')
  if(dialog.open)dialog.close()
  refresh()
 }
 function watch(shipView){
  aboard=shipView
  view.add(world);scene.userData.dive=draw
  document.body.classList.add('diving')
  dialog.showModal();refresh()
 }
 function animate(){
  // Common timetable keeps the crossing clear for both services.
  const clock=time%36,lap=Math.floor(time/36)
  const run=32
  const progress=Math.min(1,clock/run)
  const u=progress-Math.sin(2*pi*progress)/(2*pi)
  const branch=(lap+Number(clock>=16))%2===0
  const sweep=Math.min(1,Math.max(0,clock-15.5))
  const angle=lap%2===0?1-sweep:sweep
  points.forEach((p,i)=>p.rotation.y=(-.32*angle)*(i?1:-1))
  trains.forEach(({r,vehicles,wheels,steam},i)=>{
   if(phase<4+i)return
   const distance=u*length(r),dir=i?-1:1
   const at=s=>track((i?-9:-2)+dir*(distance+s),r,i&&branch)
   vehicles.forEach((v,j)=>{
    const a=at(-j*8.2),b=at(1-j*8.2),c=at(-1-j*8.2)
    v.position.set(a.x,rail,a.z)
    v.rotation.y=-Math.atan2(b.z-c.z,b.x-c.x)
   })
   wheels.forEach(w=>w.rotation.z=-distance/.54)
   for(let k=0;k<9;k++){
    const age=(k/9+time*.62)%1,a=at(2.75-age*4),d=.18+Math.sin(age*pi)*.76
    set(steam,k,a.x,rail+3.7+age*4,a.z,d,d,d)
   }
   steam.visible=vehicles[0].position.z>-12||Math.abs(vehicles[0].position.x)>10
   steam.instanceMatrix.needsUpdate=true
  })
  // Barriers close before departure and before the return from the east.
  const clamp=x=>Math.max(0,Math.min(1,x))
  const open=Math.min(clamp(clock-10),clamp(21-clock))
  gates.forEach((g,i)=>g.rotation.z=(i?-1:1)*open*1.5)
  cars.forEach((c,i)=>{
   const t=mod(clock-11-i*2,36),travel=t<6?t/6:0
   const z=t<6?27.5-21*travel: t<9?28.4-(t-6)*.3:27.5
   c.position.z=i?35-z:z
   const s=t<6?clamp((6-t)*4):clamp((t-6)*3)
   c.scale.set(.084*s,.17*s,.125*s)
  })
  gondolas.forEach((g,i)=>{
   const x=Math.cos(time*.32+i*pi)*13.5
   g.position.set(x,cable(x),i?1.92:.08)
   g.rotation.z=.035*Math.sin(time*1.5+i)
  })
 }
 return {
  setup(){
   scene.add(world)
   pause.textContent='Seferi durdur'
   pause.onclick=()=>{
    paused=!paused;last=-1
    pause.textContent=paused?'Seferi sürdür':'Seferi durdur'
   }
   cab.textContent='Kızıl makinist';helm.textContent='Zümrüt makinist'
   cab.onclick=()=>watch(false);helm.onclick=()=>watch(true)
   back.onclick=exit;dialog.oncancel=exit
  },
  get phase(){return phase},
  get stage(){return rows[phase-1]},
  get label(){return phase+'/12 · '+titles[phase-1]},
  active:id=>!finished&&pieces[id]?.phase===phase,
  clear:p=>phase===1||p.z>=42,
  change(missing){
   const next=missing.values().next().value?.phase||12
   if(next===phase&&finished===!missing.size)return false
   phase=next;finished=!missing.size
   stages.forEach((stage,i)=>stage.visible=finished||i+1<phase)
   world.scale.setScalar(finished?1:.65)
   world.position.z=finished?0:-11
   pause.hidden=cab.hidden=phase<4;helm.hidden=phase<5
   if(dialog.open&&(aboard?helm.hidden:cab.hidden))exit()
   last=-1;animate()
   renderer.shadowMap.needsUpdate=true
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   const changed=night!==dark||reduced!==prefs.reduced
   if(!changed&&(phase<4||paused||reduced||last>=0&&now-last<32))return false
   night=dark;reduced=prefs.reduced
   if(changed){
    view.background=new T.Color(dark?0x182643:0xabe0ed)
    sky.intensity=dark?.65:2
   }
   if(last>=0&&!paused&&!reduced)time+=Math.min(.1,(now-last)/1000)
   last=now;animate()
   return true
  },
  dispose(){
   exit();dialog.remove();world.removeFromParent()
   world.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of owned)resource.dispose()
   for(const b of [pause,cab,helm]){b.hidden=true;b.onclick=null}
   helm.textContent='Dalış yap'
  }
 }
}
