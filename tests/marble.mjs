import {route,times,keys} from '../js/marble-route.js'
import {bounds} from '../js/rules.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const parts=JSON.parse(readFileSync(new URL('../models/bilye.json',import.meta.url))).pieces.map(bounds)
assert.equal(times.length,8)
assert.equal(keys.length,7)
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
for(let n=1;n<=8;n++)for(const b of n===3?[0,1]:[0]){
 let last=route(n,0,b)
 for(let i=0;i<=800;i++){
  const point=route(n,i/800,b)
  assert(distance(point,last)<.4,'Discontinuous track in section '+n)
  last=point
  const [x,y,z]=point
  for(const p of parts){
   if(x+1.19<p.x||x-1.19>p.X||z+1.19<p.z||z-1.19>p.Z)continue
   const gap=Math.hypot(Math.max(0,p.x-x,x-p.X),Math.max(0,p.z-z,z-p.Z),Math.max(0,p.y*.32-y,y-p.Y*.32))
   assert(gap>=1.19,'Blocked track in section '+n)
  }
 }
 assert(distance(last,route(n%8+1,0))<1e-6,'Open joint after section '+n)
}
console.log('Both branches, brick clearance and continuous return OK')
