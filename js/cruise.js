import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const titles=['Kıç gövde', 'Makine dairesi', 'Omurga', 'Pruva', 'Karşılama salonu', 'Atriyum', 'Okyanus restoranı', 'Sinema', 'Kütüphane', 'Spor merkezi', 'Mercan kamaraları', 'Spa', 'Deniz süitleri', 'Panorama kafe', 'Balo salonu', 'VIP süitler', 'Açık havuz', 'Kaptan köşkü', 'İkiz bacalar', 'Su kaydırağı']
const el=id=>document.getElementById(id)
const hull=24*3*unit*.48,deck=26*3*unit*.32,top=hull+4*deck
const cream=0xfff3d7,navy=0x304163,red=0xed5643,gold=0xffbd42,iron=0x505567
export function cruise(pieces,refresh){
 const world=new T.Group(),owned=new Set()
 world.name='Grand Ocean'
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node);node.position.set(x,y,z);return node
 }
 const group=(parent,...args)=>add(parent,new T.Group(),...args)
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const ship=group(world),stages=titles.map(()=>group(ship))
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
 ship.name='Grand Ocean hull'
 const walls=[],lamps=[],guests=[]
 const palette=[red,0x47bcb8,gold,0x5265a3,0xf598ae,0x9dcc65,cream]
 function guest(parent,i){
  const g=group(parent)
  detail(g,[[0,.4,0,.52,.8,.45,navy],[0,1.15,0,.87,.93,.58,palette[i%7]],[0,1.97,0,.74,.75,.69,i%2?0xffce9b:0xba805b],[0,2.42,0,.82,.25,.74,i%3?iron:cream]])
  return g
 }
 // Each module uses local board coordinates. Separate the near wall for the cutaway.
 function module(i,x,y,sx,sy,sz){
  const frame=stages[i]
  frame.position.set(x,y,0)
  const content=group(frame)
  content.scale.set(sx,sy,sz)
  const outer=p=>i<16&&p.z>=51&&p.y>0
  for(const side of [false,true]){
   const parts=rows[i].filter(p=>outer(p)===side)
   if(!parts.length)continue
   const mesh=add(content,structure(parts,plastic),0,0,-16)
   if(side)walls.push(mesh)
  }
 }
 for(let i=0;i<4;i++)module(i,i*36-54,0,1,.48,2.6)
 for(let i=4;i<16;i++){
  const row=Math.floor((i-4)/3),col=(i-4)%3
  const sx=1-.075*row,z=11-row*.72
  module(i,(col-1)*36*sx-5+row,hull+row*deck,sx,.32,z/5)
  const stage=stages[i],outside=group(stage),lights=[],trim=[],decor=[]
  walls.push(outside)
  for(let f=0;f<2;f++){
   const y=f*deck/2
   for(let j=0;j<12;j++){
    const x=(j*3-16.5)*sx
    if(j%3)lights.push([x,y+1.84,z+.04,2.27*sx,.83,.1,0xffdc8c])
    trim.push([x,y+.72,z+.53,.11,1.12,.12,cream])
   }
   trim.push([0,y+1.19,z+.53,36*sx,.14,.16,cream],[0,y+.12,z+.32,36*sx,.24,1.2,cream])
   const g=guest(stage,i+f)
   guests.push({g,i,y:y+.37,span:13*sx})
   for(const x of [-11,0,11]){
    const color=palette[(i+f)%7]
    if(i===7)decor.push([x*sx,y+1.8,-4.1,8,2.7,.3,navy],[x*sx,y+1.9,-3.9,6,1.8,.16,0x8edbea])
    else if(i===8)for(let k=-3;k<=3;k++)decor.push([(x+k)*sx,y+1.76,-3.8,.73,2.45,.6,palette[k+3]])
    else if(i===9)decor.push([x*sx,y+1.88,-1,4,.29,.6,iron],...[-1,1].map(s=>[x*sx+s*1.8,y+1.88,-1,.58,1.6,1.6,navy]))
    else if(i===11)decor.push([x*sx,y+1,-.1,7,1.2,4,cream],[x*sx,y+1.67,-.1,6,.18,3,0x47bcb8])
    else if(i===14)decor.push([x*sx,y+2.8,0,2,.92,2,gold],[x*sx,y+3.34,0,.3,.7,.3,cream])
    else if([10,12,15].includes(i))decor.push([x*sx,y+.75,-.5,6.4,.95,4,color],[x*sx,y+1.28,-2,5,.51,1.1,cream])
    else decor.push([x*sx,y+1,-1,1,1.6,1,iron],[x*sx,y+1.94,-1,4.5,.28,2.7,cream],[x*sx,y+2.24,-1,1,.55,1,color])
   }
  }
  detail(stage,decor);detail(outside,trim)
  for(let j=0;j<4;j++)lamps.push(detail(outside,lights.filter((_,k)=>k%4===j),light))
 }
 module(16,-28,top,.64,.49,1.55)
 module(17,32,top,.45,.4,1.84)
 module(18,4,top,.97,.8,1.18)
 module(19,-25,top+3.32,.36,.59,.39)
 stages[19].position.z=-5.42
 const rails=[]
 for(const s of [-1,1])for(let x=-66;x<54;x+=3)rails.push([x,hull+.8,s*12.55,.19,1.6,.2,cream])
 for(const s of [-1,1])rails.push([-7.5,hull+1.49,s*12.55,120,.19,.22,cream])
 detail(stages[3],rails.map(([x,...rest])=>[x-54,...rest]))
 const bow=stages[3]
 detail(bow,[[1,hull+3,0,.36,6,.36,cream],[2.48,hull+5.22,0,3,1.56,.18,red],[1,hull+6.35,0,.6,.6,.6,gold]])
 const antenna=stages[17]
 detail(antenna,[[0,9,0,.56,6,.56,navy],[0,10,0,5,.4,.55,cream],[0,12.3,0,1,.85,1,red]])
 for(const side of [-1,1]){
  for(const i of [5,8,11,14]){
   const track=group(stages[i])
   track.position.x=1-stages[i].position.x
   detail(track,[-2,2].map(x=>[x,deck/2,side*12.45,.37,deck,.36,navy]))
   if(side===1)walls.push(track)
  }
 }
 const boats=[]
 for(let k=0;k<6;k++){
  const boat=group(stages[4+Math.floor(k/2)],k%2?8:-8,0,11.8)
  detail(boat,[[0,0,0,12,1.95,2.8,0xf58932],[0,1.28,0,9,.88,2.42,cream],[0,1.25,1.23,6,.55,.15,navy]])
  boats.push(boat)
 }
 const lifts=[-1,1].map((s,i)=>{
  const lift=group(ship,1,0,s*12.95)
  detail(lift,[[0,0,0,3.3,4,1.76,0x47bcb8],[0,2,0,4,.42,2,cream],[0,-2,0,4,.42,2,gold]])
  return lift
 })
 const propellers=[-6,6].map(z=>{
  const rotor=group(stages[0],-19,2.25,z)
  detail(rotor,[[0,0,0,.58,5,.88,gold],[0,0,0,.58,.88,5,gold],[1,0,0,3,1,1,iron]])
  return rotor
 })
 const pistons=Array.from({length:5},(_,j)=>{
  const p=group(stages[1],j*6-12,0,10.95)
  detail(p,[[0,0,0,3.6,1.7,1.6,gold],[0,-2.3,0,1.1,4.4,1,iron]])
  return p
 })
 detail(world,[[0,-.9,0,211,2,92,0x339faf],[0,-1.97,0,214,.55,95,navy]])
 const waves=pool(world,148)
 const dock=group(world,-15,0,19)
 detail(dock,[[0,1,0,150,2,11,0x935844],[0,2.2,0,150,.5,11,0xffd9a0],...Array.from({length:16},(_,i)=>[-72+i*9,2,4,1.4,5,1.4,navy])])
 const gangway=group(dock,0,5.75,-5.5)
 detail(gangway,[[0,0,0,4,.5,13.7,cream]])
 gangway.rotation.x=.54
 const arrivals=Array.from({length:5},(_,i)=>guest(dock,i))
 const dolphins=[0,1,2].map(()=>{
  const g=group(world)
  detail(g,[[0,0,0,5,1.38,1.7,0x526585],[2.7,-.12,0,1.6,.8,.91,0x7898ae],[-2.85,-.6,0,1.2,.42,2.4,0x526585],[0,.92,0,1,1,.5,0x526585],[0,-.68,0,3,.39,1.36,cream]])
  return g
 })
 const slide=group(stages[19])
 const path=u=>new T.Vector3(-4+3*Math.sin(u*6.28),10.4-10.7*u,7*u)
 const tube=own(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:20},(_,i)=>path(i/19))),48,1.12,8,false))
 add(slide,new T.Mesh(tube,own(new T.MeshStandardMaterial({color:0xffae30}))))
 const rider=guest(slide,2)
 const smoke=pool(stages[18],16,own(new T.MeshBasicMaterial({transparent:true,opacity:.39,depthWrite:false,color:0xfff9ec})))
 const cut=document.createElement('button')
 cut.id='cutaway';cut.textContent='Kesiti aç'
 let phase=0,finished=false,last=-1,time=0,paused=false,night,reduced,cutaway=false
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
  if(aboard){
   ship.localToWorld(eye.set(40.5,top+4.4,0))
   ship.localToWorld(look.set(86,hull-3,0))
  }else{
   ship.localToWorld(eye.set(45+9*Math.sin(time*.19),hull+3,11.65))
   ship.localToWorld(look.set(75,3,27+8*Math.sin(time*.24)))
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
  const sailing=phase>4
  const clock=sailing?time%48:0
  const u=Math.max(0,(clock-8)/40)
  const away=Math.sin(u*Math.PI)**2
  ship.position.set(-15+33*away,-1.45+.17*Math.sin(time*1.6)*away,-5-17*away)
  ship.rotation.x=.013*away*Math.sin(time)
  gangway.visible=sailing&&clock<8
  arrivals.forEach((g,i)=>{
   g.visible=gangway.visible
   const a=(clock/8+i/5)%1
   const progress=i%2?a:1-a
   g.position.set(i%2?-.77:.77,2.45+7.03*progress,.44-11.8*progress)
   g.rotation.y=i%2?Math.PI:0
  })
  guests.forEach(({g,i,y,span})=>{
   const a=time*.38+i*4+y
   g.position.set(span*Math.sin(a),y+.07*Math.abs(Math.sin(time*7)),3.6)
   g.rotation.y=Math.cos(a)>0?1.37:-1.37
  })
  for(let i=0;i<148;i++){
   const x=103-((i*67.39+time*(sailing?5:.85))%206)
   set(waves,i,x,.19,(i*37%87)-44,2.9+1.65*Math.sin(i+time),.09,.36,0x96e4da)
  }
  waves.instanceMatrix.needsUpdate=true
  lamps.forEach((m,i)=>m.visible=Math.sin(i*67.37+time*.15)>(night?-.53:.94))
  propellers.forEach(g=>g.rotation.x=time*(sailing?7:1.5))
  pistons.forEach((p,i)=>p.position.y=6+1.3*Math.sin(time*4+i*Math.PI))
  boats.forEach((b,i)=>{
   b.visible=!cutaway
   b.position.y=3.9-2.8*Math.max(0,Math.sin(time*.41+i))
   b.rotation.x=.36*Math.sin(time*.41+i)
  })
  lifts.forEach((lift,i)=>{
   lift.visible=phase>=7&&(!cutaway||i===0)
   const max=Math.min(4,Math.floor((phase-4)/3))
   lift.position.y=hull+2+(max*deck-4)*(.5+.5*Math.sin(time*.45+i*Math.PI))
  })
  dolphins.forEach((g,i)=>{
   const a=time*1.7+i*2.3
   g.visible=sailing&&away>.32&&Math.sin(a)>-.18
   g.position.set(ship.position.x+43+i*10-4*Math.cos(a),3.7*Math.sin(a),ship.position.z+20+i*3)
   g.rotation.z=.75*Math.cos(a)
  })
  for(let k=0;k<16;k++){
   const a=(time*.26+(k%8)/8)%1
   set(smoke,k,(k<8?-11.64:11.64)-a*10,17+a*8,0,1+3*a,1+2*a,1+2*a)
  }
  smoke.instanceMatrix.needsUpdate=true
  rider.position.copy(path((time*.31)%1));rider.position.y+=.87
 }
 return {
  setup(){
   scene.add(world)
   pause.before(cut)
   cut.onclick=()=>{
    cutaway=!cutaway
    walls.forEach(w=>w.visible=!cutaway)
    cut.textContent=cutaway?'Kesiti kapat':'Kesiti aç'
    animate();refresh()
   }
   pause.textContent='Seyri durdur'
   pause.onclick=()=>{
    paused=!paused;last=-1
    pause.textContent=paused?'Seyri sürdür':'Seyri durdur'
   }
   cab.textContent='Yolcu kamerası';helm.textContent='Kaptan kamerası'
   cab.onclick=()=>watch(false);helm.onclick=()=>watch(true)
   back.onclick=exit;dialog.oncancel=exit
  },
  get phase(){return phase},
  get stage(){return rows[phase-1]},
  get label(){return phase+'/20 · '+titles[phase-1]},
  active:id=>!finished&&pieces[id]?.phase===phase,
  clear:p=>p.z>=35,
  change(missing){
   const next=missing.values().next().value?.phase||20
   if(next===phase&&finished===!missing.size)return false
   if(phase<=4&&next>4)time=0
   phase=next;finished=!missing.size
   stages.forEach((stage,i)=>stage.visible=finished||i+1<phase)
   world.scale.setScalar(finished?.296:.203)
   world.position.z=finished?0:-15
   pause.hidden=phase<2;cab.hidden=phase<5;helm.hidden=phase<19;cut.hidden=phase<3
   if(dialog.open&&(aboard?helm.hidden:cab.hidden))exit()
   last=-1;animate()
   renderer.shadowMap.needsUpdate=true
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   const changed=night!==dark||reduced!==prefs.reduced
   if(!changed&&(paused||reduced||last>=0&&now-last<32))return false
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
   exit();dialog.remove();cut.remove();world.removeFromParent()
   world.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of owned)resource.dispose()
   for(const b of [pause,cab,helm]){b.hidden=true;b.onclick=null}
   helm.textContent='Dalış yap'
  }
 }
}
