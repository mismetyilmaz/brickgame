import {bounds} from './rules.js'

// Completed modules move from the front of the board onto the tree.
// Vertical offsets are brick courses, horizontal offsets are studs.
export const mounts=[[0,0],[0,0],[22,-28],[22,-28],[21,-16],[44,-26],[57,-26],[0,0]]
export function treeClearance(pieces){
 const layers=[]
 function visit(p,dy,dz,test){
  const b=bounds(p)
  for(let y=b.y+dy*3;y<b.Y+dy*3;y++){
   const layer=layers[y]??=new Uint8Array(4096)
   for(let x=b.x;x<b.X;x++)for(let z=b.z;z<b.Z;z++){
    if(!test(layer,64*x+z+dz))return false
   }
  }
  return true
 }
 for(const p of pieces){
  const [dy,dz]=mounts[p.phase-1]
  visit(p,dy,dz,(layer,i)=>{
   if(layer[i])throw Error('Çakışan ağaç parçaları')
   layer[i]=p.phase
   return true
  })
 }
 return (p,phase)=>visit(p,0,0,(layer,i)=>!layer[i]||layer[i]>=phase)
}
