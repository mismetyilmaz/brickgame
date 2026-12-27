import {companions} from './companions.js'
import {prefs} from './preferences.js'
import {room} from './room.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {size} from './rules.js'
import {paint,cylinder,stud} from './bricks.js'
export const renderer=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas')})
const mobile=matchMedia('(pointer:coarse)').matches
// Budget the full frame separately from shadow quality on high-density phones.
function resolution(w,h){
 if(prefs.quality==='low')return Math.min(devicePixelRatio,1.1)
 if(!mobile)return Math.min(devicePixelRatio,prefs.quality==='high'?1.8:1.5)
 const high=prefs.quality==='high'
 const budget=high?4200000:2100000
 return Math.min(devicePixelRatio,high?3:2.5,Math.max(1,Math.sqrt(budget/(w*h))))
}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
export const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
export const controls=new OrbitControls(camera,renderer.domElement)
controls.mouseButtons={LEFT:null,RIGHT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.PAN}
controls.touches={ONE:null,TWO:T.TOUCH.DOLLY_PAN}
controls.maxPolarAngle=1.36
controls.minZoom=.55
controls.maxZoom=4
controls.zoomSpeed=.75
let radius=0,style=0
export function home(){
 controls.target.set(0,0,0)
 camera.position.set(15,32,27)
 camera.zoom=1
 camera.updateProjectionMatrix()
 controls.update()
}
home()
function resize(){
 const w=innerWidth,h=innerHeight
 const span=size/14*Math.max(23*h/w,18*h/Math.max(h-190,h*.5))
 renderer.setDrawingBufferSize(w,h,resolution(w,h))
 renderer.domElement.style.width=w+'px'
 renderer.domElement.style.height=h+'px'
 Object.assign(camera,{left:-span*w/h/2,right:span*w/h/2,top:span*.51,bottom:-span*.49})
 camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',()=>{resize();layout();backdrop.draw(style)})
scene.add(new T.HemisphereLight(0xfff6e9,0xffdccb,1.65))
const sun=new T.DirectionalLight(0xffefd5,2.08)
sun.position.set(-10,19,6)
sun.castShadow=true
sun.shadow.mapSize.setScalar(mobile?1024:2048)
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:65})
sun.shadow.normalBias=.019
sun.shadow.bias=-.0002
scene.add(sun)
function put(g,m,x,y,z){
 const mesh=new T.Mesh(g,m)
 mesh.position.set(x,y,z)
 mesh.receiveShadow=mesh.castShadow=true
 scene.add(mesh)
 return mesh
}
function wood(){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const ctx=c.getContext('2d')
 for(let i=0;i<6;i++){
  ctx.fillStyle=['#daa67e','#ddaa81','#dca87f'][i%3]
  ctx.fillRect(0,i*171,1024,171)
 }
 for(let i=0;i<4500;i++){
  const y=Math.random()*1024,x=Math.random()*1200-300
  ctx.strokeStyle=Math.random()<.5?'#fff3d514':'#7138190e'
  ctx.lineWidth=Math.random()*2
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.bezierCurveTo(x+100,y+3,x+150,y-6,x+Math.random()*530,y)
  ctx.stroke()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(14*tableScale,14*tableScale)
 map.anisotropy=4
 return new T.MeshStandardMaterial({map})
}
const tableScale=32
const table=put(new T.PlaneGeometry(400*tableScale,400*tableScale),wood(),0,-.55,0)
table.rotation.x=-Math.PI/2

renderer.shadowMap.autoUpdate=false
const backdrop=room(table)
export const friends=companions(scene,camera)
export const petCat=friends.pet
export const animateTable=friends.animate
function layout(){
 friends.place(radius||size*.71,innerWidth/innerHeight<1.14)
}
const sage=paint('#a0c8ad')
export const base=put(new RoundedBoxGeometry(size+.28,.54,size+.28,3,.21),sage,0,-.27,0)
const smallStud=stud(.285,.15),wideStud=new T.CylinderGeometry(.275,.285,.15,12).translate(0,.075,0)
const studs=new T.InstancedMesh(smallStud,sage,64*64)
studs.castShadow=studs.receiveShadow=true
scene.add(studs)
function shade(x,z,w,d){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d')
 ctx.filter='blur(7px)'
 ctx.fillStyle='#4a241c'
 ctx.fillRect(14,14,100,100)
 const mat=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(c),opacity:.46,depthWrite:false})
 const s=put(new T.PlaneGeometry(w*1.25,d*1.25),mat,x,-.544,z)
 s.rotation.x=-Math.PI/2
 s.castShadow=false
 return s
}
const baseShadow=shade(0,0,14,14)
const firstDecor=scene.children.length

