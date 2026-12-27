import * as T from 'three'
import {scene,controls,camera,friends,renderer} from './scene.js'
import {prefs} from './preferences.js'
import {structure} from './windmill.js'
import {bounds} from './rules.js'

const labels=['Gövde ve kokpit','Çift kanat ve kuyruk','Pervane ve tekerlekler','İniş pisti','Yolcu terminali','Hangarlar','Kontrol kulesi']
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
const curve=points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
const circuit=curve([[0,23,0],[20,23,0],[31,24,-12],[20,25,-25],[-12,25,-22],[-27,24,0],[-13,24,22],[18,26,23],[30,25,12],[19,24,0],[0,24,-1],[-23,24,-2],[-34,24,12],[-22,23,23],[-6,23,13],[-13,23,0],[0,23,0]])
const departure=curve([[-24,.18,0],[-16,.18,0],[0,1,0],[24,13,0],[32,23,-14],[14,25,-26],[-18,24,-24],[-32,24,-10],[-20,23,0],[0,23,0]])
function landingFrom(plane){
 const start=plane.position.clone()
 const heading=new T.Vector3(1,0,0).applyQuaternion(plane.quaternion)
 const turn=start.clone().addScaledVector(heading,10)
 turn.y=Math.max(21,turn.y)
 const side=turn.z<0?-1:1
 const points=[start,turn]
 if(turn.x>-22)points.push(new T.Vector3(-24,24,side*27))
 points.push(new T.Vector3(-43,21,side*12),new T.Vector3(-38,17,0),new T.Vector3(-24,10,0),new T.Vector3(-5,1.85,0),new T.Vector3(4,1.62,0),new T.Vector3(17,1.62,0))
 return new T.CatmullRomCurve3(points)
}
const el=id=>document.getElementById(id)
export function flight(pieces,refresh){
 const groups=labels.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const world=new T.Group(),plane=new T.Group(),model=new T.Group(),rotor=new T.Group()
 world.name='Güneş Kanatları';plane.name='Çift kanatlı uçak'
 plane.rotation.order='YXZ';world.add(plane);plane.add(model)
 const owned=new Set()
 function attach(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj
 }
 function bricks(parent,rows,...pos){
  const node=structure(rows)
  owned.add(node.userData.material)
  return attach(parent,node,...pos)
 }
 const body=bricks(model,groups[0],0,8)
 const wings=attach(model,new T.Group())
 bricks(wings,groups[1].filter(p=>p.x<28),16,7)
 bricks(wings,groups[1].filter(p=>p.x>=36),-6,18)
 bricks(wings,groups[1].filter(p=>p.x===28),-15,11)
 const gear=attach(model,new T.Group())
 attach(gear,rotor,17,11)
 bricks(rotor,groups[2].filter(p=>p.x>=30&&p.x<40)).rotation.z=-Math.PI/2
 const metal=new T.MeshStandardMaterial({color:0x39445a}),rod=new T.CylinderGeometry(.36,.36,1,8)
 owned.add(metal);owned.add(rod)
 function strut(parent,x,y,z,h,angle=0){
  const mesh=attach(parent,new T.Mesh(rod,metal),x,y,z)
  mesh.scale.y=h;mesh.rotation.x=angle
 }
 for(const side of [-1,1]){
  for(const z of [8,22])for(const x of [0,8])strut(wings,x,13,side*z,10.6)
  const wheel=attach(gear,new T.Group(),8,3,side*6)
  wheel.rotation.x=Math.PI/2
  const x=side<0?20:40
  bricks(wheel,groups[2].filter(p=>p.x>=x&&p.x<x+6),29-x,-1.44)
  strut(gear,8,6,side*4.5,7,side*.48)
 }
 const tail=new T.CylinderGeometry(1.45,1.45,1.2,14)
 owned.add(tail)
 attach(gear,new T.Mesh(tail,metal),-16,1.45,0).rotation.x=Math.PI/2
 strut(gear,-16,5,0,7)
 const airport=groups.slice(3,6).map(rows=>bricks(world,rows))
 // White inset window frames, windsocks and apron markings.
 const trim=new T.Group()
 airport[1].add(trim)
 const box=new T.BoxGeometry()
 owned.add(box)
 const details=[]
 function block(x,y,z,w,h,d,color){
  details.push({x,y,z,w,h,d,color})
 }
 for(let i=-24;i<=24;i+=4){
  block(i,4,-13.94,.18,5.3,.14,0xfaf0d5)
  block(i,4,-26.06,.18,5.3,.14,0xfaf0d5)
 }
 for(const z of [-13.93,-26.07])block(0,4,z,48,.17,.14,0xfff1cc)
 for(const x of [-16,0,16]){
  block(x,4,-11.9,3.5,2.1,.2,0x79c8da)
  block(x,5.32,-10.2,4.7,.3,4.4,0xffbd42)
  for(const side of [-1,1])block(x+side*1.7,3.45,-8.4,.18,3.6,.18,0x304163)
 }
 const facade=new T.InstancedMesh(box,new T.MeshStandardMaterial(),details.length)
 owned.add(facade.material)
 details.forEach(({x,y,z,w,h,d,color},i)=>{
  facade.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  facade.setColorAt(i,new T.Color(color))
 })
 trim.add(facade)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 c.filter='blur(5px)'
 c.fillStyle='#281d30'
 for(const [x,z,w,d] of [[-20,-4,38,8],[-2,-28,12,56],[-19,-8,6,16],[16,-10,1,20]])
  c.fillRect(128+4*x,128+4*z,4*w,4*d)
 const tex=new T.CanvasTexture(canvas)
 const shade=attach(world,new T.Mesh(new T.PlaneGeometry(64,64),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})))
 shade.rotation.order='YXZ';shade.rotation.x=-Math.PI/2
 owned.add(tex);owned.add(shade.geometry);owned.add(shade.material)
 const pause=el('pauseMill'),follow=el('followTrain')
 let approach,reducedMode=prefs.reduced
 let phase=0,complete=false,last=-1,paused=false,view=null,state='build',elapsed=0
 const direction=new T.Vector3()
 function track(on){
  if(on&&!view)view={pos:camera.position.clone(),target:controls.target.clone(),zoom:camera.zoom}
  if(!on&&view){
   controls.target.copy(view.target);camera.position.copy(view.pos);camera.zoom=view.zoom
   view=null;controls.update();camera.updateProjectionMatrix()
  }
  follow.textContent=view?'Takibi bırak':'Uçağı izle'
  refresh()
 }
 function leave(){if(view)track(false)}
 function setState(next){
  state=next;elapsed=0
  plane.userData.state=state
  const flying=next!=='build'&&next!=='park'
  friends.watchPlane(flying&&!prefs.reduced?plane:null)
  pause.hidden=follow.hidden=!flying||complete||prefs.reduced
  if(follow.hidden)leave()
 }
 function pose(dt){
  const reduced=prefs.reduced
  if(reduced&&complete&&state!=='park')setState('park')
  elapsed+=dt
  let bank=0
  if(state==='build'){
   plane.position.set(0,.18,phase===2?-29:-19)
   plane.scale.setScalar(phase===2?.48:.34)
   plane.rotation.set(0,0,0)
  }else if(state==='park'||reduced){
   plane.position.set(complete?17:0,complete?1.62:23,0)
   plane.scale.setScalar(.31);plane.rotation.set(0,0,0)
  }else{
   const path=state==='depart'?departure:state==='land'?approach:circuit
   const duration=state==='depart'?10:state==='land'?11:21
   const f=Math.min(1,elapsed/duration)
   const u=state==='depart'?f*f*(2-f):state==='land'?f+f*f*(1-f):f
   path.getPointAt(u,plane.position)
   path.getTangentAt(u,direction)
   const yaw=-Math.atan2(direction.z,direction.x)
   bank=bankAngle(path,u,direction)*smooth(plane.position.y/10)
   plane.rotation.set(bank,yaw,Math.asin(direction.y)*.68)
   plane.scale.setScalar(.31)
   rotor.rotation.x+=dt*21*(state==='land'?1-smooth((f-.76)/.24):1)
   if(f>=1)setState(state==='land'?'park':complete?'land':'circle')
  }
  const {x,y,z}=plane.position
  shade.visible=phase>=4
  shade.scale.copy(plane.scale)
  shade.rotation.y=plane.rotation.y
  shade.position.set(x,phase===4?.21:1.64,z)
  shade.material.opacity=.42-.21*smooth(y/23)
  if(view){
   controls.target.copy(plane.position);controls.target.y+=2
   camera.position.set(-28,13,0).applyAxisAngle(up,plane.rotation.y).add(controls.target)
   camera.zoom=Math.min(camera.right/15,camera.top/12)
   controls.update();camera.updateProjectionMatrix()
  }
 }
 const up=new T.Vector3(0,1,0)
 return {
  setup(){
   scene.add(world)
   pause.textContent='Uçuşu durdur'
   pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Uçuşu sürdür':'Uçuşu durdur';last=-1}
   follow.onclick=()=>track(!view)
   controls.addEventListener('start',leave)
  },
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/7 · '+labels[phase-1]},
  active:id=>pieces[id]?.phase===phase,
  clear(p){
   const b=bounds(p)
   return phase===1||phase===2&&p.z>=4||phase===3&&p.z>=22||phase===4||
    phase===5&&b.Z<=26||phase===6&&p.z>=38||phase===7&&p.z>=38&&p.x>=38
  },
  change(missing){
   const next=missing.values().next().value?.phase||7
   const changed=phase!==next
   if(!changed&&complete===!missing.size)return false
   const before=phase
   phase=next;complete=!missing.size
   plane.visible=phase>1;body.visible=phase>1;wings.visible=phase>=3;gear.visible=phase>=4
   airport.forEach((a,i)=>a.visible=phase>i+4)
   if(phase<4)setState('build')
   else if(complete){
    leave();paused=false;pause.hidden=follow.hidden=true
    if(!before||prefs.reduced)setState('park')
    else{
     approach=landingFrom(plane)
     setState('land')
    }
   }else if(before<4)setState(before===3?'depart':'circle')
   else if(state==='park'||state==='land')setState('circle')
   last=-1;pose(0);renderer.shadowMap.needsUpdate=true
   return changed
  },
  tick(now){
   if(reducedMode!==prefs.reduced){
    reducedMode=prefs.reduced
    if(phase>=4){
     if(reducedMode)leave()
     setState(complete?'park':'circle')
     pose(0)
     return true
    }
   }
   if(reducedMode||phase<4||state==='park'||paused||last>=0&&now-last<32)return false
   const dt=last<0?0:Math.min(.12,(now-last)/1000)
   last=now;pose(dt)
   return true
  },
  dispose(){
   leave();controls.removeEventListener('start',leave)
   friends.watchPlane(null);world.removeFromParent()
   world.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of owned)resource.dispose()
   for(const b of [pause,follow]){b.hidden=true;b.onclick=null}
  }
 }
}
const ahead=new T.Vector3()
function bankAngle(path,u,d){
 path.getTangentAt(Math.min(1,u+.025),ahead)
 return T.MathUtils.clamp((d.x*ahead.z-d.z*ahead.x)*.6,-.36,.36)
}
