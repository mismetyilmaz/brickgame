import * as T from 'three'
import {scene,renderer} from './scene.js'
import {unit} from './bricks.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'

const names=['Pervaneli ada','Ay sarayı','Dört gök kulesi','Şelale kapısı','Asma bahçeler','Bulut zeplini','Gökyüzü iskelesi']
const step=unit*3, gold=0xffbd42, navy=0x293757, cream=0xfff3d7
const smooth=v=>T.MathUtils.smoothstep(v,0,1)
export function sky(pieces){
 const groups=names.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const root=new T.Group(),island=new T.Group(),modules=[],rotors=[],flags=[],gardens=[],flows=[]
 root.name='Gökyüzündeki şato'
 root.add(island)
 const resources=new Set(),colors=new Map()
 let phase=0,flight=0,landedAt=0,last=-1,night=false,ship,prop
 function own(o){resources.add(o);return o}
 function material(color){
  if(!colors.has(color))colors.set(color,own(new T.MeshStandardMaterial({color,roughness:.46})))
  return colors.get(color)
 }
 const cube=own(new T.BoxGeometry()),barrel=own(new T.CylinderGeometry(1,1,1,20))
 const glass=own(new T.MeshStandardMaterial({color:0x78bce7}))
 const water=own(new T.MeshStandardMaterial({color:0x72c9d2,transparent:true,opacity:.78,depthWrite:false}))
 function add(parent,m,x=0,y=0,z=0){
  m.position.set(x,y,z)
  parent.add(m)
  return m
 }
 function box(parent,c,x,y,z,w,h,d){
  const m=add(parent,new T.Mesh(cube,material(c)),x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function hub(parent,c,x,y,z,r,h){
  const m=add(parent,new T.Mesh(barrel,material(c)),x,y,z)
  m.scale.set(r,h,r)
  return m
 }
 function blocks(parent,rows,x=0,z=0){
  const isWindow=p=>p.color==='#78bce7'&&p.phase>=2&&p.phase<=4&&p.y>0
  const windows=rows.filter(isWindow)
  if(windows.length)add(parent,structure(windows,glass),x,0,z)
  const m=structure(rows.filter(p=>!isWindow(p)))
  own(m.userData.material)
  add(parent,m,x,0,z)
 }
 function pennant(parent,x,y,z,c){
  const flag=add(parent,new T.Group(),x-32,y*step,z-32)
  hub(flag,gold,0,1,0,.17,3)
  for(let i=0;i<5;i++)box(flag,c,.48+.88*i,1.75,0,.9,2.3-.36*i,.18)
  flags.push(flag)
 }
 function engine(parent,x,z){
  hub(parent,navy,x,1,z,2,5)
  hub(parent,gold,x,-1,z,2.2,.6)
  hub(parent,navy,x,-2.3,z,.56,2.4)
  const rotor=add(parent,new T.Group(),x,-3.4,z)
  for(let i=0;i<4;i++){
   const blade=add(rotor,new T.Group())
   blade.rotation.y=i*Math.PI/2
   box(blade,0xb5653e,3.8,0,0,6,.45,1.45).rotation.x=.2
   box(blade,cream,6.65,0,0,.95,.47,1.46).rotation.x=.2
  }
  hub(rotor,gold,0,0,0,1.35,1.3)
  rotors.push(rotor)
 }
 function crest(parent,x,y,z,r){
  const frame=hub(parent,gold,x,y,z,r,.35)
  frame.rotation.x=Math.PI/2
  hub(parent,navy,x,y,z+.21,r*.83,.24).rotation.x=Math.PI/2
  for(let j=0;j<4;j++){
   const ray=box(parent,cream,x,y,z+.37,.27,j%2?r*.9:r*1.42,.12)
   ray.rotation.z=j*Math.PI/4
  }
  box(parent,gold,x,y,z+.51,.68,.68,.21).rotation.z=Math.PI/4
 }
 const clouds=[],puff=own(new T.SphereGeometry(1,12,8))
 function cloud(parent,x,y,z,s){
  const group=add(parent,new T.Group(),x,y,z)
  group.scale.setScalar(s)
  for(const [dx,dy,r] of [[-3,0,2.25],[0,.68,3.2],[3.4,0,2],[1.5,-.36,2]]){
   const m=add(group,new T.Mesh(puff,material(0xfff8ed)),dx,dy,0)
   m.scale.set(r,r*.68,r*.92)
  }
  clouds.push({group,x,y})
 }
 function waterfall(parent,x){
  for(let i=0;i<6;i++){
   const stream=add(parent,new T.Mesh(cube,water),x-1.65+i*.66,0,26.45+Math.sin(i)*.23)
   stream.scale.set(.7,1,.74)
   flows.push(stream)
  }
 }
 const spray=add(root,new T.InstancedMesh(cube,material(0xb8ebe1),52))
 spray.frustumCulled=false
 const matrix=new T.Matrix4()
 function finish(n){
  const part=modules[n]=add(n<=4?island:root,new T.Group())
  const rows=groups[n-1]
  if(n<=4)blocks(part,rows,0,n===2||n===3?-6:0)
  if(n===1){
   for(const x of [-12,12])for(const z of [-18,-2])engine(part,x,z)
  }
  if(n===2){
   pennant(part,32,43,49,0xed5643)
   crest(part,0,25*step,22.1,2.85)
   for(const x of [-4,4]){
    box(part,0x5265a3,x,24*step,22.14,1.2,7,.2)
    box(part,gold,x,21*step,22.3,1.25,.35,.2)
   }
  }
  if(n===3)for(const x of [19,45]){
   for(const dx of [-3,3]){
    box(part,0xb0434a,x-32+dx,12,22.14,1.62,7,.18)
    box(part,gold,x-32+dx,12,22.29,.92,.92,.18).rotation.z=Math.PI/4
   }
   pennant(part,x,32,49,0x47bcb8)
   pennant(part,x,33,40,0xf598ae)
  }
  if(n===4){
   crest(part,0,10.6*step,20.15,1.42)
   for(const x of [22,42])pennant(part,x,19,49,0xffbd42)
   for(const x of [-9,9])waterfall(part,x)
  }
  if(n===5)for(const sign of [-1,1]){
   const garden=add(part,new T.Group())
   blocks(garden,rows.filter(p=>sign*(p.x-32)>0),-sign*18,-18)
   gardens.push(garden)
   cloud(part,sign*21,3,-6,1.25)
   cloud(part,sign*9,1.5,8,.72)
   cloud(part,sign*27,6,-22,.93)
  }
  if(n===6){
   ship=add(part,new T.Group())
   blocks(ship,rows,0,-18)
   prop=add(ship,new T.Group(),-12.7,11*step,0)
   hub(prop,navy,0,0,0,.95,2.1).rotation.z=Math.PI/2
   for(const sign of [-1,1])box(prop,gold,0,sign*2.15,0,.45,3.7,.98)
   for(const z of [-2.1,2.1])for(const x of [-4,0,4])box(ship,cream,x,2.55,z,1.55,1,.21)
  }
 }
 function animate(t,blend){
  const rise=phase===2?blend:1
  island.position.y=(10+.46*Math.sin(t*.8))*rise
  rotors.forEach((m,i)=>m.rotation.y=t*(i%2?2.25:-2.25))
  flags.forEach((m,i)=>m.rotation.y=.3*Math.sin(t*2.1+i))
  for(let n=2;n<=4;n++)if(modules[n]){
   const part=modules[n],a=phase===n+1?blend:1
   part.position.z=(n===4?0:6)-(n===4?20:36)*smooth((a-.2)/.8)
   part.position.y=11*step*smooth(a/.35)-island.position.y*(1-smooth(a/.35))+5*Math.sin(a*Math.PI)
  }
  if(flows.length){
   const a=phase===5?blend:1
   const high=island.position.y+12*step
   flows.forEach((m,i)=>{
    const length=(high-1.2+Math.sin(t*3+i)*.65)*a
    m.scale.y=length
    m.position.y=step-length*.5
    m.position.z=26.52+.18*Math.sin(t*2+i)
   })
   for(let i=0;i<52;i++){
    const u=(t*.64+i*.618)%1,x=i%2?9:-9,s=(.12+.23*u)*a
    matrix.makeScale(s,s*2.3,s).setPosition(x+2.25*Math.sin(i*3.8),high*(1-u)+.6,6.98+u*u*1.8)
    spray.setMatrixAt(i,matrix)
   }
   spray.instanceMatrix.needsUpdate=true
  }
  clouds.forEach(({group,x,y},i)=>{
   group.position.x=x+Math.sin(t*.3+i)*(i%3===1?.65:2.3)
   group.position.y=y+.35*Math.sin(t*.6+i)
  })
  gardens.forEach((m,i)=>{
   const sign=i?1:-1,a=phase===6?blend:1
   m.position.set(sign*(18+8*a),a*(14+i*4+1.2*Math.sin(t*.75+i*3)),18-17*a)
  })
  if(ship){
   const a=phase===7?blend:1,theta=Math.max(0,t-flight)*.13
   ship.position.set(34*Math.sin(theta)*a,(36+1.45*Math.sin(t*.6))*smooth(a/.5),18+(-28+28*Math.cos(theta))*a)
   ship.rotation.y=theta*a
   ship.rotation.z=.035*Math.sin(t*1.2)
   prop.rotation.x=t*5
  }
 }
 return {
  setup(){scene.add(root);spray.visible=false},
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/7 · '+names[phase-1]},
  // Leave clearance beneath the airborne platform and its rotors.
  clear:p=>phase===1||p.z>=38||p.y<12,
  change(missing){
   const next=missing.values().next().value?.phase||7
   if(next===phase)return false
   landedAt=phase&&next===phase+1&&!prefs.reduced?performance.now():-Infinity
   phase=next
   if(phase===7)flight=Number.isFinite(landedAt)?landedAt/1000+1.75:performance.now()/1000-8.4
   for(let n=1;n<phase;n++)if(!modules[n])finish(n)
   modules.forEach((m,n)=>m.visible=n<phase)
   spray.visible=phase>=5
   renderer.shadowMap.needsUpdate=true
   last=-1
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   if(phase<2||last>=0&&night===dark&&(prefs.reduced||now-last<32))return false
   last=now;night=dark
   glass.emissive.setHex(dark?0xffa62d:0)
   animate(now/1000,prefs.reduced?1:smooth((now-landedAt)/1750))
   return true
  },
  dispose(){
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const r of resources)r.dispose()
  }
 }
}
