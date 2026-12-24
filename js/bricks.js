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
export function cylinder(radius,height){
 const points=[[0,0],[radius,0],[radius,height-.025],[radius-.008,height-.008],[radius-.025,height],[0,height]]
 return new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),32).toNonIndexed()
}
export function geometry(type){
 if(cache.has(type))return cache.get(type)
 const {kind,w,d,h}=parts[type],height=h*unit-.023
 let body=new RoundedBoxGeometry(w-.04,height,d-.04,2,.065).translate(0,height/2,0)
 if(kind==='Yuvarlak')body=cylinder(w/2-.02,height)
 if(kind==='Eğim'){
  const pos=body.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*(1-.76*Math.max(0,pos.getX(i)+w/2-1)/(w-1)))
  body.computeVertexNormals()
 }
 const shapes=[body]
 if(kind!=='Karo')for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  if(kind==='Eğim'&&x)continue
  shapes.push(cylinder(.29,.175).translate(x-(w-1)/2,height,z-(d-1)/2))
 }
 const g=mergeGeometries(shapes)
 cache.set(type,g)
 return g
}
export function position(mesh,p){
 const {w,d}=parts[p.type]
 mesh.position.set(p.x+((p.r%2?d:w)-size)/2,p.y*unit,p.z+((p.r%2?w:d)-size)/2)
 mesh.rotation.y=p.r*Math.PI/2
}
