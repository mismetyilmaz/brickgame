import {purr,sound} from './audio.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {prefs} from './preferences.js'

function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
const paints=new Map()
function paint(color){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.83}))
 return paints.get(color)
}
function add(parent,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,typeof material==='string'?paint(material):material)
 m.position.set(x,y,z)
 if(typeof material==="string")m.userData.tint=material
 parent.add(m)
 return m
}
const sphere=new T.SphereGeometry(1,22,14)
function oval(parent,c,x,y,z,w,h,d){
 const m=add(parent,sphere,c,x,y,z)
 m.scale.set(w,h,d)
 return m
}
function curve(parent,c,r,pts){
 const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 return add(parent,new T.TubeGeometry(path,Math.max(10,pts.length*3),r,8,false),c,0,0,0)
}
// Batch fixed parts of each moving segment, retaining per-vertex fur colors.
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
function combine(parent){
 const shapes=[]
 for(const child of [...parent.children]){
  if(!child.isMesh||!child.material.isMeshStandardMaterial||child.material.vertexColors||!paints.has(child.userData.tint))continue
  child.updateMatrix()
  const geo=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone()
  geo.applyMatrix4(child.matrix)
  const tint=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<tint.length;i+=3)child.material.color.toArray(tint,i)
  geo.setAttribute('color',new T.BufferAttribute(tint,3))
  shapes.push(geo)
  child.removeFromParent()
 }
 if(shapes.length)add(parent,mergeGeometries(shapes),matte,0,0,0)
}
function shadow(parent,w,d){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,'#31140ad9');g.addColorStop(.62,'#401d10a6');g.addColorStop(1,'#401d1000')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const m=add(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),0,.012,0)
 m.rotation.x=-Math.PI/2
}
const fur='#e39859',cream='#fff0d4',stripe='#b05b32',ink='#492826'
function kitten(root){
 shadow(root,6.7,5.4)
 const chest=group(root,-.56,.08,-.32)
 oval(chest,fur,0,.88,0,1.86,1.07,1.34)
 // Tapered tabby markings follow the curve of the back.
 for(const x of [-1.13,-.55,.04,.59]){
  const s=Math.sqrt(1-(x/1.86)**2)
  const points=[]
  for(let i=0;i<=16;i++){
   const a=-1.15+i*.105
   points.push([x+.13*Math.cos(a*3),.88+1.035*s*Math.cos(a),1.28*s*Math.sin(a)])
  }
  curve(chest,stripe,.097,points)
 }
 combine(chest)
 oval(root,fur,-1.41,.79,.54,.99,.83,1.05)
 for(const x of [-1.71,-1.32])oval(root,stripe,x,1.52,.63,.105,.09,.37).rotation.x=.25
 oval(root,cream,.54,.52,.86,1.18,.53,.68)
 const paw=group(root)
 paw.name='Reaching paw'
 const arm=oval(root,paint(cream),1.28,.39,1.17,.48,.30,.37)
 for(const x of [.4,1.35]){
  const parent=x===.4?root:paw
  oval(parent,cream,x,.32,1.28,.46,.29,.48)
  for(const dx of [-.13,.13])curve(parent,'#d6aa86',.018,[[x+dx,.33,1.74],[x+dx,.44,1.69],[x+dx,.5,1.61]])
 }
 combine(paw)
 const head=group(root,.96,1.14,.43)
 head.rotation.order='YXZ'
 head.rotation.set(-.49,-.22,-.12)
 oval(head,fur,0,0,0,1.18,1,1)
 const ears=[]
 const lids=group(head),eyes=group(head)
 eyes.name='Open eyes'
 for(const side of [-1,1]){
  const ear=group(head,side*.71,.57,-.18)
  ear.rotation.z=-side*.32
  ears.push(ear)
  const triangle=new T.Shape()
  triangle.moveTo(-.48,0)
  triangle.quadraticCurveTo(-.26,.61,-.07,.89)
  triangle.quadraticCurveTo(.02,1,.12,.85)
  triangle.lineTo(.48,0);triangle.closePath()
  const outer=new T.ExtrudeGeometry(triangle,{depth:.17,bevelSize:.075,bevelThickness:.09,bevelSegments:3})
  add(ear,outer,fur,0,0,-.1)
  const inner=add(ear,new T.ShapeGeometry(triangle),'#ef9782',0,.09,.17)
  inner.scale.set(.72,.76,1)
  combine(ear)
  // Curved closed eyes, cheek patches and fine whiskers.
  curve(lids,ink,.039,[[side*.22,.04,.981],[side*.38,-.054,.947],[side*.56,-.047,.884],[side*.71,.045,.799]])
  oval(eyes,ink,side*.46,.015,.927,.143,.185,.089).rotation.y=side*.38
  oval(eyes,'#fff8e7',side*.46-.035,.075,1.007,.041,.042,.032)
  oval(head,cream,side*.208,-.29,.89,.349,.262,.166)
  oval(head,'#f5a283',side*.71,-.218,.763,.153,.076,.04).rotation.y=side*.65
  for(let j=0;j<3;j++)curve(head,'#ffe7c7',.012,[[side*.47,-.28-j*.07,.97],[side*.89,-.26-j*.12,.92],[side*1.43,-.17-j*.21,.83]])
  curve(head,ink,.019,[[0,-.26,1.051],[side*.09,-.34,1.062],[side*.19,-.327,1.064]])
  for(let j=0;j<2;j++){
   const y=.16-j*.21
   curve(head,stripe,.053,[[side*1.12,y+.03,.26],[side*1.03,y,.463],[side*.93,y-.03,.56]])
  }
 }
 for(const x of [-.32,0,.32]){
  const points=[]
  for(let j=0;j<11;j++){
   const a=.38+(x?.15:0)+j*.116
   points.push([x*(1.12-.22*Math.sin(a)),.955*Math.sin(a),.955*Math.cos(a)])
  }
  curve(head,stripe,.077,points)
 }
 oval(head,'#9b5150',0,-.197,1.057,.119,.086,.062)
 combine(lids);combine(eyes);combine(head)
 // A curved tail wraps forward around the paws, with a free moving tip.
 curve(root,fur,.303,[[-1.88,.64,-.25],[-2.25,.48,.47],[-2.02,.38,1.22],[-1.35,.345,1.73],[-.68,.35,1.92]])
 const tip=group(root,-.68,.35,1.92)
 curve(tip,fur,.30,[[0,0,0],[.49,0,.065],[1,.005,.056],[1.5,.065,-.015]])
 oval(tip,fur,0,0,0,.30,.30,.30)
 for(const x of [.3,.81,1.28])oval(tip,stripe,x,.019,.046,.176,.318,.32)
 oval(tip,cream,1.65,.09,-.05,.414,.3,.31)
 combine(tip);combine(root)
 return (t,nuzzle,awake,reach,blink,gaze=0,yaw=0,pitch=0)=>{
  eyes.visible=awake>.24&&blink<.92
  eyes.scale.y=Math.max(.04,awake*(1-blink))
  lids.visible=!eyes.visible
  paw.position.set(1.13*reach,.26*Math.sin(Math.PI*reach)+.09*reach,.25*reach)
  arm.scale.x=.48+.56*reach
  arm.position.set(1.28+.49*reach,.39+paw.position.y*.55,1.17+.14*reach)

  head.rotation.x=T.MathUtils.lerp(-.49+.39*awake,pitch,gaze)
  head.rotation.y=T.MathUtils.lerp(-.22+.96*awake+.11*reach,yaw,gaze)
  const breath=Math.sin(t*1.86+.22*Math.sin(t*.69))
  chest.scale.y=1+.043*breath
  chest.scale.z=1+.018*breath
  head.position.y=1.14+.55*awake+.022*breath+.19*nuzzle
  head.rotation.z=-.12+.11*awake+.013*breath+.18*nuzzle
  for(const [i,e] of ears.entries()){
   const u=(t+i*4.1)%(i?12.8:9.6)
   e.rotation.z=(i?-1:1)*(.32-.12*awake+.13*nuzzle+.23*Math.sin(u*20)*Math.exp(-5*u))
  }
  tip.rotation.y=-.045+.17*awake*Math.sin(t*2.7)+.22*nuzzle+.14*Math.sin(t*1.9)*Math.pow(.5+.5*Math.cos(.78*t),3)
  tip.rotation.z=.025+.07*Math.pow(.5+.5*Math.sin(t*1.54),5)
 }
}
function coffee(root){
 shadow(root,4.8,4.5)
 const ceramic=new T.MeshStandardMaterial({color:'#ffebc8',roughness:.26,side:T.DoubleSide})
 const latte=new T.MeshStandardMaterial({color:'#77391f',roughness:.25})
 function lathe(points,mat){
  return add(root,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),56),mat,0,0,0)
 }
 lathe([[0,.04],[1.33,.04],[1.61,.15],[1.65,.22],[1.58,.26],[1.13,.18],[0,.16]],ceramic)
 lathe([[0,.16],[.65,.16],[.86,.25],[1.02,.57],[1.12,1.56],[1.11,1.61],[1.06,1.645],[1.01,1.59],[.96,1.23],[0,.32]],ceramic)
 curve(root,ceramic,.145,[[1,1.31,0],[1.52,1.34,0],[1.71,1.04,0],[1.59,.66,0],[.96,.52,0]])
 add(root,new T.CircleGeometry(1.016,56),latte,0,1.495,0).rotation.x=-Math.PI/2
 for(const [radius,y,c] of [[.945,1.5,'#cc844b'],[1.56,.242,'#cc9455'],[1.111,1.51,'#bc7e47']]){
  add(root,new T.TorusGeometry(radius,.025,6,56),c,0,y,0).rotation.x=Math.PI/2
 }
 const heart=new T.Shape()
 heart.moveTo(0,-.52)
 heart.bezierCurveTo(-1,.22,-.33,.67,0,.27)
 heart.bezierCurveTo(.38,.67,.96,.22,0,-.52)
 add(root,new T.ShapeGeometry(heart),'#ffdfa8',0,1.505,0).rotation.x=-Math.PI/2
 combine(root)
 // Transparent ribbons follow rising air, with a feathered edge and fading ends.
 const ribbons=[]
 for(let i=0;i<3;i++){
  const geo=new T.PlaneGeometry(1,1,1,26)
  const mat=new T.ShaderMaterial({
   uniforms:{phase:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:`uniform float phase;varying vec2 v;
   void main(){
    v=uv;float h=uv.y;
    vec3 p=position;
    p.y=h*2.9;
    p.x*=.21+.47*h;
    p.x+=h*(.28*sin(h*7.-phase)+.14*sin(5.*h-.56*phase)+.23);
    p.z+=h*.25*cos(6.*h-phase);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec2 v;uniform float phase;
   void main(){
    float opacity=pow(max(0.,sin(v.x*3.14159)),1.8)*smoothstep(0.,.15,v.y)*(1.-smoothstep(.24,1.,v.y));
    gl_FragColor=vec4(1.,.966,.89,opacity*(.32+.14*sin(v.y*6.-phase)));
   }`
  })
  const m=add(root,geo,mat,(i-1)*.38,1.52,-.34+i*.21)
  m.frustumCulled=false
  m.scale.y=[.83,1,.74][i]
  ribbons.push(m)
 }
 return t=>ribbons.forEach((r,i)=>{r.material.uniforms.phase.value=t*1.62+i*1.8})
}
export function companions(scene,camera){
 const cat=group(scene),cup=group(scene)
 cat.name='Sleeping cat';cup.name='Coffee'
 const breathe=kitten(cat),steam=coffee(cup)
 const angle=Math.atan2(15,27)
 function place(radius,portrait){
  const scale=radius/10
  function set(g,x,z,s){
   g.rotation.y=angle
   g.scale.setScalar(scale*s)
   g.position.set(x*scale,0,z*scale).applyAxisAngle(new T.Vector3(0,1,0),angle)
   g.position.y=-.544
  }
  if(portrait&&innerWidth/innerHeight>.78){
   set(cat,-7.7,10.55,1.02)
   set(cup,7.65,10.5,1.04)
  }else if(portrait){
   set(cat,-5.6,12.55,1.14)
   set(cup,6.6,11.95,1.16)
  }else{
   set(cat,-11.9,6.65,1.13)
   set(cup,10.6,6.47,1.08)
  }
 }
 const point=new T.Vector3()
 function inView(g){
  point.copy(g.position).project(camera)
  const margin=9*g.scale.x*camera.zoom
  return Math.abs(point.x)<1+margin/(camera.right-camera.left)&&Math.abs(point.y)<1+margin/(camera.top-camera.bottom)
 }
 let last=-Infinity,petTime=-Infinity
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 const blinks=[2,6.7,10.3,14],taps=[3.4,9.2]
 const nap=()=>90+Math.random()*120
 let time=-nap(),settling=false,weight=1,play=null,held=null
 const pawPoint=new T.Vector3()
 function pose(push){
  if(!held)return
  const {mesh,w,d}=held
  // Align the short edge to the paw without scaling the actual piece.
  const s=cat.scale.x
  mesh.position.set(2.54+.29*push+d/(2*s),0,1.37+(w-1)/(2*s))
  cat.localToWorld(mesh.position)
  mesh.rotation.y=angle+Math.PI/2-.08*push
  mesh.updateMatrixWorld()
 }
 function borrow(mesh,w,d){
  if(held){
   held.mesh.position.copy(held.home)
   held.mesh.rotation.y=held.angle
   held.mesh.updateMatrixWorld()
  }
  held=mesh?{mesh,w,d,home:mesh.position.clone(),angle:mesh.rotation.y}:null
  if(held){
   time=0
   settling=false
   weight=1
   pose(0)
  }else if(time>=0)settling=true
 }
 function connect(handler){
  borrow(null)
  play=handler
  settling=false;weight=1;time=-nap()
 }
 let plane=null,watching=false,gaze=0,yaw=0,pitch=0
 const aim=new T.Vector3()
 function watchPlane(target){
  if(target===plane)return
  plane=target
  watching=!!target
  if(!target)time=-nap()
 }
 function pet(ray){
  if(!ray.intersectObject(cat,true).some(hit=>hit.object.material===matte))return false
  const now=performance.now()
  watching=false
  if(held)play.pet()
  else if(time>=0)settling=true
  else if(time>-5)time=-nap()
  if(now-petTime>=1950){
   petTime=now
   purr()
  }
  return true
 }
 function animate(now,force=false){
  const off=prefs.reduced||document.hidden
  if(!force&&(off||now-last<1000/(prefs.quality==='low'?12:22)))return false
  if(!force&&(document.querySelector("dialog[open]")||(!inView(cat)&&!inView(cup))))return false
  const dt=Math.min(.15,Math.max(0,(now-last)/1000))
  last=now
  const t=off?2:now/1000
  const u=(now-petTime)/1550
  const nuzzle=!off&&u>0&&u<1?Math.sin(Math.PI*u)**2*(.85+.15*Math.sin(13*u)):0
  // Only count visible play time toward the next visit.
  const before=time
  if(settling||(!off&&play&&inView(cat)&&!document.querySelector('dialog[open]'))){
   if(settling){
    weight=Math.max(0,weight-dt*1.2)
   }else if(held){
    time+=dt
    if(time>=15)time=2
   }else if((time+=dt)>=0){
    time=-nap()
    play.wake(cat.localToWorld(pawPoint.set(2.54,0,1.37)),cat.scale.x)
   }
  }
  if((off&&!held)||weight===0){
   if(time>=0||settling)time=-nap()
   settling=false
   weight=1
  }
  const fade=smooth(weight,0,1)
  const awake=smooth(time,0,1.6)*fade
  const blink=awake?Math.max(...blinks.map(at=>1-smooth(Math.abs(time-at),0,.19))):0
  let reach=0,push=0
  for(const at of taps){
   const age=time-at
   reach+=smooth(age,-.89,.25)*(1-smooth(age,.36,1.25))
   push+=smooth(age,0,.36)*(1-smooth(age,.56,1.32))
   if(!off&&held&&before<at&&time>=at)sound('touch',{type:1})
  }
  pose(off?0:push*fade)
  const look=plane&&watching&&!held&&!off
  gaze=off?0:T.MathUtils.damp(gaze,look?1:0,4,dt)
  if(look){
   cat.worldToLocal(aim.copy(plane.position))
   aim.x-=.96;aim.y-=1.69;aim.z-=.43
   const a=Math.atan2(aim.x,aim.z)
   yaw=T.MathUtils.damp(yaw,T.MathUtils.clamp(a<-.8?a+2*Math.PI:a,-.8,2.33),5,dt)
   pitch=T.MathUtils.damp(pitch,-Math.atan2(aim.y,Math.hypot(aim.x,aim.z)),5,dt)
  }
  breathe(t,nuzzle,Math.max(gaze,off&&held?1:awake),off?0:reach*fade,off?0:blink,gaze,yaw,pitch)
  steam(t)
  return true
 }
 animate(0,true)
 return {place,animate,pet,connect,borrow,watchPlane}
}
