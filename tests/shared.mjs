import assert from 'node:assert/strict'
import {share} from '../js/shared.js'
import {Build} from '../js/tools.js'

let state={rev:0,pieces:{}}
const locks=new Set(),peers=[]
function client(closesStage){
 const build=new Build()
 const room={
  connected:true,
  async take(id){
   if(locks.has(id))return false
   locks.add(id)
   return true
  },
  async drop(id){locks.delete(id)},
  async board(){return state},
  async commit(rev,id,p){
   await new Promise(r=>setTimeout(r,5))
   if(rev!==state.rev)throw Error('stale')
   assert(locks.has(id))
   const pieces={...state.pieces}
   if(p)pieces[id]=p
   else delete pieces[id]
   state={rev:rev+1,pieces}
   for(const peer of peers)peer.receive(state)
  }
 }
 const errors=[]
 const peer=share(build,room,null,{closesStage,cancel:msg=>errors.push(msg),refresh(){},tell:msg=>errors.push(msg)})
 peers.push(peer)
 return {build,peer,errors}
}
const a=client(),b=client()
const p={x:4,z:4,y:0,type:5,r:0,color:'#ffffff'}
async function settle(){
 for(let i=0;i<100&&peers.some(x=>x.busy);i++)await new Promise(r=>setTimeout(r,5))
 assert(!peers.some(x=>x.busy))
 assert.deepEqual(a.build.board,b.build.board)
}
a.build.edit(null,{...p})
b.build.edit(null,{...p})
await settle()
assert.equal(a.build.board.length,1)
assert.equal(a.errors.length+b.errors.length,1)
a.build.edit(null,{...p,x:1})
b.build.edit(null,{...p,x:8})
await settle()
assert.equal(a.build.board.length,3)
a.build.travel(false)
await settle()
assert.deepEqual(a.build.board.map(p=>p.x).sort(),[4,8])
a.build.travel(true)
await settle()
assert.equal(b.build.board.length,3)
assert.equal(locks.size,0)
console.log('Aynı hücrede çakışma, bağımsız eşzamanlı hamleler ve kişisel geri alma geçti')

const c=client(()=>true)
c.peer.receive(state)
c.build.edit(null,{...p,z:9})
await settle()
const marker=a.build.board.find(q=>q.stamp.startsWith('fit:'))
assert(marker)
const late=client()
late.peer.receive(state)
assert.deepEqual(late.build.board,a.build.board)
const rev=state.rev
const result=await Promise.allSettled([late.peer.install(marker),b.peer.install(marker)])
assert.equal(result.filter(r=>r.status==='fulfilled').length,1)
assert.equal(state.rev,rev+1)
assert.equal(locks.size,0)
for(const peer of [a,b,c,late]){
 assert.equal(peer.build.board.length,4)
 assert(!peer.build.board.some(q=>q.stamp.startsWith('fit:')))
}
console.log('Bekleyen bölüm, geç katılım ve eşzamanlı montaj geçti')
