import * as T from 'three'
import {scene,renderer} from './scene.js'
import {unit} from './bricks.js'
import {structure} from './windmill.js'
import {mounts,treeClearance} from './tree-layout.js'
import {prefs} from './preferences.js'

const names=['Kökler ve dallar','Sepetli asansörler','Kızıl çatı','Zümrüt çatı','Asma köprüler','Yaprak denizi','Ağacın tacı','Çiçek bahçesi']
const stride=unit*3
const gold='#ffbd42'
export function tree(pieces){
 const root=new T.Group(),models=[],owned=new Set(),lifts=[],animals=[]
 const groups=names.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const pause=document.getElementById('pauseMill')
 let phase=0,paused=false,last=-1,t=0,night,reduced
 const own=item=>(owned.add(item),item)
 const paint=color=>own(new T.MeshStandardMaterial({color,roughness:.44}))
 const lantern=paint(0xffffff),rope=paint(0x704329),metal=paint(0x394354)
 const ball=own(new T.SphereGeometry(1,10,6)),rod=own(new T.CylinderGeometry(1,1,1,8))
 function add(parent,node,x=0,y=0,z=0){
  parent.add(node);node.position.set(x,y,z)
  return node
 }
 function oval(parent,mat,x,y,z,w,h,d){
  const node=add(parent,new T.Mesh(ball,mat),x,y,z)
  node.scale.set(w,h,d)
  return node
 }
 function line(parent,a,b,r=.1,mat=rope){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a))
  const node=add(parent,new T.Mesh(rod,mat),...a)
  node.position.addScaledVector(d,.5)
  node.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
  node.scale.set(r,d.length(),r)
  return node
 }
 function blocks(parent,rows,mat){
  if(!rows.length)return
  const part=structure(rows,mat)
  own(part.userData.material)
  parent.add(part)
 }
 const bark=paint(0x69382d),oak=paint(0xba6530),trim=paint(0xffcf69)
 const warm=paint(0xffc951)
 const cube=own(new T.BoxGeometry())
 function box(parent,mat,x,y,z,w,h,d){
  const node=add(parent,new T.Mesh(cube,mat),x,y,z)
  node.scale.set(w,h,d)
  return node
 }
 function cottage(g){
  // Circular windows and a recessed oak door at the end of the path.
  for(const [y,z,r] of [[6,4.27,1.45],[30,2.3,3.75]]){
   const ring=own(new T.TorusGeometry(r,.35,8,32))
   if(y===6){
    box(g,bark,0,2.75,4.25,6.7,5.5,.7)
    oval(g,bark,0,5.35,4.2,3.35,3.7,.48)
    for(let j=-2;j<=2;j++){
     const h=5+Math.sqrt(8-j*j)
     box(g,oak,j*1.1,h/2,4.68,1.04,h,.32)
    }
    oval(g,trim,1.65,2.75,5.1,.37,.37,.37)
    box(g,honey,0,.38,5,7,.76,2)
   }
   const depth=z+(y===6?.72:0)
   oval(g,warm,0,y,depth,r,r,.25)
   add(g,new T.Mesh(ring,y===6?bark:trim),0,y,depth+.15)
   box(g,bark,0,y,depth+.32,.3,2*r,.25)
   box(g,bark,0,y,depth+.32,2*r,.3,.25)
  }
 }
 const honey=paint(0xeaac72)
 function vines(g,top){
  const leaves=[],bulbs=[]
  function vine(x,y,z,len,seed){
   for(let j=0;j<len;j++){
    const side=j%2?1:-1
    leaves.push([x+.5*Math.sin(seed+j*.45)+side*.45,y-j*.72,z+.35*Math.sin(j),side,seed+j])
   }
   bulbs.push([x+.5*Math.sin(seed+len*.45),y-len*.72,z])
  }
  for(const sign of [-1,1]){
   if(top){
    for(let i=0;i<5;i++)vine(sign*(5+i*2.6),45-i*.44,3.8,4+((i*7+(sign+1))%8),i)
    for(let i=0;i<8;i++)vine(sign*(6+i*2.1),47, i<5?-14:-12,6+i%5,i)
   }else{
    for(let i=0;i<7;i++)vine(sign*(3+i*1.8),20.6,2.8,i===6?3:6+(i*3)%8,i)
    for(let i=0;i<5;i++)vine(sign*(19+i*1.9),20.6,2.9,4+i%4,i)
   }
  }
  const ivy=add(g,new T.InstancedMesh(ball,own(new T.MeshStandardMaterial()),leaves.length))
  const buds=add(g,new T.InstancedMesh(ball,warm,bulbs.length))
  const dummy=new T.Object3D()
  leaves.forEach(([x,y,z,side,i],k)=>{
   dummy.position.set(x,y,z)
   dummy.rotation.z=side*.68
   dummy.scale.set(.63,1.03,.45)
   dummy.updateMatrix()
   ivy.setMatrixAt(k,dummy.matrix)
   ivy.setColorAt(k,new T.Color([0x35836a,0x479555,0x9dcc65,0x659947][i%4]))
  })
  bulbs.forEach(([x,y,z],i)=>buds.setMatrixAt(i,new T.Matrix4().makeScale(.52,.7,.52).setPosition(x,y,z)))
 }
 function finish(n){
  const group=models[n]=add(root,new T.Group())
  const rows=groups[n-1]
  if(n===1){cottage(group);vines(group,false)}
  if(n===6)vines(add(group,new T.Group(),0,-44*stride,26),true)
  if(n===2){
   for(const x of [-20,20]){
    const side=rows.filter(p=>(p.x-32)*x>0)
    blocks(group,side.filter(p=>p.z<36))
    const basket=add(group,new T.Group())
    basket.name='Sepet '+x
    blocks(basket,side.filter(p=>p.z>=36))
    for(const dx of [-2.5,2.5])line(basket,[x+dx,3.8,7],[x,6,7],.12)
    const cord=line(group,[x,6,7],[x,31*stride,7],.115)
    const wheel=add(group,new T.Group(),x,32*stride,7)
    add(wheel,new T.Mesh(own(new T.TorusGeometry(1,.2,7,18)),metal))
    for(const a of [0,Math.PI/2])line(wheel,[Math.sin(a),Math.cos(a),0],[-Math.sin(a),-Math.cos(a),0],.14,rope)
    lifts.push({basket,cord,wheel,x})
   }
   return
  }
  blocks(group,rows.filter(p=>p.color!==gold))
  blocks(group,rows.filter(p=>p.color===gold),lantern)
  const [dy,dz]=mounts[n-1]
  group.position.set(0,dy*stride,dz)
  if(n===5){
   for(const x of [-15,7])for(const z of [19,21]){
    let prev=[x,4.45,z]
    for(let i=1;i<=8;i++){
     const next=[x+i,4.45-1.45*Math.sin(Math.PI*i/8),z]
     line(group,prev,next)
     if(i%2===0&&i<8)line(group,[x+i,1,z],next,.07)
     prev=next
    }
   }
  }
 }
 const canFit=treeClearance(pieces)
 const colors=[0xf58991,0xffbf42,0x48b6bb,0x925fa9].map(paint)
 const ivory=paint(0xfff5d1)
 for(let i=0;i<7;i++){
  const bird=i<3,body=add(root,new T.Group()),wings=[]
  const color=colors[i%4]
  oval(body,bird?ivory:metal,0,0,0,bird?.65:.15,.27,bird?.38:.6)
  if(bird){
   oval(body,color,.44,.24,0,.37,.36,.36)
   oval(body,colors[1],.83,.2,0,.24,.1,.11)
   for(const side of [-1,1])oval(body,metal,.59,.33,side*.31,.07,.07,.07)
  }
  for(const side of [-1,1]){
   const wing=add(body,new T.Group())
   if(bird)oval(wing,color,-.08,0,side*.65,.41,.12,.78)
   else{
    oval(wing,color,side*.47,0,.25,.48,.1,.54)
    oval(wing,colors[(i+1)%4],side*.36,0,-.39,.36,.1,.34)
   }
   wings.push(wing)
  }
  animals.push({body,wings,bird})
 }
 const lights=own(new T.BufferGeometry())
 const points=new Float32Array(180*3)
 lights.setAttribute('position',new T.BufferAttribute(points,3))
 const flies=add(root,new T.Points(lights,own(new T.PointsMaterial({color:0xffed85,size:3,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))))
 flies.frustumCulled=false
 function animate(){
  for(const {basket,cord,wheel,x} of lifts){
   const h=(1+Math.sin(t*.38+Math.sign(x)*Math.PI/2))*11*stride
   basket.position.y=h
   cord.position.y=(31*stride+h+6)/2
   cord.scale.y=31*stride-h-6
   wheel.rotation.z=h
  }
  animals.forEach(({body,wings,bird},i)=>{
   const a=t*(bird?.26:.46)+i*2.4
   body.visible=phase>1&&(!night||bird)
   if(bird){
    body.position.set(32*Math.sin(a),40+i*1.15+1.2*Math.sin(a*3),-6+25*Math.cos(a))
    body.rotation.y=Math.atan2(25*Math.sin(a),32*Math.cos(a))
   }else body.position.set((i%2?1:-1)*(19+7*Math.sin(a)),9+4*Math.cos(a*2),17+5*Math.cos(a))
   wings.forEach((wing,j)=>wing.rotation[bird?'x':'z']=(j?1:-1)*(.35+.7*Math.sin(i+t*(bird?7:12))))
  })
  flies.visible=night&&phase>1
  if(flies.visible){
   for(let i=0;i<points.length;i+=3){
    const a=i*2.4+t*.064
    points[i]=Math.sin(a)*(26+6*Math.sin(t+i))
    points[i+1]=5+((i*17)%50)+2*Math.sin(i+t*.8)
    points[i+2]=-4+22*Math.cos(a)+Math.sin(i+t)
   }
   lights.attributes.position.needsUpdate=true
  }
 }
 return {
  setup(){
   root.name='Yaşam Ağacı'
   scene.add(root)
   pause.textContent='Hareketi durdur'
   pause.onclick=()=>{paused=!paused;last=-1;pause.textContent=paused?'Hareketi başlat':'Hareketi durdur'}
  },
  get phase(){return phase},
  get stage(){return groups[phase-1]},
  get label(){return phase+'/8 · '+names[phase-1]},
  active:id=>pieces[id]?.phase===phase,
  clear:p=>canFit(p,phase),
  change(missing){
   const next=missing.values().next().value?.phase||8
   if(phase===next)return false
   phase=next
   for(let n=1;n<phase;n++)if(!models[n])finish(n)
   models.forEach((m,n)=>m.visible=n<phase)
   pause.hidden=phase===1
   last=-1
   renderer.shadowMap.needsUpdate=true
   animate()
   return true
  },
  tick(now){
   const dark=scene.userData.environment===2
   if(last>=0&&night===dark&&reduced===prefs.reduced&&(phase===1||paused||reduced||now-last<32))return false
   reduced=prefs.reduced
   night=dark
   warm.emissive.setHex(dark?0xffa326:0x321600)
   lantern.emissive.setHex(dark?0xff9925:0x2d1600)
   if(last>=0&&!paused&&!reduced)t+=Math.min(.1,(now-last)/1000)
   last=now
   animate()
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
