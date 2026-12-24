import assert from 'node:assert/strict'
import {bounds,snap,parts,valid,removable} from '../js/rules.js'
const a={type:0,x:0,y:0,z:0,r:0}, b={...a,type:1,y:3}, c={...a,x:1}
for(const [type] of parts.entries())for(let r=0;r<4;r++) assert(valid({...a,type,r},[]))
assert(!valid(a,[a]))
assert(!valid(b,[]))
assert(valid(b,[a]))
assert(valid(c,[a,b]))
assert(!removable(a,[a,b]))
assert(removable(a,[a,b,c]))
assert(!valid({...b,x:13},[a]))
assert(!valid({...a,y:1},[{...a,type:18}]))
assert(valid({...a,y:1},[{...a,type:9}]))
assert(!valid({...c,y:3},[{...a,type:27}]))
assert(valid({...a,y:3},[{...a,type:27}]))
console.log(parts.length,'parça • kontroller geçti')
const support={...a,x:6,z:6}
for(const r of [0,1,2,3]){
 for(const offset of [-2,-1,0,1,2]){
  const x=-.5+(r%2?0:offset),z=-.5+(r%2?offset:0)
  const p=snap({type:3,r},[support],0,()=>({x:x-.1,z:z-.1}))
  assert.equal(p.y,offset===-2?0:3)
  const box=bounds(p)
  assert(Math.abs((box.x+box.X)/2-7-x)<=.5)
  assert(Math.abs((box.z+box.Z)/2-7-z)<=.5)
 }
}
console.log('Merkezleme ve iki yönlü taşma kontrolleri geçti')
