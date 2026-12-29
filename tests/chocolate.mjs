import assert from 'node:assert/strict'
import {animateCandy} from '../js/chocolate.js'
import {readFileSync} from 'node:fs'
const {pieces}=JSON.parse(readFileSync(new URL('../models/kakao.json',import.meta.url)))
const pivot={userData:{home:{x:0,y:8*.32,z:0}},position:{},rotation:{},scale:{}}
const trays=pieces.filter(p=>p.motion?.startsWith('bonbon')&&p.type===14)
assert.equal(trays.length,30)
for(let sections=1;sections<=3;sections++){
 for(let tick=0;tick<1000;tick++){
  const points=[]
  for(const p of trays.slice(0,sections*10)){
   animateCandy(p.motion,pivot,tick/20,sections)
   const x=pivot.position.x+p.x-22+30,z=pivot.position.z+p.z-40
   assert(x>=1-1e-6&&x<=20*sections-3+1e-6&&z>=1-1e-6&&z<=9+1e-6)
   for(const [a,b] of points)assert(Math.max(Math.abs(x-a),Math.abs(z-b))>=1.99999)
   if(z>2&&z<8)assert(x+2<=4||x>=20*sections-4)
   points.push([x,z])
  }
  for(const key of ['piston0_12','piston2_16']){
   animateCandy(key,pivot,tick/20,sections)
   assert(pivot.position.y>10*.32)
   assert(Math.abs(pivot.position.y+24*.32*pivot.scale.y-36*.32)<1e-6)
  }
 }
}
console.log('Conveyor and press clearance OK')
