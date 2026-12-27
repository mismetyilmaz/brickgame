import * as T from 'three'
import {scene,renderer} from './scene.js'
import {prefs} from './preferences.js'
import {parts} from './rules.js'
import {coveredTops} from './coverage.js'
import {geometry,unit} from './bricks.js'
import {mark} from './colors.js'
export {mark}
const textures=new Map()
function material(symbol){
 if(!textures.has(symbol)){
  const c=document.createElement('canvas')
  c.width=c.height=96
  const ctx=c.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 66px sans-serif'
  ctx.strokeStyle='#fff8ee';ctx.lineWidth=9
  ctx.strokeText(symbol,48,50)
  ctx.fillStyle='#32231f';ctx.fillText(symbol,48,50)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  textures.set(symbol,new T.SpriteMaterial({map,depthWrite:false}))
 }
 return textures.get(symbol)
}
export function label(m,p){
 let s=m.userData.mark
 if(!prefs.symbols){if(s)s.visible=false;return}
 if(!s){
  s=new T.Sprite(material(mark(p.color)))
  s.scale.setScalar(.72)
  s.position.set(0,parts[p.type].h*unit+.34,0)
  m.userData.mark=s
  m.add(s)
 }
 s.material=material(mark(p.color))
 s.position.y=parts[p.type].h*unit+.34
 s.visible=true
}
const flashes=[]
export function sparkle(p,m){
 if(prefs.reduced)return
 while(flashes.length<3){
  const s=new T.Sprite(material('✦'))
  s.material=s.material.clone()
  s.material.blending=T.AdditiveBlending
  scene.add(s)
  flashes.push(s)
 }
 for(const [i,s] of flashes.entries()){
  s.position.copy(m.position)
  s.position.x+=i-1
  s.position.z+=i===1?.62:-.4
  s.userData.height=m.position.y+parts[p.type].h*unit+.2
  s.userData.start=performance.now()+60+i*28
 }
}
export function twinkle(){
 let active=false
 for(const s of flashes){
  const t=(performance.now()-s.userData.start)/330
  s.visible=t>=0&&t<1&&!prefs.reduced
  if(t<1)active=true
  if(!s.visible)continue
  s.position.y=s.userData.height+t*.65
  s.scale.setScalar(Math.sin(Math.PI*t)*.52)
  s.material.opacity=1-t*t
 }
 return active
}

// Keep separate hit targets but batch settled bricks by shared geometry.
const pools=new Map(),plastic=new T.MeshStandardMaterial({roughness:.34})
const stateOf=m=>(m.visible?1:0)+(m.userData.start===undefined?0:2)
let lastSymbols
const lastBatch=new Map()
export function batch(meshes){
 // Selecting a tool or changing a hint doesn't change the placed geometry.
 let changed=lastSymbols!==prefs.symbols||meshes.size!==lastBatch.size
 if(!changed)for(const m of meshes.values()){
  if(lastBatch.get(m)!==stateOf(m)){
   changed=true
   break
  }
 }
 if(!changed)return
 lastSymbols=prefs.symbols
 lastBatch.clear()
 for(const m of meshes.values())lastBatch.set(m,stateOf(m))
 for(const pool of pools.values()){pool.count=0;pool.visible=false}
 const groups=new Map()
 const covered=meshes.size>=32&&!prefs.symbols
  ?coveredTops(Array.from(meshes).filter(([,m])=>m.visible&&m.userData.start===undefined).map(([p])=>p))
  :null
 for(const [p,m] of meshes){
  label(m,p)
  if(meshes.size<32||prefs.symbols||m.userData.start!==undefined){
   if(!m.parent)scene.add(m)
   continue
  }
  m.removeFromParent()
  m.updateMatrixWorld()
  if(!m.visible)continue
  const key=p.type+(covered(p)?64:0)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(m)
 }
 for(const [type,list] of groups){
  const shape=type>=64?geometry(type-64,true):list[0].geometry
  let pool=pools.get(type)
  if(!pool||pool.geometry!==shape||pool.instanceMatrix.count<list.length){
   if(pool){pool.removeFromParent();pool.dispose()}
   pool=new T.InstancedMesh(shape,plastic,2**Math.ceil(Math.log2(list.length)))
   pool.castShadow=pool.receiveShadow=true
   pools.set(type,pool)
   scene.add(pool)
  }
  list.forEach((m,i)=>{pool.setMatrixAt(i,m.matrix);pool.setColorAt(i,m.material.color)})
  pool.count=list.length
  pool.visible=true
  pool.instanceMatrix.needsUpdate=pool.instanceColor.needsUpdate=true
  pool.computeBoundingSphere()
 }
 renderer.shadowMap.needsUpdate=true
}
