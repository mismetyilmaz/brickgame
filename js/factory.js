import * as T from 'three'
import {scene,renderer} from './scene.js'
import {unit} from './bricks.js'
import {structure} from './windmill.js'
import {bounds} from './rules.js'
import {prefs} from './preferences.js'
const names=['Buhar motoru','Dişli kutusu','Taşıma bandı','Montaj robotları','Paketleme','Fabrika binası','Sevkiyat bahçesi']
const step=3*unit, blue=0x293757, gold=0xffbd42, ivory=0xfff3d7, red=0xed5643, teal=0x47bcb8
const smooth=x=>T.MathUtils.smoothstep(x,0,1)
export function factory(pieces){
 const root=new T.Group(),stages=[],resources=new Set(),gears=[],arms=[],toys=[],steam=[]
 const groups=names.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const heights=new Uint16Array(4096)
 let phase=0,last=-1,night=false,belt,press,lamps
 function own(o){resources.add(o);return o}
 const materials=new Map()
 function paint(c){
  if(!materials.has(c))materials.set(c,own(new T.MeshStandardMaterial({color:c,roughness:.43})))
  return materials.get(c)
 }
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(1,1,1,24))
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node)
  node.position.set(x,y,z)
  return node
 }
 function box(parent,c,x,y,z,w,h,d){
  const m=add(parent,new T.Mesh(cube,paint(c)),x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function wheel(parent,c,x,y,z,r,d){
  const m=add(parent,new T.Mesh(round,paint(c)),x,y,z)
  m.rotation.x=Math.PI/2
  m.scale.set(r,d,r)
  return m
 }
 function bricks(parent,rows){
  const node=structure(rows)
  own(node.userData.material)
  parent.add(node)
 }
 function gear(parent,x,y,z,c,direction){
  const hub=add(parent,new T.Group(),x,y,z)
  const shape=new T.Shape()
  for(let i=0;i<16;i++)for(const [a,r] of [[0,4.23],[.13,4.23],[.25,5.48],[.65,5.48],[.77,4.23]]){
   const angle=(i+a)*Math.PI/8
   shape[i===0&&!a?'moveTo':'lineTo'](r*Math.cos(angle),r*Math.sin(angle))
  }
  for(let i=0;i<6;i++){
   const hole=new T.Path(),a=i*Math.PI/3
   hole.absarc(2.85*Math.cos(a),2.85*Math.sin(a),.94,0,2*Math.PI,false)
   shape.holes.push(hole)
  }
  const rim=own(new T.ExtrudeGeometry(shape,{depth:1.2,bevelSize:.065,bevelThickness:.08,bevelSegments:1,curveSegments:8}))
  hub.add(new T.Mesh(rim,paint(c)))
  wheel(hub,blue,0,0,.7,1.65,1.8)
  wheel(hub,ivory,0,0,1.7,.86,.6)
  box(hub,blue,0,0,2.04,1,.27,.12)
  gears.push({hub,direction})
 }
 function toy(parent,i){
  const chassis=add(parent,new T.Group())
  const color=[red,teal,0xf598ae,gold,0xb298de][i]
  box(chassis,blue,0,.8,0,5.7,.7,3)
  for(const x of [-1.85,1.85])for(const sign of [-1,1]){
   wheel(chassis,blue,x,.82,sign*1.64,.82,.65)
   wheel(chassis,ivory,x,.82,sign*2,.4,.1)
  }
  const body=add(chassis,new T.Group()),cab=add(chassis,new T.Group())
  box(body,color,0,1.65,0,6.2,1.1,3.3)
  for(const z of [-1,1])box(body,ivory,3.12,1.75,z,.16,.52,.68)
  box(cab,0xb8ebe1,-.45,2.85,0,3.42,1.34,2.98)
  box(cab,color,-.45,3.57,0,3.65,.36,3.2)
  box(cab,color,-.45,2.85,0,.27,1.4,3.08)
  const gift=add(chassis,new T.Group())
  box(gift,teal,0,2.04,0,6.65,4.08,4.45)
  box(gift,ivory,0,4,0,6.95,.65,4.72)
  box(gift,red,0,2.21,0,1,4.42,4.8)
  box(gift,red,0,4.41,0,6.94,.18,.84)
  for(const side of [-1,1])box(gift,red,.65*side,4.78,0,1.4,.6,.9).rotation.z=.4*side
  toys.push({chassis,body,cab,gift})
 }
 function label(parent){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#293757';ctx.fillRect(0,0,768,144)
  ctx.strokeStyle='#ffbd42';ctx.lineWidth=10;ctx.strokeRect(5,5,758,134)
  ctx.fillStyle='#fff3d7';ctx.textAlign='center';ctx.font='900 94px sans-serif'
  ctx.fillText('P I T   ★   P I T',384,106)
  const map=own(new T.CanvasTexture(canvas))
  map.colorSpace=T.SRGBColorSpace
  add(parent,new T.Mesh(own(new T.PlaneGeometry(21,4)),own(new T.MeshBasicMaterial({map}))),32,17.8,16.15)
 }
 const vapor=own(new T.IcosahedronGeometry(1,1))
 function chimney(parent,x,y,z){
  for(let i=0;i<6;i++){
   const mat=own(new T.MeshBasicMaterial({color:ivory,transparent:true,depthWrite:false}))
   steam.push({m:add(parent,new T.Mesh(vapor,mat)),x,y,z})
  }
 }
 const truck=add(root,new T.Group(),-32,0,-32)
 const truckParts=groups[6].filter(p=>p.x>=16&&p.x<36&&p.z>=52&&p.y>0)
 for(const sign of [-1,1]){
  for(const x of [20,26,32]){
   wheel(truck,0x20263c,x,2.87,56+sign*4,1.95,.96)
   wheel(truck,ivory,x,2.87,56+sign*4.54,1.15,.22)
   wheel(truck,gold,x,2.87,56+sign*4.71,.48,.2)
  }
  const z=56+sign*4.1
  box(truck,blue,18.9,10,z,.35,3,.25)
  box(truck,ivory,30,9.15,z,5,1.1,.25)
  for(const x of [28.5,31.5])wheel(truck,blue,x,8.55,z+sign*.14,.54,.22)
  box(truck,ivory,30,10,z,2.6,1,.25)
 }
 function build(index){
  const group=stages[index]=add(root,new T.Group())
  const rows=groups[index]
  bricks(group,rows.filter(p=>!p.motion))
  // Mechanisms use stud coordinates relative to the back left of the board.
  const unitGroup=add(group,new T.Group(),-32,0,-32)
  if(index===0){
   gear(unitGroup,9,23,26.35,gold,1)
   wheel(unitGroup,blue,9,23,26,1.6,1)
   chimney(unitGroup,10,27,22)
  }
  if(index===1){
   for(let j=0;j<3;j++){
    const x=19+j*10
    box(unitGroup,blue,x,20.7,20,2,6,2)
    wheel(unitGroup,blue,x,23,23,1.25,7)
    gear(unitGroup,x,23,26.35,j%2?gold:0xef775d,j%2?1:-1)
   }
  }
  if(index===2){
   belt=add(unitGroup,new T.InstancedMesh(cube,paint(0x505567),30))
   for(let x=3;x<62;x+=3)wheel(unitGroup,gold,x,2.65,44.1,.59,.3)
   for(let i=0;i<5;i++)toy(unitGroup,i)
  }
  if(index===3)for(let i=0;i<2;i++){
   const x=20+12*i
   const joint=add(unitGroup,new T.Group(),x,18*step,32)
   bricks(add(joint,new T.Group(),32-x,-18*step,0),rows.filter(p=>p.motion==='arm'+i))
   box(joint,blue,0,1,8,2.7,5.5,2.6)
   box(joint,ivory,0,-.2,8,2.8,.6,2.7)
   const claw=add(joint,new T.Group(),0,0,8)
   box(claw,0x78bce7,0,-1.25,0,1.6,7.5,1.6)
   box(claw,gold,0,-5,0,3,.8,4.8)
   for(const side of [-1,1])box(claw,blue,0,-6,side*2.18,1.2,2,.55)
   arms.push({joint,claw})
  }
  if(index===4){
   press=add(unitGroup,new T.Group(),44,14,40)
   box(press,blue,0,1,0,3,5,3)
   box(press,gold,0,-1.6,0,8,.9,6)
   for(let i=0;i<3;i++)wheel(unitGroup,[red,gold,teal][i],41+i*3,11,50.2,.85,.46)
  }
  if(index===5){
   label(unitGroup)
   for(const x of [8,56])chimney(unitGroup,x,34,8)
   lamps=own(new T.MeshStandardMaterial({color:gold}))
   const bulbs=add(unitGroup,new T.InstancedMesh(cube,lamps,20))
   for(let i=0;i<20;i++)bulbs.setMatrixAt(i,new T.Matrix4().makeScale(.75,.75,.65).setPosition(3.5+3*i,14.45,16.2))
  }
 }
 const transform=new T.Matrix4()
 function animate(t){
  const cycle=t/4,beat=cycle%1
  const shift=smooth((beat-.52)/.48)
  const reach=smooth(beat/.24)-smooth((beat-.28)/.24)
  for(const {hub,direction} of gears)hub.rotation.z=direction*t*.67+(direction<0 ? -.157 : 0)
  steam.forEach(({m,x,y,z},i)=>{
   const a=(t*.29+i/6)%1
   m.position.set(x+2*a*Math.sin(t+i),y+9*a,z+a)
   m.scale.setScalar(.85+1.9*a)
   m.material.opacity=.34*(1-a)
  })
  if(belt){
   for(let i=0;i<30;i++)belt.setMatrixAt(i,transform.makeScale(1.86,.34,7.5).setPosition(3+(2*i+12*shift)%60,5.13,40))
   belt.instanceMatrix.needsUpdate=true
  }
  arms.forEach(({joint,claw},i)=>{
   joint.rotation.y=(i?1:-1)*.68*(1-smooth(beat/.17)+smooth((beat-.36)/.16))
   claw.position.y=-(i?1.65:3.05)*reach
  })
  if(press)press.position.y=14-1.9*reach
  toys.forEach(({chassis,body,cab,gift},i)=>{
   const station=(Math.floor(cycle)+i)%5
   const x=8+12*(station+shift)
   chassis.position.set(x,5.32,40)
   chassis.scale.setScalar(Math.min(smooth((x-8)/4+.95),smooth((61-x)/4)))
   body.position.y=station===1?1.6*(1-smooth((beat-.18)/.11)):0
   cab.position.y=station===2?1.7*(1-smooth((beat-.18)/.11)):0
   body.visible=phase>4&&(station>1||station===1&&beat>.24)
   cab.visible=phase>4&&(station>2||station===2&&beat>.24)
   gift.visible=phase>5&&(station>3||station===3&&beat>.24)
  })
 }
 return {
  setup(){root.name='Oyuncak fabrikası';scene.add(root)},
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/7 · '+names[phase-1]},
  clear(p){
   const {x,z,X,Z}=bounds(p)
   for(let i=x;i<X;i++)for(let j=z;j<Z;j++)if(heights[i*64+j]>p.y)return false
   return true
  },
  change(missing){
   truck.visible=truckParts.every(p=>!missing.has(p))
   const next=missing.values().next().value?.phase||7
   if(next===phase)return false
   phase=next
   heights.fill(0)
   for(let i=0;i<phase-1;i++){
    if(!stages[i])build(i)
    for(const p of groups[i]){
     const {x,z,X,Z,Y}=bounds(p)
     for(let a=x;a<X;a++)for(let b=z;b<Z;b++)heights[a*64+b]=Math.max(Y,heights[a*64+b])
    }
   }
   stages.forEach((s,i)=>s.visible=i<phase-1)
   renderer.shadowMap.needsUpdate=true
   last=-1
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   if(phase<2||last>=0&&night===dark&&(prefs.reduced||now-last<32))return false
   last=now;night=dark
   if(lamps)lamps.emissive.setHex(dark?0xffab30:0)
   animate(now/1000)
   return true
  },
  dispose(){
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const item of resources)item.dispose()
  }
 }
}
