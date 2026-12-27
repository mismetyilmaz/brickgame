import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {unit} from './bricks.js'
import {structure} from './windmill.js'
import {bounds} from './rules.js'
import {prefs} from './preferences.js'

const names=['Karlı zirveler','Vadi istasyonu','Zirve istasyonu','Direkler ve makaralar','Teleferik kabinleri','Dağ evleri','Kayak merkezi ve kafe','Çam ormanı ve buz göleti']
const level=3*unit
const height=x=>(39.5-(x-10)*20/44)*level
const el=id=>document.getElementById(id)
export function alps(pieces){
 const groups=names.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const root=new T.Group(),structures=[],resources=new Set(),wheels=[],smoke=[]
 root.name='Alpler'
 const reserved=new Uint8Array(4096)
 for(const p of pieces){
  const b=bounds(p)
  for(let x=b.x;x<b.X;x++)for(let z=b.z;z<b.Z;z++)reserved[x*64+z] ||= p.phase
 }
 const own=r=>(resources.add(r),r)
 const material=color=>own(new T.MeshStandardMaterial({color,roughness:.43}))
 const metal=material(0x263450),brass=material(0xffb334),light=material(0xffbd42)
 const windows=material(0xffffff)
 const ball=own(new T.SphereGeometry(1,10,7))
 const rod=own(new T.CylinderGeometry(1,1,1,10))
 function add(parent,item,x=0,y=0,z=0){
  item.position.set(x,y,z);parent.add(item);return item
 }
 function bar(parent,a,b,r,mat=metal){
  const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
  const mesh=add(parent,new T.Mesh(rod,mat),...a)
  mesh.scale.set(r,delta.length(),r)
  mesh.position.addScaledVector(delta,.5)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 }
 function blocks(parent,rows,mat){
  if(!rows.length)return
  const model=structure(rows,mat)
  own(model.userData.material)
  parent.add(model)
 }
 const rig=add(root,new T.Group())
 const rim=own(new T.TorusGeometry(1,.18,7,20))
 const cabins=[-10,2].map((z,i)=>{
  const rows=groups[4].filter(p=>p.z<28?!i:i)
  const pivot=add(root,new T.Group())
  const body=add(pivot,new T.Group(),0,-9*level,-z)
  blocks(body,rows.filter(p=>p.color!=='#79c8da'))
  blocks(body,rows.filter(p=>p.color==='#79c8da'),windows)
  for(const dx of [-2,2])bar(pivot,[dx,-3*level,0],[0,0,0],.14)
  bar(rig,[-22,height(10),z],[22,height(54),z],.115)
  for(const x of [10,21,43,54]){
   const y=height(x)-1.3
   const axle=z+(i?-1:1)
   if(i&&[21,43].includes(x))add(rig,new T.Mesh(ball,light),x-32,y+1.35,-4).scale.setScalar(.55)
   const joint=add(rig,new T.Group(),x-32,y,axle)
   wheels.push({joint,dir:i?1:-1})
   add(joint,new T.Mesh(rim,metal))
   for(let j=0;j<3;j++){
    const a=Math.cos(j*Math.PI/3),b=Math.sin(j*Math.PI/3)
    bar(joint,[-a,-b,0],[a,b,0],.12,brass)
   }
   const top=({10:38,21:31,43:21,54:18})[x]*level
   bar(rig,[x-32,y,axle],[x-32,y,-4],.24)
   bar(rig,[x-32,y,-4],[x-32,top-.5,-4],.3)
  }
  return {rows,pivot,z}
 })
 const snow=own(new T.BufferGeometry()),flakes=new Float32Array(240*3)
 for(let i=0;i<flakes.length;i++)flakes[i]=Math.random()*59-29.5
 snow.setAttribute('position',new T.BufferAttribute(flakes,3))
 const fall=add(root,new T.Points(snow,own(new T.PointsMaterial({size:2.6,color:0xffffff,transparent:true,opacity:.82,depthWrite:false,sizeAttenuation:false}))))
 fall.frustumCulled=false
 const pause=el('pauseMill'),follow=el('followTrain')
 let phase=0,t=0,last=-1,paused=false,saved,night
 function track(on){
  if(on){
   saved={target:controls.target.clone(),position:camera.position.clone(),zoom:camera.zoom}
  }else if(saved){
   controls.target.copy(saved.target);camera.position.copy(saved.position);camera.zoom=saved.zoom
   controls.update();camera.updateProjectionMatrix();saved=null
  }
  follow.textContent=on?'Takibi bırak':'Kabini izle'
  last=-1
 }
 function finish(i){
  const group=structures[i]=add(root,new T.Group())
  const rows=groups[i]
  const panes=i===1||i===2
  blocks(group,rows.filter(p=>p.color!=='#ffbd42'&&(!panes||p.color!=='#79c8da')))
  if(panes)blocks(group,rows.filter(p=>p.color==='#79c8da'),windows)
  blocks(group,rows.filter(p=>p.color==='#ffbd42'),light)
  for(const p of rows.filter(p=>p.color==='#ed5643'&&p.y>=45&&p.type===5)){
   for(let j=0;j<5;j++){
    const mat=own(new T.MeshBasicMaterial({color:0xfff8ee,transparent:true,depthWrite:false}))
    const puff=add(group,new T.Mesh(ball,mat))
    smoke.push({puff,x:p.x-31,y:p.y*unit+level,z:p.z-31,j})
   }
  }
 }
 function animate(){
  const angle=t*.245+.86
  for(const {joint,dir} of wheels)joint.rotation.z=dir*22*Math.cos(angle)
  cabins.forEach(({pivot,z},i)=>{
   const x=32+(i?1:-1)*22*Math.cos(angle)
   pivot.position.set(x-32,height(x),z)
   pivot.rotation.z=.036*Math.cos(angle)*Math.sin(3*t+i)
  })
  if(saved){
   const cabin=cabins.find(c=>c.pivot.visible).pivot
   controls.target.copy(cabin.position);controls.target.y-=5
   camera.position.copy(controls.target).add(new T.Vector3(14,10,32))
   camera.zoom=Math.min(camera.top/14,camera.right/16)
   controls.update();camera.updateProjectionMatrix()
  }
  for(let i=1;i<flakes.length;i+=3)flakes[i]=((i*17.25-t*(2+i%5*.38))%51+51)%51
  snow.attributes.position.needsUpdate=true
  fall.position.x=Math.sin(t*.42)
  for(const {puff,x,y,z,j} of smoke){
   const u=(t*.22+j/5)%1
   puff.position.set(x+u*u*3,y+u*7,z+.35*Math.sin(t+j))
   puff.scale.setScalar(.42+u);puff.material.opacity=.4*(1-u)
  }
 }
 return {
  setup(){
   scene.add(root)
   pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Teleferiği çalıştır':'Teleferiği durdur';last=-1}
   pause.textContent='Teleferiği durdur'
   follow.onclick=()=>track(!saved)
   track(false)
  },
  active:id=>pieces[id]?.phase===phase,
  get phase(){return phase},
  get label(){return phase+'/8 · '+names[phase-1]},
  get stage(){return groups[phase-1]},
  moving:p=>phase===5&&cabins.some(c=>c.pivot.visible&&c.rows.includes(pieces[p.id])),
  clear(p){
   const b=bounds(p)
   for(let x=b.x;x<b.X;x++)for(let z=b.z;z<b.Z;z++){
    const owner=reserved[x*64+z]
    if(owner&&owner<phase)return false
   }
   return true
  },
  change(missing){
   const next=missing.values().next().value?.phase||8
   let dirty=false
   for(const {rows,pivot} of cabins){
    const ready=next>=5&&rows.every(p=>!missing.has(p))
    if(pivot.visible!==ready){pivot.visible=ready;dirty=true}
   }
   const changed=phase!==next
   if(!changed&&!dirty)return false
   phase=next
   for(let i=0;i<phase-1;i++)if(i!==4&&!structures[i])finish(i)
   structures.forEach((g,i)=>g.visible=i<phase-1)
   rig.visible=phase>=5
   fall.visible=phase>=2&&!prefs.reduced
   pause.hidden=!rig.visible
   follow.hidden=!cabins.some(c=>c.pivot.visible)
   if(saved&&follow.hidden)track(false)
   renderer.shadowMap.needsUpdate=true
   last=-1
   animate()
   return changed
  },
  tick(now){
   const dark=scene.userData.environment===2
   const snowing=phase>=2&&!prefs.reduced
   if(last>=0&&dark===night&&fall.visible===snowing&&(paused||!snowing||now-last<32))return false
   night=dark
   windows.emissive.setHex(dark?0xff9726:0)
   light.emissive.setHex(dark?0xff9e26:0x321600)
   fall.visible=snowing
   if(last>=0&&!paused&&snowing)t+=Math.min(.1,(now-last)/1000)
   last=now
   animate()
   return true
  },
  dispose(){
   track(false)
   for(const button of [pause,follow]){button.hidden=true;button.onclick=null}
   root.removeFromParent()
   root.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
   for(const resource of resources)resource.dispose()
  }
 }
}
