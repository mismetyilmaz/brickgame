import * as T from 'three'
import {scene,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'
import {portCycle,lanePosition} from './port-motion.js'

const titles=['Turkuaz nehir','Batı rıhtımı','Doğu rıhtımı','Batı kanadı','Doğu kanadı','Kaldırma mekanizması','Yük gemisi','Liman vinçleri','Konteynerler','Sahil evleri','Deniz feneri','Sahil parkı']
const el=id=>document.getElementById(id)
const road=18*unit,sea=3*unit,pi=Math.PI
const cream=0xfff3d7,navy=0x304163,red=0xed5643,gold=0xffbd42,iron=0x505567
export function port(pieces,refresh){
 const world=new T.Group(),owned=new Set()
 world.name='İki Yaka Limanı'
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node);node.position.set(x,y,z);return node
 }
 const group=(parent,...args)=>add(parent,new T.Group(),...args)
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const stages=titles.map(()=>group(world))
 const own=item=>(owned.add(item),item)
 const cube=own(new T.BoxGeometry()),plastic=own(new T.MeshStandardMaterial({roughness:.42}))
 const glow=own(new T.MeshBasicMaterial()),dummy=new T.Object3D()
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
 const ripples=pool(stages[0],36,own(new T.MeshBasicMaterial({color:0xc3fff7,transparent:true,opacity:.48})))
 const leaves=[],gates=[],gears=[],signals=[],cranes=[]
 const traffic=stages[5]
 for(const side of [-1,1]){
  const bank=stages[side<0?1:2]
  bricks(bank,side<0?2:3,side*21,0,0,1,32,51).rotation.y=pi/2
  const marks=[[side*21,road+.11,0,18,.28,8,iron]]
  for(let i=0;i<6;i++)marks.push([side*(13+i*3),road+.26,0,1.55,.035,.18,cream])
  for(let j=-28;j<=28;j+=4){
   if(Math.abs(j)<6)continue
   marks.push([side*11.96,road-.95,j,.35,1.45,.9,navy],[side*12.35,road+.23,j,.62,.53,.6,gold])
  }
  detail(bank,marks)
  const pivot=group(stages[side<0?3:4],side*12,road+.25)
  pivot.name=side<0?'Batı kanadı':'Doğu kanadı'
  leaves.push({pivot,side})
  const slab=bricks(pivot,side<0?4:5,-side*6,-6*unit,0)
  slab.scale.set(1/3,1,.5)
  const rails=[]
  for(let i=0;i<4;i++)rails.push([-side*(1.5+i*3),.02,0,1.6,.04,.17,cream])
  for(const s of [-1,1]){
   rails.push([-side*6,.79,s*3.78,12,.18,.21,red])
   for(let j=0;j<6;j++)rails.push([-side*(j*2+1),.4,s*3.78,.18,.78,.18,cream])
  }
  detail(pivot,rails)
  for(const s of [-1,1]){
   const i=(side===1?2:0)+(s===1?1:0)
   bricks(traffic,6,14*side,road,6.4*s,.45,10+14*i,52,p=>p.x>=6+14*i&&p.x<14+14*i)
   const wheel=group(traffic,side*13.95,road+1.85,s*8.32)
   const teeth=[[0,0,0,2.1,2.1,.45,navy],[0,0,s*.29,.85,.85,.32,gold]]
   for(let j=0;j<12;j++){
    const a=j*pi/6
    teeth.push([1.23*Math.cos(a),1.23*Math.sin(a),0,.72,.44,.39,iron,a])
   }
   detail(wheel,teeth);gears.push({wheel,side})
  }
  const gate=group(traffic,15*side,road+.5,-3.6*side)
  gate.rotation.y=side*pi/2
  const stripes=[]
  for(let j=0;j<8;j++)stripes.push([-.225-j*.45,0,0,.45,.29,.24,j%2?cream:red])
  detail(gate,stripes);gates.push(gate)
  detail(traffic,[[side*16,road+1.5,-side*4.25,.24,3,.24,iron],[side*16,road+3.3,-side*4.25,.55,1.8,1,navy]])
  const signal=pool(traffic,2,glow)
  signals.push({signal,side})
 }
 const cars=pool(traffic,24*6)
 cars.name='Araçlar'
 const paint=[gold,0x49bebb,cream,red,0xb298de,0x6fae64,0xf598ae]
 const ship=group(stages[6])
 ship.name='Kargo gemisi'
 bricks(ship,7,0,-.53,0,.395)
 const shipDetails=[]
 for(const s of [-1,1]){
  for(let i=-4;i<=4;i++)shipDetails.push([i*1.27,1.98,s*3.16,.53,.39,.13,navy])
  for(let i=-2;i<=2;i++)shipDetails.push([-5.5+i*.58,3.8,s*2.38,.42,.4,.08,navy])
 }
 shipDetails.push([-5.5,5.2,0,.14,2,.14,cream],[-5.85,6,0,.81,.48,.09,red])
 detail(ship,shipDetails)
 for(const side of [-1,1]){
  const crane=group(stages[7],15.5,road,side*15)
  const cx=side===-1?10:40
  bricks(crane,8,0,0,0,.64,cx,52,p=>Math.abs(p.x-cx)<14)
  detail(crane,[[8.22,8,0,.11,6,.11,navy],[8.22,5.1,0,.7,.53,.65,red],[0,8.8,1.5,2.4,1.6,1.6,navy]])
  cranes.push(crane)
 }
 for(let i=0;i<12;i++){
  const x=3+i%6*10,z=44+8*Math.floor(i/6)
  const stack=bricks(stages[8],9,21.6+5.45*Math.floor(i/6),road,(i%6<3?-1:1)*(11+6*(i%3)),.62,x+4,z+3,p=>p.x>=x&&p.x<x+8&&p.z>=z&&p.z<z+6)
  const ribs=[]
  for(const s of [-1,1])for(let j=-3;j<=3;j++)ribs.push([j,3.3,3*s,.13,6.6,.15,cream])
  detail(stack,ribs)
 }
 const windows=[]
 for(let i=0;i<4;i++){
  const x=4+i*14,z=[-24,-13,13,24][i]
  const home=bricks(stages[9],10,-23,road,z,.68,x+6,52,p=>p.x>=x&&p.x<x+12)
  home.rotation.y=pi/2
  const shop=[[0,1.55,8.02,2.9,3.15,.22,navy]]
  for(let j=0;j<9;j++)shop.push([j-4,3.48,8.72,1,.34,2,j%2?red:cream])
  for(let j=0;j<5;j++)shop.push([5.15-j*.28,1.45,8.12,.2,2.7,.25,cream])
  detail(home,shop)
  for(let j=0;j<[2,3,2,2][i];j++)for(const d of [-1,1]){
   for(const s of [-1,1])windows.push([-23+s*2.7,road+1.94+j*2.61,z+d*4.09,1.21,.88,.13,0xffce70])
  }
 }
 const lit=detail(stages[9],windows,glow)
 bricks(stages[10],11,15.9,road,25,.49)
 const beacon=group(stages[10],15.9,road+8.9,25)
 detail(beacon,[[2,0,0,.8,.5,.7,0xfff4bd]],glow)
 for(let i=0;i<16;i++){
  const x=4+i%8*7,z=i<8?44:53
  const j=i%8
  bricks(stages[11],12,i<8?-14.5:-28.5,road,(j<4?-1:1)*(10.5+5.6*(j%4)),.47,x+3,z+3,p=>p.x>=x&&p.x<x+6&&p.z>=z&&p.z<z+6)
 }
 let phase=0,finished=false,last=-1,time=0,paused=false,night,reduced,signalState,passStart=0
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
 let aboard=false,driverX=-16.5
 const eye=new T.Vector3(),look=new T.Vector3()
 function draw(){
  if(aboard){
   ship.localToWorld(eye.set(-3.7,4.7,0))
   ship.localToWorld(look.set(18,2,0))
  }else{
   world.localToWorld(eye.set(driverX+.33,road+1.41,1.86))
   world.localToWorld(look.set(driverX+22,road+3,1.86))
  }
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
  const crossing=phase>7
  const elapsed=time-passStart
  const cycle=crossing&&elapsed>=0?portCycle(elapsed):{red:false,gate:0,lift:0,z:-20,heading:-pi/2}
  const {red:stop,gate,lift}=cycle
  for(const {pivot,side} of leaves)pivot.rotation.z=-side*lift*1.32
  for(const {wheel,side} of gears)wheel.rotation.z=side*lift*6.6
  for(const g of gates)g.rotation.z=(gate-1)*1.53
  if(signalState!==stop){
   signalState=stop
   for(const {signal,side} of signals){
    for(let i=0;i<2;i++)set(signal,i,side*16.31,road+3.7-i*.82,-side*4.25,.18,.58,.64,i?(stop?0x0c372a:0x40ff89):(stop?0xff3020:0x562321))
    signal.instanceMatrix.needsUpdate=signal.instanceColor.needsUpdate=true
   }
  }
  ship.rotation.y=cycle.heading
  ship.position.set(0,sea+.04+.055*Math.sin(time*2),cycle.z)
  ship.rotation.x=.013*Math.sin(time*1.6)
  cranes.forEach((crane,i)=>crane.rotation.y=pi+.48*Math.sin(time*.39+i*pi))
  beacon.rotation.y=time*1.5
  lit.visible=night
  for(let i=0;i<36;i++)set(ripples,i,(i%5-2)*4.6+.6*Math.cos(i+time),sea+.2,((time*.95+i*17)%56)-28,.12,.04,1+Math.sin(i+time)*.65)
  ripples.instanceMatrix.needsUpdate=true
  if(phase<7)return
  let count=0
  const free=(time*5)%10
  for(const dir of [1,-1]){
   for(let i=0;i<12;i++){
    const u=crossing&&elapsed>=-4?lanePosition(elapsed,i):-36.5+10*i+free
    if(u<=-30||u>=30)continue
    const x=u*dir,z=dir*1.86,s=Math.min(1,(30-Math.abs(u))*.82)
    const color=paint[(i+(dir<0?3:0))%7]
    if(dir===1&&(i===0||i===6||!crossing&&i===2))driverX=x
    const part=(dx,y,w,h,d,c)=>set(cars,count++,x+dir*dx*s,road+.26+y*s,z,w*s,h*s,d*s,c)
    part(0,.22,1.99,.44,1.03,0x222633)
    part(0,.52,2.65,.52,1.11,color)
    part(-.08,.95,1.46,.41,1,0x284460)
    part(-.08,1.21,1.24,.13,1.04,color)
    part(1.33,.51,.09,.2,.84,0xfffbd0)
    part(-1.33,.54,.09,.22,.88,red)
   }
  }
  cars.count=count
  cars.instanceMatrix.needsUpdate=true
  if(cars.instanceColor)cars.instanceColor.needsUpdate=true
 }
 return {
  setup(){
   scene.add(world)
   pause.textContent='Limanı durdur'
   pause.onclick=()=>{
    paused=!paused;last=-1
    pause.textContent=paused?'Limanı çalıştır':'Limanı durdur'
   }
   cab.textContent='Sürücü koltuğu';helm.textContent='Kaptan köşkü'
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
   if(phase<=7&&next>7)passStart=time+(phase===7?2-(time%2):0)
   phase=next;finished=!missing.size
   stages.forEach((stage,i)=>stage.visible=finished||i+1<phase)
   world.scale.setScalar(finished?1:.65)
   world.position.z=finished?0:-11
   pause.hidden=cab.hidden=phase<7;helm.hidden=phase<8
   if(dialog.open&&(aboard?helm.hidden:cab.hidden))exit()
   last=-1;animate()
   renderer.shadowMap.needsUpdate=true
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   const changed=night!==dark||reduced!==prefs.reduced
   if(!changed&&(phase<2||paused||reduced||last>=0&&now-last<32))return false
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
