import * as T from 'three'
import {scene,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {bounds} from './rules.js'
import {marbleHit} from './audio.js'
import {route,times,keys} from './marble-route.js'

const titles=['Spiral asansör','Bal rengi viyadük','Çift makas','Tahterevalli','Çan tüneli','Nota köprüsü','Girdap hunisi','Dönüş hattı']
const palette=[0xf25549,0xff9437,0xffc539,0x86c852,0x23bdb0,0x5688d6,0xb886ed]
const brass=0xffba43,ink=0x26345b,cream=0xfff3d7
const vec=(n,t,b=0)=>new T.Vector3(...route(n,t,b))
const up=new T.Vector3(0,1,0)
export function marble(pieces){
 const root=new T.Group(),groups=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 root.name='Melodi'
 const carriers=[],sections=[],owned=new Set(),paints=new Map(),balls=[],bars=[],events=[]
 const pause=document.getElementById('pauseMill')
 const occupied=new Uint8Array(4096)
 for(const p of pieces){
  const a=bounds(p)
  for(let x=a.x;x<a.X;x++)for(let z=a.z;z<a.Z;z++)occupied[x*64+z] ||= p.phase
 }
 let phase=0,count=0,paused=false,previous=-1,elapsed=0,total=0
 let lever,gate,spinner,pendulum,keyWheel
 function own(item){owned.add(item);return item}
 const cube=own(new T.BoxGeometry()),sphere=own(new T.SphereGeometry(1.08,24,16))
 const cylinder=own(new T.CylinderGeometry(1,1,1,24))
 function mat(color){
  if(!paints.has(color))paints.set(color,own(new T.MeshStandardMaterial({color,roughness:.29,metalness:.08})))
  return paints.get(color)
 }
 function add(parent,m,x=0,y=0,z=0){
  parent.add(m);m.position.set(x,y,z)
  return m
 }
 function box(parent,c,x,y,z,w,h,d){
  const m=add(parent,new T.Mesh(cube,mat(c)),x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function disk(parent,c,x,y,z,r,h){
  const m=add(parent,new T.Mesh(cylinder,mat(c)),x,y,z)
  m.scale.set(r,h,r)
  return m
 }
 const board=add(root,new T.Group(),-32,0,-32)
 for(let i=0;i<8;i++){
  const ball=add(board,new T.Mesh(sphere,mat(palette[(i*3)%7])))
  ball.visible=false
  const carrier=add(board,new T.Group())
  carrier.visible=false
  box(carrier,ink,3,0,0,6,.28,.78)
  disk(carrier,brass,6,0,0,1.17,.27)
  carriers.push(carrier)
  const stripe=own(new T.TorusGeometry(1.06,.055,6,24))
  ball.add(new T.Mesh(stripe,mat(cream)))
  balls.push(ball)
 }
 const cup=add(board,new T.Group())
 disk(cup,ink,0,-1.54,0,1.98,.6)
 const lip=add(cup,new T.Mesh(own(new T.TorusGeometry(1.83,.28,8,32)),mat(brass)),0,-.66,0)
 lip.rotation.x=Math.PI/2
 cup.visible=false
 // Sweep parallel rails along the same curve used by the marble centres.
 function rails(parent,n,branch=0,start=0,end=1,origin=new T.Vector3()){
  const samples=n===1?280:n===8?120:64
  const tracks=[[],[]]
  const ties=add(parent,new T.InstancedMesh(cube,mat(n===6?ink:0x975342),Math.floor(samples/8)+1))
  const dummy=new T.Object3D()
  for(let i=0;i<=samples;i++){
   const u=start+(end-start)*i/samples
   const point=vec(n,u,branch).sub(origin)
   const tangent=vec(n,Math.min(1,u+.001),branch).sub(vec(n,Math.max(0,u-.001),branch)).normalize()
   const side=tangent.clone().cross(up).normalize()
   for(let j=0;j<2;j++){
    const p=point.clone().addScaledVector(side,j?.91:-.91)
    p.y-=.91;tracks[j].push(p)
   }
   if(i%8===0){
    dummy.position.copy(point);dummy.position.y-=1.39
    dummy.rotation.y=Math.atan2(-side.z,side.x)
    dummy.scale.set(2.92,.39,.58);dummy.updateMatrix()
    ties.setMatrixAt(i/8,dummy.matrix)
   }
  }
  for(const line of tracks){
   const path=new T.CatmullRomCurve3(line)
   parent.add(new T.Mesh(own(new T.TubeGeometry(path,samples,.22,8)),mat(branch?0x5ad4d0:brass)))
  }
 }
 function support(group,n,u,top,branch=0){
  const [x,y,z]=route(n,u,branch)
  const length=y-1.25-top*.96
  if(length>0)disk(group,ink,x,top*.96+length/2,z,.54,length)
 }
 function musicBox(group){
  // Staff, enamel notes and a turning brass winding key.
  for(let i=0;i<5;i++)box(group,brass,21,4.25+i*.78,60.07,36,.11,.14)
  const notes=[0,1,3,4,2,1,3,2,0]
  for(let i=0;i<notes.length;i++){
   const x=5+i*4,y=4.25+notes[i]*.78
   disk(group,palette[i%7],x,y,60.24,.77,.38).rotation.x=Math.PI/2
   box(group,cream,x+.63,y+1.02,60.31,.28,2,.23)
  }
  disk(group,ink,51,3.5,60.15,2.55,.65).rotation.x=Math.PI/2
  keyWheel=add(group,new T.Group(),51,3.5,60.62)
  disk(keyWheel,brass,0,0,0,.56,1.1).rotation.x=Math.PI/2
  const loop=own(new T.TorusGeometry(1.14,.29,8,24))
  for(const x of [-1.31,1.31])add(keyWheel,new T.Mesh(loop,mat(brass)),x,0,.5)
 }
 function build(n){
  const group=sections[n]=add(board,new T.Group())
  if(n<8){
   const blocks=structure(groups[n-1])
   own(blocks.userData.material)
   add(group,blocks,32,0,32)
  }
  if(n===4){
   const mid=vec(4,.5)
   lever=add(group,new T.Group(),mid.x,mid.y,mid.z)
   rails(group,4,0,0,.23);rails(group,4,0,.77,1)
   rails(lever,4,0,.23,.77,mid)
   box(lever,0xef775d,0,-1.86,0,12,.66,3.4).rotation.z=Math.atan(5/22)
   disk(group,ink,37,22.6,26,1.53,3.2)
   disk(lever,brass,0,-2,0,1.22,4.4).rotation.x=Math.PI/2
   pendulum=add(group,new T.Group(),35,16,18.35)
   box(pendulum,brass,0,-4,0,.42,8,.5)
   disk(pendulum,0xef775d,0,-8,0,1.6,.7).rotation.x=Math.PI/2
   for(let i=0;i<7;i++)box(group,palette[i],29+i*2,18,18.1,1.35,2,.46)
  }else if(n===7){
   rails(group,7,0,0,.14)
   const profile=[[1.25,8.4],[9.8,14.8],[10.25,14.4],[1.25,7.9],[1.25,8.4]]
   const bowl=own(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80))
   const enamel=own(new T.MeshStandardMaterial({color:0x42c5c0,side:T.DoubleSide,roughness:.28}))
   add(group,new T.Mesh(bowl,enamel),50,0,41)
   // Leave the mouth of the funnel open where the rails enter.
   const rim=own(new T.LatheGeometry([new T.Vector2(9.8,14.8),new T.Vector2(10,16.4)],80,.23,5.24))
   add(group,new T.Mesh(rim,enamel),50,0,41)
   for(const [r,y] of [[10,16.4],[7.6,13.23],[4.4,10.84],[1.38,8.56]]){
    const band=add(group,new T.Mesh(own(new T.TorusGeometry(r,.15,8,80,r===10?5.24:Math.PI*2)),mat(r===10?brass:cream)),50,y,41)
    band.rotation.x=Math.PI/2
    if(r===10)band.rotation.z=Math.PI/2-5.47
   }
  }else rails(group,n)
  if(n===1){
   spinner=add(group,new T.Group(),12,43,12)
   for(let j=0;j<4;j++){
    const arm=add(spinner,new T.Group())
    arm.rotation.y=j*Math.PI/2
    box(arm,brass,2.6,0,0,5.2,.44,.74)
    disk(arm,0xef775d,4.9,0,0,.55,.75)
   }
   for(let i=0;i<12;i++){
    const [x,y,z]=route(1,(i+.5)/12)
    const beam=box(group,ink,(x+12)/2,y-1.72,(z+12)/2,6,.45,.65)
    beam.rotation.y=Math.atan2(12-z,x-12)
   }
  }
  if(n===2)for(const [x,h] of [[25,35],[35,33],[45,31]])support(group,2,(x-12)/36,h)
  if(n===3){
   for(const [u,h] of [[.06,30],[.29,30],[.5,28],[.73,27],[.94,26]])support(group,3,u,h)
   support(group,3,.5,19,1)
   rails(group,3,1)
   gate=add(group,new T.Group(),48,32,6)
   box(gate,0xef775d,1.8,.02,0,4.5,.41,.68)
   disk(gate,cream,0,-.2,0,.77,.58)
  }
  if(n===4){support(group,4,.09,25);support(group,4,.91,22)}
  if(n===5){
   support(group,5,.04,21);support(group,5,.15,21)
   support(group,5,.27,19);support(group,5,.61,18);support(group,5,.82,17)
   for(const x of [18,24]){
    disk(group,brass,x,24.3,30.35,1.5,.6).rotation.x=Math.PI/2
    disk(group,ink,x,24.3,30.72,.61,.3).rotation.x=Math.PI/2
   }
  }
  if(n===8)musicBox(group)
  if(n===6)keys.forEach((x,i)=>{
   const y=route(6,(x-12)/28)[1]-1.12
   const color=own(new T.MeshStandardMaterial({color:palette[i],roughness:.24}))
   const bar=add(group,new T.Mesh(cube,color),x,y,50)
   bar.scale.set(3.41,.44,12-i*.84)
   bars.push(bar)
   for(const sign of [-1,1])disk(group,cream,x,y+.22,50+sign*(5-i*.42),.32,.22)
  })
 }
 function label(){
  pause.hidden=count===0
  pause.textContent=paused?'Bilyeleri çalıştır':'Bilyeleri durdur'
 }
 function contact(note){
  if(note>=0)bars[note].material.emissive.setHex(0x96531a)
  if(!prefs.reduced)marbleHit(note)
 }
 function animate(dt){
  const number=Math.min(8,Math.max(2,Math.floor(total/4.6)))
  for(const bar of bars)bar.material.emissive.multiplyScalar(Math.exp(-dt*7))
  if(keyWheel)keyWheel.rotation.z=elapsed*.44
  if(spinner)spinner.rotation.y=-elapsed*5*Math.PI/times[0]
  if(lever)lever.rotation.z=0
  if(pendulum)pendulum.rotation.z=.46*Math.sin(elapsed*2.4)
  for(let i=0;i<balls.length;i++){
   const ball=balls[i]
   carriers[i].visible=false
   ball.visible=i<number
   if(!ball.visible)continue
   const clock=elapsed+i*total/number
   let t=clock%total
   for(const [time,note] of events)if(t>=time&&t-dt<time)contact(note)
   const edge=count===8?1:Math.min(1,t*5,(total-t)*4)
   ball.scale.setScalar(Math.max(.001,edge))
   let n=1
   while(n<count&&t>=times[n-1]){t-=times[n-1];n++}
   let u=t/times[n-1]
   if(n>=2&&n<=6)u*=.86+.14*u
   const branch=(i+Math.floor(clock/total)*number)%2
   if(n===3&&u<.32)gate.rotation.y=branch?-.57:-.1
   const p=vec(n,u,branch)
   if(n===1){
    const carrier=carriers[i]
    carrier.visible=true
    carrier.position.set(12,p.y-1.34,12)
    carrier.rotation.y=-Math.PI*(.5+5*u)
   }
   if(n===4&&u>=.23&&u<=.77){
    const a=(u-.23)/.54
    lever.rotation.z=.145*Math.sin(2*Math.PI*a)*Math.sin(Math.PI*a)
    p.sub(lever.position).applyAxisAngle(new T.Vector3(0,0,1),lever.rotation.z).add(lever.position)
   }
   if(dt){
    const delta=p.clone().sub(ball.position)
    const axis=up.clone().cross(delta)
    if(axis.lengthSq()>1e-8)ball.rotateOnWorldAxis(axis.normalize(),delta.length()/1.08)
   }
   ball.position.copy(p)
  }
 }
 return {
  setup(){scene.add(root);pause.onclick=()=>{paused=!paused;previous=-1;label()}},
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/8 · '+titles[phase-1]},
  clear(p){
   const {x,z,X,Z}=bounds(p)
   for(let a=x;a<X;a++)for(let b=z;b<Z;b++){
    const owner=occupied[a*64+b]
    if(owner&&owner<phase)return false
   }
   return true
  },
  change(missing){
   const next=missing.values().next().value?.phase||8
   const complete=missing.size?next-1:8
   if(next===phase&&count===complete)return false
   const changed=next!==phase
   phase=next;count=complete
   for(let i=1;i<=count;i++)if(!sections[i])build(i)
   sections.forEach((s,i)=>s.visible=i<=count)
   cup.visible=count>0&&count<8
   if(cup.visible)cup.position.copy(vec(count,1))
   total=0;events.length=0
   for(let n=1;n<=count;n++){
    if(n===6)keys.forEach((x,j)=>{
     const f=(x-12)/28
     events.push([total+times[5]*(Math.sqrt(.86**2+.56*f)-.86)/.28,j])
    })
    total+=times[n-1]
    if(n<6||n===7)events.push([total-.05,-1])
   }
   previous=-1;label()
   renderer.shadowMap.needsUpdate=true
   return changed
  },
  tick(now){
   if(!count||previous>=0&&(paused||prefs.reduced||now-previous<32))return false
   const dt=previous<0?0:Math.min(.09,(now-previous)/1000)
   previous=now;elapsed+=dt
   animate(dt)
   return true
  },
  dispose(){
   pause.hidden=true;pause.onclick=null
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const item of owned)item.dispose()
  }
 }
}
