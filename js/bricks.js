import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {parts,size} from './rules.js'
export const unit=.32
const cache=new Map(), paints=new Map()
export function paint(color){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.34}))
 return paints.get(color)
}
// Stud bases sit inside the supporting plastic. Only the wall, bevel and cap show.
export function stud(radius,height){
 return new T.LatheGeometry([[radius,0],[radius,height-.02],[radius-.012,height],[0,height]].map(p=>new T.Vector2(...p)),16).toNonIndexed()
}
export function cylinder(radius,height){
 const points=[[0,0],[radius,0],[radius,height-.025],[radius-.008,height-.008],[radius-.025,height],[0,height]]
 return new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),20).toNonIndexed()
}
const profiles={1:['wheels','Tekerlek çifti'],18:['flower','Çiçek'],19:['grille','Izgara'],35:['column','Sütun'],36:['drum','Kazan']}
let styles={}
export function modelParts(map={}){
 styles=map
}
function profile(type){
 const entry=profiles[type]
 return entry&&styles[type]===entry[0]?entry:null
}
export const partName=type=>profile(type)?.[1]||parts[type].kind
export function geometry(type,covered=false){
 const variant=profile(type)?.[0],key=(size===64?'rail-':'')+(variant||type)+(covered?"-covered":"")
 if(cache.has(key))return cache.get(key)
 const {kind,w,d,h}=parts[type],height=h*unit-.023
 let body=new RoundedBoxGeometry(w-.04,height,d-.04,size===64?1:2,.065).translate(0,height/2,0)
 if(kind==='Yuvarlak')body=cylinder(w/2-.02,height)
 if(kind==='Eğim'){
  const pos=body.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*(1-.76*Math.max(0,pos.getX(i)+w/2-1)/(w-1)))
  body.computeVertexNormals()
 }
 const shapes=[body]
 if(variant==='column'||variant==='drum'){
  const radius=w/2-.025
  shapes[0]=cylinder(radius-.075,height)
  for(const y of [0,height-.14])shapes.push(cylinder(radius,.14).translate(0,y,0))
  if(variant==='column')for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   shapes.push(cylinder(.063,height-.24).translate(.41*Math.cos(a),.12,.41*Math.sin(a)))
  }
 }
 if(variant==='wheels'){
  shapes[0]=new RoundedBoxGeometry(1.96,height,.61,2,.05).translate(0,height/2,0)
  for(const x of [-.5,.5]){
   shapes.push(cylinder(.46,.82).rotateX(Math.PI/2).translate(x,height/2,-.41))
   shapes.push(cylinder(.20,.96).rotateX(Math.PI/2).translate(x,height/2,-.48))
   for(const z of [-.408,.408])shapes.push(new T.TorusGeometry(.368,.034,6,24).toNonIndexed().translate(x,height/2,z))
  }
 }
 if(variant==='flower'){
  shapes[0]=cylinder(.17,height)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   shapes.push(cylinder(.146,height-.06).translate(.314*Math.cos(a),0,.314*Math.sin(a)))
  }
 }
 if(variant==='grille'){
  shapes[0]=new RoundedBoxGeometry(1.96,.16,.96,1,.045).translate(0,.08,0)
  for(let i=-3;i<=3;i++)shapes.push(new RoundedBoxGeometry(.16,.15,.88,1,.04).translate(i*.28,.22,0))
 }
 if(!covered&&kind!=='Karo')for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  if(kind==='Eğim'&&x)continue
  shapes.push((size===64?new T.CylinderGeometry(.276,.29,.175,12,1,false).toNonIndexed().translate(0,.0875,0):stud(.29,.175)).translate(x-(w-1)/2,height,z-(d-1)/2))
 }
 const g=mergeGeometries(shapes)
 cache.set(key,g)
 return g
}
export function position(mesh,p){
 const {w,d}=parts[p.type]
 mesh.position.set(p.x+((p.r%2?d:w)-size)/2,p.y*unit,p.z+((p.r%2?w:d)-size)/2)
 mesh.rotation.y=p.r*Math.PI/2
}
