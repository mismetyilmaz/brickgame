import {parts,bounds,valid,size} from './rules.js'
export const same=(a,b)=>a.type===b.type&&a.color===b.color
export function matches(a,b){
 const p=parts[a.type]
 return same(a,b)&&a.x===b.x&&a.z===b.z&&a.y===b.y&&
 (p.kind==='Eğim'?a.r===b.r:p.w===p.d||a.r%2===b.r%2)
}
export function check(model){
 if(['park','factory','sky','marble','alps','tree','aquarium','flight','port','valley','tower','hotel','cruise','cabin','paris','ame','kakao','wizard'].includes(model.living)){
  const count=model.living==='wizard'?71:model.living==='kakao'?67:model.living==='ame'?56:model.living==='paris'?42:model.living==='cabin'?30:model.living==='cruise'?20:['hotel','tower','valley','port'].includes(model.living)?12:model.living==='aquarium'?9:['park','marble','alps','tree'].includes(model.living)?8:7
  for(let n=1;n<=count;n++)check({...model,living:null,pieces:model.pieces.filter(p=>p.phase===n)})
  if(model.pieces.some((p,i)=>!Number.isInteger(p.phase)||p.phase<1||p.phase>count||i&&p.phase<model.pieces[i-1].phase))throw Error('Geçersiz kademe')
  return model.pieces
 }
 if(model.shellCount!=null&&(!Number.isInteger(model.shellCount)||model.shellCount<1||model.shellCount>=model.pieces.length))throw Error('Geçersiz dış yapı')
 if(['windmill','wheel','clock','train'].includes(model.living)){
  const train=model.living==='train'
  const phases=(train?[1,2,3,4,5,6,7,8]:[1,2,3,4]).map(n=>model.pieces.filter(p=>p.phase===n))
  if(phases[train?4:2].length!==(train?3:2)||phases.flat().some((p,i)=>p!==model.pieces[i])||phases.flat().length!==model.pieces.length)throw Error('Geçersiz kademe')
  for(const pieces of phases)check({...model,living:null,pieces})
  return model.pieces
 }
 const board=[]
 if(!model.name||!model.pieces?.length||model.size!==size)throw Error('Model biçimi geçersiz')
 for(const p of model.pieces){
  if(!Number.isInteger(p.type)||!/^#[0-9a-f]{6}$/i.test(p.color)||!valid(p,board))
   throw Error(model.name+' · Geçersiz parça '+(board.length+1))
  board.push(p)
 }
 return board
}
// Expand symmetrically so the model keeps its original world coordinates.
export function fitModel(model){
 let margin=2
 for(const p of model.pieces){
  const {x,z,X,Z}=bounds(p)
  margin=Math.min(margin,x,z,model.size-X,model.size-Z)
 }
 if(margin<0)throw Error('Model tahta sınırını aşıyor')
 if(margin===2)return model
 const offset=2-margin
 return {...model,size:model.size+2*offset,offset,original:JSON.stringify(model.pieces),
  pieces:model.pieces.map(p=>({...p,x:p.x+offset,z:p.z+offset}))}
}
export function savedPieces(model,saved){
 if(!saved)return []
 if(saved.signature===JSON.stringify(model.pieces))return saved.board
 if(model.offset&&saved.signature===model.original)
  return saved.board.map(p=>({...p,x:p.x+model.offset,z:p.z+model.offset}))
 return []
}
// A bit per physical piece identifies the loose set at the last tidy action.
export function arrangement(pieces,ids){
 const mask=new Uint8Array(Math.ceil(pieces.length/4))
 for(const id of ids)mask[id>>2]|=1<<(id%4)
 return Array.from(mask,n=>n.toString(16)).join('')
}
export function scatter(pieces,boardSize=size,mask=''){
 if(pieces[0]?.phase){
  const result=[]
  for(const phase of new Set(pieces.map(p=>p.phase))){
   const group=pieces.filter(p=>p.phase===phase)
   result.push(...spread(group,boardSize,mask,result.length))
  }
  return result
 }
 return spread(pieces,boardSize,mask,0)
}
function spread(pieces,boardSize,mask,offset){
 const slots=[],result=[]
 let seed=12345+pieces.length
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const order=pieces.map((p,id)=>{
  const r=Math.floor(random()*4),{X,Z}=bounds({...p,r,x:0,z:0})
  return {id,r,w:X,d:Z,rank:X*Z+random()+((parseInt(mask[(offset+id)>>2],16)&(1<<((offset+id)%4)))?32:0)}
 }).sort((a,b)=>b.rank-a.rank)
 const area=order.reduce((sum,p)=>sum+(p.w+.5)*(p.d+.5),boardSize**2)
 const radius=Math.max(32,Math.ceil(Math.sqrt(area)*.57))
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
  const x=i*1.34,z=j*1.34
  if(Math.max(Math.abs(x),Math.abs(z))>boardSize/2)
   slots.push({x,z,rank:mask?Math.max(Math.abs(x),Math.abs(z))+random()*.65:Math.hypot(x,z)+random()*3})
 }
 slots.sort((a,b)=>a.rank-b.rank)
 // Once a slot fails for a footprint it cannot become available later.
 const cursors=new Map()
 for(const {id,r,w,d} of order){
  const footprint=w+'x'+d
  let i=cursors.get(footprint)||0
  for(;i<slots.length;i++){
   const {x,z}=slots[i]
   if(
   (Math.abs(x)>boardSize/2+w/2+.45||Math.abs(z)>boardSize/2+d/2+.45)&&
   result.every(q=>Math.abs(q.x-x)>(w+q.w)/2+.23||Math.abs(q.z-z)>(d+q.d)/2+.23))break
  }
  cursors.set(footprint,i+1)
  const slot=slots[i]
  if(!slot)throw Error('Masada yer kalmadı')
  result[id]={x:slot.x,z:slot.z,w,d,r}
 }
 return result
}
export function roomLayout(slots){
 if(slots.length>=1000)return JSON.stringify(slots.map(({x,z,r})=>[Math.round(x*100),Math.round(z*100),r]))
 return JSON.stringify(slots.map(({x,z,r})=>({x:Number(x.toFixed(2)),z:Number(z.toFixed(2)),r})))
}
export function readLayout(json){
 return JSON.parse(json).map(s=>Array.isArray(s)?{x:s[0]/100,z:s[1]/100,r:s[2]}:s)
}
const defaults=['agac','mantar','ev','yelkenli','fener','kafe','kale','pagoda','lokomotif','balon','saat','dag','atlikarinca','tekir','kanal','penguen','pasta','sera','kopru','kutuphane','gozlemevi','degirmen','vapur','sakura','saray','rihtim','baykus','otel','kurabiye','jeton','kosk','mercan','sans','radyo','esinti','panayir','kehribar','sonbahar','lunapark','fabrika','gokyuzu','bilye','alpler','yasam','akvaryum','ucak','liman','camlibel','bulut','yasamotel','grand','sonbaharevi','paris','ame','kakao','buyu']
export async function library(){
 const files=new Set(defaults.map(n=>n+'.json'))
 const folder=new URL('../models/',import.meta.url)
 try{
  if(location.hostname.endsWith('.github.io')){
   const owner=location.hostname.split('.')[0],repo=folder.pathname.split('/')[1]==='models'?location.hostname:folder.pathname.split('/')[1]
   const path=folder.pathname.replace(new RegExp('^/'+repo+'/'),'/')
   const res=await fetch('https://api.github.com/repos/'+owner+'/'+repo+'/contents'+path)
   for(const f of await res.json())if(f.name.endsWith('.json'))files.add(f.name)
  }else{
   const html=await (await fetch(folder)).text()
   for(const a of new DOMParser().parseFromString(html,'text/html').links){
    const name=decodeURIComponent(a.getAttribute('href').split('/').pop())
    if(name.endsWith('.json'))files.add(name)
   }
  }
 }catch{ /* Dizin listesi kapalıysa başlangıç modelleri kullanılabilir. */ }
 // Ignore stale directory listings after a Pages deployment.
 files.delete('bogazici.json')
 return Promise.all(Array.from(files,async file=>{
  const res=await fetch(new URL(encodeURIComponent(file),folder))
  if(!res.ok)throw Error(file)
  return fitModel({...await res.json(),file})
 }))
}