function pot(x,z,r,h,m){
 shade(x,z,2*r,2*r)
 put(new T.CylinderGeometry(r,r*.8,h,64),m,x,h/2-.54,z)
 put(new T.TorusGeometry(r-.04,.09,12,64),m,x,h-.54,z).rotation.x=Math.PI/2
 put(cylinder(r-.12,.06),paint('#593626'),x,h-.59,z)
}
pot(-10,-3,1.38,2.2,paint('#ce795a'))
for(let i=0;i<22;i++){
 const a=i*2.4, radius=1.28-i*.045
 const leaf=put(new T.SphereGeometry(1,20,12),paint(['#508669','#7aaa68','#96ba73'][i%3]),-10+Math.sin(a)*radius,2+i*.055,-3+Math.cos(a)*radius)
 leaf.scale.set(.48,.29,radius+.58)
 leaf.rotation.order='YXZ'
 leaf.rotation.set(-.25-i*.042,a,0)
}
export function draw(){
 if(scene.userData.dive)return scene.userData.dive()
 // Orthographic framing depends on zoom, not orbit distance. Keep both ends
 // of the visible tabletop inside the depth range even at the lowest tilt.
 const tilt=controls.maxPolarAngle
 const depth=camera.top/camera.zoom*Math.tan(tilt)+Math.abs(controls.target.y+.55)/Math.cos(tilt)
 const distance=64*Math.ceil(Math.max(128,depth+32)/64)
 if(controls.minDistance!==distance){
  controls.minDistance=controls.maxDistance=distance
  camera.far=distance*2
  camera.updateProjectionMatrix()
 }
 controls.update()
 backdrop.align(renderer)
 renderer.render(scene,camera)
}
const decor=scene.children.slice(firstDecor).map(mesh=>({mesh,x:mesh.position.x}))
export function fitBoard(){
 base.geometry.dispose()
 base.geometry=new RoundedBoxGeometry(size+.28,.54,size+.28,3,.21)
 baseShadow.scale.setScalar(size/14)
 studs.geometry=size===64?wideStud:smallStud
 renderer.shadowMap.needsUpdate=true
 studs.count=size*size
 const mid=(size-1)/2
 for(let i=0;i<studs.count;i++){
  studs.setMatrixAt(i,new T.Matrix4().makeTranslation(i%size-mid,0,Math.floor(i/size)-mid))
 }
 studs.instanceMatrix.needsUpdate=true
 studs.computeBoundingSphere()
 for(const {mesh,x} of decor)mesh.position.x=x+Math.sign(x)*(size-14)/2
 layout()
 resize()
 home()
}
fitBoard()
export function modelTable(on,slots=[]){
 radius=on?Math.max(...slots.map(s=>Math.hypot(s.x,s.z)))+2:0
 layout()
 for(const {mesh} of decor)mesh.visible=!on
 controls.maxZoom=on&&size===64?12:4
 controls.minZoom=on?.12:.55
}
const warmth=new T.PointLight(0xffc47a,0,32)
warmth.position.set(-7,8,0)
scene.add(warmth)
export function atmosphere(index){
 style=index;scene.userData.environment=index
 backdrop.draw(index)
 warmth.intensity=[4,36,95][index]
 const ambient=scene.children.find(x=>x.isHemisphereLight)
 const [sky,key,power]=[[0xfff6e9,0xffefd5,2.08],[0xffd7ae,0xff9756,1.7],[0x9cb6ff,0xffcf99,.91]][index]
 ambient.color.setHex(sky)
 ambient.intensity=[1.65,1.3,.82][index]
 sun.color.setHex(key)
 sun.intensity=power
}

let lastQuality
export function graphics(){
 const low=prefs.quality==='low'||prefs.quality==='auto'&&mobile
 controls.rotateSpeed=prefs.speed
 controls.zoomSpeed=.75*prefs.speed
 controls.panSpeed=prefs.speed
 if(lastQuality===prefs.quality)return
 lastQuality=prefs.quality
 if(renderer.getPixelRatio()!==resolution(innerWidth,innerHeight))resize()
 const pixels=low?768:prefs.quality==='high'?2048:1536
 if(sun.shadow.mapSize.x!==pixels){
  sun.shadow.map?.dispose()
  sun.shadow.map=null
  sun.shadow.mapSize.setScalar(pixels)
 }
 renderer.shadowMap.type=low?T.PCFShadowMap:T.PCFSoftShadowMap
 renderer.shadowMap.needsUpdate=true
}
graphics()
atmosphere(prefs.env)
