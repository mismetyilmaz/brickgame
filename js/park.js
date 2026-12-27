import * as T from 'three'
import {scene,renderer} from './scene.js'
import {unit} from './bricks.js'
import {structure} from './windmill.js'
import {bounds} from './rules.js'
import {prefs} from './preferences.js'

const labels=['Hız treni','Atlıkarınca','Korsan gondolu','Fincanlar','Çarpışan arabalar','Seyir kulesi','Şato kapısı','Işıklı gezinti yolu']
const step=unit*3
export function park(pieces){
 const root=new T.Group(),rides=[],parts={},cars=[]
 const groups=labels.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 // Each completed attraction reserves its footprint for the rest of the build.
 const reserved=new Uint8Array(64*64)
 for(const p of pieces){
  const {x,z,X,Z}=bounds(p)
  for(let i=x;i<X;i++)for(let j=z;j<Z;j++)reserved[i*64+j] ||= p.phase
 }
 const resources=new Set()
 function own(item){resources.add(item);return item}
 function attach(parent,mesh,x=0,y=0,z=0){
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 const glow=own(new T.MeshStandardMaterial({color:0xffdf83}))
 const bulb=own(new T.SphereGeometry(.43,10,6))
 function lamp(parent,x,y,z){
  attach(parent,new T.Mesh(bulb,glow),x-32,y*step,z-32)
 }
 function pivot(parent,key,x,y,z){
  const joint=attach(parent,new T.Group(),x-32,y*step,z-32)
  const center=attach(joint,new T.Group(),32-x,-y*step,32-z)
  parts[key]=joint
  return center
 }
 function blocks(parent,rows){
  const group=structure(rows)
  own(group.userData.material)
  parent.add(group)
 }
 // Share the tiny bulbs in each string in a single draw call.
 function string(parent,points){
  const mesh=new T.InstancedMesh(bulb,glow,points.length)
  points.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeScale(.72,.72,.72).setPosition(x-32,y*step,z-32)))
  parent.add(mesh)
 }
 function entrance(parent){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#293757';ctx.fillRect(0,0,512,144)
  ctx.strokeStyle='#ffbd42';ctx.lineWidth=10;ctx.strokeRect(5,5,502,134)
  ctx.fillStyle='#fff3d7';ctx.textAlign='center';ctx.font='900 100px sans-serif'
  ctx.fillText('L U N A',256,106)
  const map=own(new T.CanvasTexture(canvas))
  map.colorSpace=T.SRGBColorSpace
  const sign=own(new T.MeshBasicMaterial({map}))
  attach(parent,new T.Mesh(own(new T.PlaneGeometry(10,2.82)),sign),0,13*step,27.04)
  const points=[]
  for(const x of [25,39]){
   for(let i=0;i<10;i++)points.push([x,1+i,59])
   const flag=own(new T.MeshStandardMaterial({color:0xed5643}))
   attach(parent,new T.Mesh(own(new T.BoxGeometry(3.4,1.8,.32)),flag),x-30,25*step,22)
  }
  for(let i=0;i<11;i++)points.push([27+i,15.2,59])
  string(parent,points)
 }
 function coaster(parent,rows){
  const path=[]
  // Trace the two stepped viaducts in opposite directions.
  for(const z of [3,13]){
   const line=rows.filter(p=>p.z===z&&p.color==='#ed5643').sort((a,b)=>a.x-b.x)
   if(z===13)line.reverse()
   for(const p of line)path.push(new T.Vector3(p.x+2-32,bounds(p).Y*unit+.76,z+1-32))
   const sign=z===3?1:-1
   for(const dz of [-3,0,3])path.push(new T.Vector3(sign*(dz?28:29),10*step+.8,-23+sign*dz))
  }
  const track=new T.CatmullRomCurve3(path,true)
  track.arcLengthDivisions=1000
  const rail=own(new T.MeshStandardMaterial({color:0xffbd42}))
  parent.add(new T.Mesh(own(new T.TubeGeometry(track,360,.26,8,true)),rail))
  const posts=new T.InstancedMesh(own(new T.CylinderGeometry(.28,.36,1,8)),rail,path.length)
  path.forEach((v,i)=>posts.setMatrixAt(i,new T.Matrix4().makeTranslation(v.x,v.y-.48,v.z)))
  parent.add(posts)
  const length=track.getLength()
  for(let i=0;i<4;i++){
   const car=attach(parent,new T.Group())
   const body=own(new T.MeshStandardMaterial({color:[0xef775d,0xffbd42,0x47bcb8,0xf598ae][i]}))
   function box(w,h,d,y,z,mat){
    attach(car,new T.Mesh(own(new T.BoxGeometry(w,h,d)),mat),0,y,z)
   }
   box(2.3,1.1,3,.85,0,body)
   box(2.2,1.2,.55,1.9,-1.22,body)
   box(2.4,.26,3.1,.7,0,rail)
   for(const x of [-.65,.65])attach(car,new T.Mesh(bulb,glow),x,1.8,0)
   cars.push(t=>{
    const u=(1+(t*9-i*3.7)%length/length)%1
    const pos=track.getPointAt(u)
    car.position.copy(pos)
    car.lookAt(pos.add(track.getTangentAt(u)))
   })
  }
 }
 function finish(i){
  const ride=rides[i]=attach(root,new T.Group())
  const rows=groups[i]
  blocks(ride,rows.filter(p=>!p.motion))
  const moving=(parent,key,x=32,y=0,z=32)=>{
   const node=pivot(parent,key,x,y,z)
   blocks(node,rows.filter(p=>p.motion===key))
   return node
  }
  if(i===0)coaster(ride,rows)
  if(i===1){
   const disk=moving(ride,'carousel',12,0,30)
   for(let j=0;j<6;j++)moving(disk,'horse'+j)
   string(disk,Array.from({length:32},(_,j)=>[12+9.9*Math.cos(j*Math.PI/16),28.5,30+9.9*Math.sin(j*Math.PI/16)]))
  }
  if(i===2)moving(ride,'ship',32,23,30)
  if(i===3){
   const table=moving(ride,'tea',52,0,30)
   ;[[48,26],[56,26],[56,34],[48,34]].forEach(([x,z],j)=>moving(table,'cup'+j,x,0,z))
  }
  if(i===4){
   ;[[7,47],[17,47],[17,57],[7,57]].forEach(([x,z],j)=>moving(ride,'car'+j,x,0,z))
   for(const x of [3,21])for(const z of [43,61])lamp(ride,x,18,z)
  }
  if(i===5){moving(ride,'lift',52,0,52);lamp(ride,52,46,52)}
  if(i===6)entrance(ride)
  if(i===6)for(const x of [25,32,39])lamp(ride,x,x===32?24:26,54)

 }
 const lanterns=groups[7].filter(p=>p.y===36).map(p=>{
  const light=attach(root,new T.Mesh(bulb,glow),p.x-31,13*step,p.z-31)
  light.visible=false
  return {light,p}
 })
 let phase=0,last=-1,night=false
 function animate(t){
  for(const move of cars)move(t)
  if(parts.carousel){
   parts.carousel.rotation.y=t*.32
   for(let j=0;j<6;j++)parts['horse'+j].position.y=.42*Math.sin(t*2+j*Math.PI)
  }
  if(parts.ship)parts.ship.rotation.z=.14*Math.sin(t*1.8)
  if(parts.tea){
   parts.tea.rotation.y=-t*.36
   for(let j=0;j<4;j++)parts['cup'+j].rotation.y=t*(j%2?1.25:-1)
  }
  if(parts.car0)for(let j=0;j<4;j++){
   const car=parts['car'+j],a=j*Math.PI/2+t*.44
   const r=4.18+.98*Math.cos(t*1.9+j*Math.PI)
   car.position.set(-20+r*Math.sin(a),0,20+r*Math.cos(a))
   car.rotation.y=a+.32*Math.sin(t*1.9+j)
  }
  if(parts.lift)parts.lift.position.y=11*(1-Math.cos(t*.56))
 }
 return {
  setup(){root.name='Lunapark';scene.add(root)},
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/8 · '+labels[phase-1]},
  clear(p){
   const {x,z,X,Z}=bounds(p)
   for(let i=x;i<X;i++)for(let j=z;j<Z;j++){
    const owner=reserved[i*64+j]
    if(owner&&owner<phase)return false
   }
   return true
  },
  change(missing){
   for(const {light,p} of lanterns)light.visible=!missing.has(p)
   const next=missing.values().next().value?.phase||8
   const count=next-1
   if(next===phase)return false
   phase=next
   for(let i=0;i<count;i++)if(!rides[i])finish(i)
   rides.forEach((r,i)=>r.visible=i<count)
   renderer.shadowMap.needsUpdate=true
   last=-1
   return true
  },
  tick(now){
   if(phase<2)return false
   const dark=scene.userData.environment===2
   if(last>=0&&dark===night&&(prefs.reduced||now-last<32))return false
   last=now
   night=dark
   glow.emissive.setHex(dark?0xffac33:0x301700)
   animate(now/1000)
   return true
  },
  dispose(){
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of resources)resource.dispose()
  }
 }
}
