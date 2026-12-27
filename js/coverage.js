import {bounds} from './rules.js'

// Only rectangular bricks and plates can completely cover a stud.
export function coveredTops(pieces){
 const bottoms=new Map()
 for(const p of pieces){
  if(p.type>=18||p.type===1||!p.y)continue
  if(!bottoms.has(p.y))bottoms.set(p.y,new Set())
  const cells=bottoms.get(p.y),b=bounds(p)
  for(let x=p.x;x<b.X;x++)for(let z=p.z;z<b.Z;z++)cells.add(x*64+z)
 }
 return p=>{
  if(p.type>=18)return false
  const b=bounds(p),cells=bottoms.get(b.Y)
  if(!cells)return false
  for(let x=p.x;x<b.X;x++)for(let z=p.z;z<b.Z;z++)if(!cells.has(x*64+z))return false
  return true
 }
}
