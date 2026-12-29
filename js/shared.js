import {Build} from './tools.js'
import {same} from './models.js'
export const key=id=>'p'+id
const random=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-')
function wire(p){
 if(!p)return null
 const {type,color,r,x,y,z,stamp}=p
 return {id:key(p.id),type,color,r,x,y,z,stamp}
}
export function roomPieces(board,model){
 return board.map((p,i)=>wire({...p,id:model?p.id:'solo'+i,stamp:random()}))
}
export function share(build,room,targets,api){
 let state={rev:0},pending=false,held=null
 const original=Build.prototype.edit
 const apply=()=>{
  const old=new Map(build.board.map(p=>[p.stamp,p]))
  build.board=Object.values(state.pieces||{}).map(p=>{
   const id=targets?Number(p.id.slice(1)):p.id.slice(1)
   return old.get(p.stamp)||{...p,id}
  })
 }
 function receive(next){
  state=next
  if(!pending){
   apply()
   api.refresh()
  }
 }
 function release(){
  const token=held
  held=null
  if(token)token.result.then(ok=>{if(ok)return room.drop(token.id)}).catch(()=>{})
 }
 function hold(id){
  if(held?.id===key(id))return held.result
  release()
  const token={id:key(id)}
  held=token
  token.result=room.take(token.id).catch(()=>false)
  token.result.then(ok=>{
   if(!ok&&held===token&&!pending)api.cancel('Parça başka bir oyuncuda')
  })
  return token.result
 }
 function test(before,after,board){
  if(after&&targets&&(!targets[after.id]||!same(targets[after.id],after)))return false
  const current=board.find(q=>q.id===(before||after).id)
  if(current?.stamp!==before?.stamp)return false
  const copy=new Build()
  copy.scope=build.scope
  copy.board=board
  return original.call(copy,current,after)&&copy.board
 }
 async function submit(before,after,kind){
  const id=(before||after).id
  let error
  try{
   if(!await hold(id))throw Error('Parça başka bir oyuncuda')
   for(let attempt=0;attempt<4;attempt++){
    apply()
    const rev=state.rev
    const next=test(before,after,build.board)
    if(!next)throw Error('Tahta değişti. Hamle uygulanamadı.')
    try{
     // The closing brick and its pending flag share one revision, even on retry.
     if(after)after.stamp=(api.closesStage?.(next,after)?'fit:':'')+after.stamp.replace(/^fit:/,'')
     await room.commit(rev,key(id),wire(after))
     if(kind==='normal'){
      build.past.push({before,after})
      build.future=[]
     }else if(kind==='undo')build.future.push(build.past.pop())
     else build.past.push(build.future.pop())
     return
    }catch{
     state=await room.board()
     if(state.rev===rev)break
    }
   }
   throw Error('Hamle kaydedilemedi. Tekrar deneyin.')
  }catch(e){error=e.message}
  finally{
   pending=false
   release()
   apply()
   if(error)api.cancel(error)
   else api.refresh()
  }
 }
 function edit(before,after,kind='normal'){
  if(!room.connected||pending||(!before&&!after))return false
  if(after&&kind==='normal'){
   after.id??=random()
   after.stamp=random()
  }
  const next=test(before,after,build.board)
  if(!next)return false
  if(api.closesStage?.(next,after)&&!after.stamp.startsWith('fit:'))after.stamp='fit:'+after.stamp
  pending=true
  build.board=next
  submit(before,after,kind)
  return true
 }
 build.edit=edit
 build.travel=redo=>{
  const op=(redo?build.future:build.past).at(-1)
  if(!op)return false
  const ok=redo?edit(op.before,op.after,'redo'):edit(op.after,op.before,'undo')
  if(!ok)api.tell('Bu hamle başka bir değişikliğe bağlı')
  return ok
 }
 async function pack(id,action){
  if(pending||!room.connected)throw Error('offline')
  pending=true
  let keep=false
  try{
   if(!await hold(id))throw Error('changed')
   await room.pack(id,action==='add')
   keep=action==='take'
   return true
  }finally{
   pending=false
   if(!keep&&action!=='add')release()
   apply()
   api.refresh()
  }
 }
 async function install(marker){
  if(pending||!room.connected)throw Error('offline')
  pending=true
  const id=key(marker.id)
  let acquired=false
  try{
   acquired=await room.take(id)
   if(!acquired)throw Error('busy')
   if(state.pieces?.[id]?.stamp!==marker.stamp)throw Error('changed')
   await room.commit(state.rev,id,wire({...marker,stamp:random()}))
  }finally{
   if(acquired)await room.drop(id).catch(()=>{})
   pending=false
   apply()
   api.refresh()
  }
 }
 return {receive,hold,pack,install,release(){if(!pending)release()},get busy(){return pending}}
}
