import assert from 'node:assert/strict'
import {share} from '../js/shared.js'
import {Build} from '../js/tools.js'

let state={rev:0,pieces:{}}
const locks=new Set(),peers=[]
function client(){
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
 const peer=share(build,room,null,{cancel:msg=>errors.push(msg),refresh(){},tell:msg=>errors.push(msg)})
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
