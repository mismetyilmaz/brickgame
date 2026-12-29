import {treeClearance} from '../js/tree-layout.js'
import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {arrangement,check,scatter,matches,roomLayout,readLayout,fitModel,savedPieces} from '../js/models.js'
import {Build} from '../js/tools.js'
import {size,setSize,bounds} from '../js/rules.js'
const dir=new URL('../models/',import.meta.url)
for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const raw=JSON.parse(readFileSync(new URL(file,dir)))
 const model=fitModel(raw)
 setSize(14)
 const slots=scatter(model.pieces,model.size)
 setSize(model.size)
 const pieces=check(model),build=new Build()
 if(model.living==="cruise"){
  const layers=new Map()
  for(const p of pieces){
   const k=p.phase+':'+p.y
   layers.set(k,1+(layers.get(k)||0))
  }
  assert(pieces.length>=12000)
  assert(Math.max(...layers.values())<=30)
 }
 if(model.living==="wizard"){
  const {titles,origins,pivots}=model.assemblies
  assert.equal(titles.length,71)
  assert.equal(origins.length,titles.length)
  const occupied=new Set()
  for(const p of pieces){
   if(p.motion)assert(pivots[p.motion])
   const [dx,dy,dz]=origins[p.phase-1],b=bounds(p)
   const group=p.motion?.startsWith('dr')?'dragon':'house'
   for(let x=p.x;x<b.X;x++)for(let y=p.y;y<b.Y;y++)for(let z=p.z;z<b.Z;z++){
    const k=[group,x+dx,y+dy,z+dz].join('/')
    assert(!occupied.has(k),k)
    occupied.add(k)
   }
  }
  assert.equal(pieces.length,12232)
  assert.equal(new Set(pieces.map(p=>p.phase)).size,71)
  assert.equal(pieces.filter(p=>p.motion?.startsWith("drWing")).length,52)
 }
 if(model.living==="kakao"){
  assert.equal(pieces.length,14011)
  assert.equal(new Set(pieces.map(p=>p.phase)).size,67)
  assert.equal(pieces.filter(p=>p.motion?.startsWith("bonbon")).length,60)
 }
 if(model.living==="ame"){
  assert.equal(pieces.length,10709)
  assert.equal(new Set(pieces.map(p=>p.phase)).size,56)
  assert.equal(pieces.filter(p=>p.motion?.startsWith("dish")).length,16)
 }
 if(model.living==="paris"){
  assert.equal(pieces.length,8237)
  assert.equal(new Set(pieces.map(p=>p.phase)).size,42)
  assert(pieces.filter(p=>p.type>=9).length>4000)
 }
 if(model.living==="cabin"){
  const layers=new Map()
  for(const p of pieces){
   const k=p.phase+':'+p.y
   layers.set(k,(layers.get(k)||0)+1)
  }
  assert(Math.max(...layers.values())<=30)
  assert(pieces.filter(p=>p.type>=9).length>=pieces.length*.4)
  assert.equal(new Set(pieces.map(p=>p.phase)).size,30)
 }
 if(model.living==="hotel"){
  const layers=new Map()
  const full=pieces.map(p=>({...p,y:p.y+36*(p.phase-1)}))
  for(const p of full)layers.set(p.y,1+(layers.get(p.y)||0))
  assert.equal(layers.size,136)
  assert(Math.max(...layers.values())<=30)
  check({...model,living:null,pieces:full})
 }
 if(model.living==="tower"){
  const layers=new Map()
  const full=pieces.map(p=>({...p,y:p.y+60*(p.phase-1)}))
  for(const p of full)layers.set(p.y,1+(layers.get(p.y)||0))
  assert.equal(layers.size,240)
  assert(Math.max(...layers.values())<=30)
  check({...model,living:null,pieces:full})
 }
 if(model.living==="aquarium"){
  assert(pieces.length>=6000&&pieces.length<=7000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.85)
  assert(new Set(pieces.map(p=>p.part).filter(Boolean)).size===12)
  for(const p of pieces.filter(p=>p.phase>1)){
   const b=bounds(p)
   assert(b.X<=4||p.x>=60||b.Z<=4||p.z>=38)
  }
 }
 if(model.living==="tree"){
  assert(pieces.length>=5000 && pieces.length<=7000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.85)
  const canFit=treeClearance(pieces)
  for(const p of pieces)assert(canFit(p,p.phase),JSON.stringify(p))
  assert(!canFit(pieces[0],2))
 }
 if(model.living==="alps"){
  assert(pieces.length>=5000 && pieces.length<=6000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.85)
  check({...model,living:null})
 }
 if(model.living==="marble"){
  assert(pieces.length>=4000 && pieces.length<=5000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.75)
  check({...model,living:null})
 }
 if(model.living==="sky"){
  assert(pieces.length>=4000 && pieces.length<=5000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.75)
  const castle=pieces.filter(p=>p.phase<=4).map(p=>p.phase===1?p:{...p,z:p.z-(p.phase===4?20:36),y:p.y+33})
  check({...model,living:null,pieces:castle})
 }
 if(model.living==="factory"){
  assert(pieces.length>=4000 && pieces.length<=5000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.75)
  check({...model,living:null})
 }
 if(model.living==="park"){
  assert(pieces.length>=5000)
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>pieces.length*.6)
  check({...model,living:null})
 }
 if(model.living==="clock"){
  const bricks=pieces.filter(p=>p.phase!==3)
  assert(bricks.filter(p=>[6,7,8,15,16,17].includes(p.type)).length>bricks.length/2)
  assert(!bricks.some(p=>p.type===0))
 }
 if(model.living)build.scope=(board,p)=>board.filter(q=>pieces[q.id].phase===pieces[p.id].phase)
 if(["mercan.json","sans.json","radyo.json"].includes(file)){
  assert(pieces.length>=1500)
  assert(pieces.every((p,i)=>p.x<=21&&p.z<=21&&(!i||pieces[i-1].y<=p.y)))
 }
 if(model.shellCount){
  assert(pieces.every(p=>p.x<=21&&p.z<=21))
  const shell=pieces.slice(0,model.shellCount),inside=pieces.slice(model.shellCount)
  for(const phase of [shell,inside])assert(phase.every((p,i)=>!i||phase[i-1].y<=p.y))
  check({name:model.name,size:model.size,pieces:[...shell.filter(p=>p.y===0),...inside]})
 }
 if(["otel.json","kurabiye.json","jeton.json"].includes(file)){
  assert(pieces.filter(p=>[6,7,8].includes(p.type)).length>=pieces.length/2)
  assert(pieces.every(p=>p.x<=21&&p.z<=21))
 }
 assert.deepEqual(savedPieces(model,{signature:JSON.stringify(raw.pieces),board:raw.pieces}),pieces)
 assert.deepEqual(savedPieces(model,{signature:JSON.stringify(pieces),board:pieces}),pieces)
 if(model.living==="train"){
  assert.equal(pieces.length,3203)
  assert(pieces.filter(p=>[6,7,8,15,16,17].includes(p.type)).length>1600)
  check({...model,living:null,pieces:pieces.filter(p=>[4,6,7,8].includes(p.phase))})
 }
 const layout=roomLayout(slots)
 assert(layout.length<=(model.living==="cruise"?200000:model.living==="wizard"?195000:model.living==="kakao"?225000:model.living==="ame"?180000:model.living==="paris"?130000:model.living==="cabin"?96000:model.living==="hotel"?45000:model.living==="tower"?85000:model.living==="valley"?145000:model.living==="port"?95000:model.living==="flight"?95000:model.living==="aquarium"?95000:model.living==="tree"?95000:model.living==="alps"?90000:model.living==="marble"?70000:model.living==="sky"?70000:model.living==="factory"?70000:model.living==="park"?90000:model.living==="train"?54000:42000))
 assert.deepEqual(readLayout(layout),slots.map(({x,z,r})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,r})))
 const [min,max]=({Kolay:[20,40],Orta:[50,100],Zor:[120,250],Usta:[300,600],Efsane:[700,900],Başyapıt:[1000,2400]})[model.level]
 assert(pieces.length>=min&&pieces.length<=(model.living==="cruise"?13000:model.living==="wizard"?12232:model.living==="kakao"?14011:model.living==="ame"?10709:model.living==="paris"?8237:model.living==="cabin"?6200:model.living==="hotel"?2900:model.living==="tower"?5400:model.living==="valley"?9600:model.living==="port"?8000:model.living==="flight"?5000:model.living==="aquarium"?7000:model.living==="tree"?7000:model.living==="alps"?6000:model.living==="marble"?5000:model.living==="sky"?5000:model.living==="factory"?5000:model.living==="park"?6000:model.living==="train"?3203:max))
 for(const [id,p] of pieces.entries()){
  const {x,z,X,Z}=bounds(p)
  assert(Math.min(x,z,size-X,size-Z)>=2,file)
  const a=slots[id]
  assert(Math.abs(a.x)>size/2+a.w/2||Math.abs(a.z)>size/2+a.d/2)
  for(const [j,b] of slots.slice(0,id).entries())if(pieces[j].phase===pieces[id].phase)assert(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.z-b.z)>(a.d+b.d)/2)
  assert(build.edit(null,{...p,id}))
  assert(matches(p,{...p,id}))
 }
 assert.equal(build.board.length,pieces.length)
 for(const fraction of [.1,.5]){
  const ids=pieces.map((_,i)=>i).filter(i=>i%Math.round(1/fraction)===0)
  const mask=arrangement(pieces,ids)
  assert(mask.length<=(model.living==="cruise"?3250:model.living==="wizard"?3058:model.living==="kakao"?3503:model.living==="ame"?2678:model.living==="paris"?2060:model.living==="cabin"?1548:model.living==="hotel"?725:model.living==="tower"?1350:model.living==="valley"?2400:model.living==="port"?1510:model.living==="flight"?1058:model.living==="aquarium"?1534:model.living==="tree"?1462:model.living==="alps"?1360:model.living==="marble"?1016:model.living==="sky"?1015:model.living==="factory"?1006:model.living==="park"?1256:model.living==="train"?801:600))
  const tidy=scatter(pieces,size,mask)
  const extent=arr=>Math.max(...ids.map(i=>Math.max(Math.abs(arr[i].x),Math.abs(arr[i].z))))
  if(pieces.length>=1000)assert(extent(tidy)<extent(slots))
  for(const [id,a] of tidy.entries()){
   assert.equal(a.r,slots[id].r)
   assert(Math.abs(a.x)>size/2+a.w/2||Math.abs(a.z)>size/2+a.d/2)
   for(const [j,b] of tidy.slice(0,id).entries())if(pieces[j].phase===pieces[id].phase)assert(Math.abs(a.x-b.x)>(a.w+b.w)/2||Math.abs(a.z-b.z)>(a.d+b.d)/2)
  }
 }
 console.log(model.name,pieces.length,size+'×'+size,layout.length,'✓')
}
const p={type:1,x:1,y:0,z:1,r:0,color:'#ff0000'}
assert(matches(p,{...p,r:2}))
assert(!matches(p,{...p,r:1}))
assert(matches({...p,type:5},{...p,type:5,r:3}))
assert(!matches({...p,type:27},{...p,type:27,r:2}))
