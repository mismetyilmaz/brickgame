import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {check,scatter,matches,roomLayout} from '../js/models.js'
import {Build} from '../js/tools.js'
import {size} from '../js/rules.js'
const dir=new URL('../models/',import.meta.url)
for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const model=JSON.parse(readFileSync(new URL(file,dir)))
 const pieces=check(model),slots=scatter(pieces),build=new Build()
 const layout=roomLayout(slots)
 assert(layout.length<=32000)
 assert.deepEqual(JSON.parse(layout),slots.map(({x,z,r})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,r})))
 const [min,max]=({Kolay:[20,40],Orta:[50,100],Zor:[120,250],Usta:[300,600],Efsane:[700,900]})[model.level]
 assert(pieces.length>=min&&pieces.length<=max)
 for(const [id,p] of pieces.entries()){
  const a=slots[id]
  assert(Math.abs(a.x)>size/2+a.w/2||Math.abs(a.z)>size/2+a.d/2)
  for(const b of slots.slice(0,id))assert(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.z-b.z)>(a.d+b.d)/2)
  assert(build.edit(null,{...p,id}))
  assert(matches(p,{...p,id}))
 }
 assert.equal(build.board.length,pieces.length)
 console.log(model.name,pieces.length,'✓')
}
const p={type:1,x:1,y:0,z:1,r:0,color:'#ff0000'}
assert(matches(p,{...p,r:2}))
assert(!matches(p,{...p,r:1}))
assert(matches({...p,type:5},{...p,type:5,r:3}))
assert(!matches({...p,type:27},{...p,type:27,r:2}))
