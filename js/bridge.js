import * as T from 'three'
import {scene,renderer} from './scene.js'
import {structure} from './windmill.js'
import {bounds} from './rules.js'
import {unit} from './bricks.js'
import {prefs} from './preferences.js'

const titles=['İstanbul Boğazı','Ortaköy ve Beylerbeyi','Çelik kuleler','Ana kablolar ve askılar','Altı şeritli yol','Boğaz koruları','Sahil evleri']
const sea=5*unit,road=sea+20*unit,top=sea+54*unit
const cable=x=>Math.abs(x)<=21?road+1.2+(top-road-1.2)*(x/21)**2:top-(top-road)*(Math.abs(x)-21)/9

export function bridge(pieces){
 const groups=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const root=new T.Group(),pause=document.getElementById('pauseMill')
 root.name='Boğaziçi'
 const stages=groups.map((rows,i)=>{
  const group=i===3?new T.Group():structure(rows)
  group.position.set(0,[0,sea,sea,0,road-2*unit,sea+9*unit,sea+9*unit][i],i===0?0:i===3?-14:-30)
  root.add(group)
  return group
 })
 const rig=stages[3],traffic=new T.Group()
 traffic.name='Trafik'
 stages[4].add(traffic)
 traffic.position.set(0,2*unit,16)
 const box=new T.BoxGeometry(),dummy=new T.Object3D()
 const steel=new T.MeshStandardMaterial({roughness:.42}),lamps=new T.MeshBasicMaterial()
 function batch(parent,n,material=steel){
  const mesh=new T.InstancedMesh(box,material,n)
  mesh.frustumCulled=false
  parent.add(mesh)
  return mesh
 }
 function block(mesh,i,x,y,z,w,h,d,color,angle=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.z=angle
  dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
  if(color!==undefined)mesh.setColorAt(i,new T.Color(color))
 }
 // Fit the flat cable modules to the two saddles and stretch each hanger to the deck.
 const cables=batch(rig,64),rails=batch(traffic,85),lights=batch(rig,46,lamps)
 let k=0,l=0
 for(const side of [-1,1]){
  const z=side*4.12
  for(const p of groups[3].filter(p=>p.z===(side<0?40:58))){
   const a=p.x-32,b=a+3,dy=cable(b)-cable(a)
   block(cables,k++,a+1.5,cable(a)+dy/2,z,Math.hypot(3,dy)+.08,.26,.27,0xb8c7d2,Math.atan2(dy,3))
   block(lights,l++,a,cable(a)+.15,z,.2,.2,.24,0xff5240)
  }
  for(const x of new Set(groups[3].filter(p=>p.z>=44&&p.z<=56).map(p=>p.x-31.5))){
   const h=cable(x)-road
   block(cables,k++,x,road+h/2,z,.115,h,.115,0x95a3ac)
  }
  block(lights,l++,30,road,z,.2,.2,.24,0xff5240)
  for(const x of [-21,21])block(lights,l++,x,top+.17,side*5,.37,.3,.37,0xff2920)
 }
 k=0
 for(const z of [-3.88,0,3.88])block(rails,k++,0,.14,z,60,.29,.17,0xeae1c7)
 for(const z of [-2.5,-1.3,1.3,2.5])for(let x=-29;x<30;x+=3)
  block(rails,k++,x,.012,z,1.38,.03,.074,0xfff7d7)
 for(const z of [-4,4])block(rails,k++,0,-.42,z,60,.44,.18,0x9aa8b5)
 const cars=batch(traffic,6*4*6),paint=[0xffbc1d,0xf3eee1,0xd84f43,0x4b84ab,0x328e85,0xe8e4db,0x8d525f]
 cars.name='Araçlar'
 function drive(t){
  let i=0
  for(let lane=0;lane<6;lane++)for(let j=0;j<4;j++){
   const dir=lane<3?-1:1,z=(lane-2.5)*1.22
   const x=dir*((t*(3.8-lane%3*.54)+lane*5.7+j*15.5+j%2*3)%62-31)
   const scale=Math.min(1,Math.max(.001,(30-Math.abs(x))/1.1))
   const part=(dx,y,w,h,d,color)=>block(cars,i++,x+dir*dx*scale,y*scale,z,w*scale,h*scale,d*scale,color)
   const c=paint[(lane*4+j)%paint.length]
   part(0,.28,1.91,.33,.8,c)
   part(-.08,.55,1.13,.26,.71,0x25334b)
   part(-.09,.71,.98,.1,.72,c)
   part(0,.085,1.52,.16,.74,0x212533)
   part(.96,.31,.05,.11,.65,0xfff7c9)
   part(-.96,.31,.05,.12,.63,0xef3626)
  }
  cars.instanceMatrix.needsUpdate=true
 }
 let phase=0,finished=false,time=0,last=-1,paused=false,night
 drive(0)
 return {
  setup(){
   scene.add(root)
   pause.textContent='Trafiği durdur'
   pause.onclick=()=>{
    paused=!paused
    pause.textContent=paused?'Trafiği başlat':'Trafiği durdur'
    last=-1
   }
  },
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/7 · '+titles[phase-1]},
  active:id=>pieces[id]?.phase===phase&&!finished,
  clear:p=>phase===1||bounds(p).z>=34,
  change(missing){
   const next=missing.values().next().value?.phase||7
   if(phase===next&&finished===!missing.size)return false
   phase=next;finished=!missing.size
   root.position.z=finished?14:0
   stages.forEach((node,i)=>node.visible=i+1<phase||finished)
   pause.hidden=phase<6
   renderer.shadowMap.needsUpdate=true
   last=-1
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   const changed=dark!==night
   if(changed){
    night=dark;lights.visible=dark
    steel.emissive.setHex(dark?0x350905:0)
    stages[2].userData.material.emissive.setHex(dark?0x9d1812:0)
   }
   if(phase<6||paused||prefs.reduced||last>=0&&now-last<32)return changed
   if(last>=0)time+=Math.min(.1,(now-last)/1000)
   last=now;drive(time)
   return true
  },
  dispose(){
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const node of stages)node.userData.material?.dispose()
   box.dispose();steel.dispose();lamps.dispose()
   pause.hidden=true;pause.onclick=null
  }
 }
}
