import {firebaseConfig} from '../firebase-config.js'
let sdk
async function connect(){
 const config=firebaseConfig
 if(!config.apiKey||!config.databaseURL||!config.projectId)
  throw Error('Çevrimiçi oyun için firebase-config.js ayarlarını doldurun. Tek başına oynayabilirsiniz.')
 const cdn='https://www.gstatic.com/firebasejs/10.14.1/'
 const [app,auth,d]=await Promise.all(['app','auth','database'].map(n=>import(cdn+'firebase-'+n+'.js')))
 const client=app.initializeApp(config),a=auth.getAuth(client),db=d.getDatabase(client)
 if(config.emulator&&['localhost','127.0.0.1'].includes(location.hostname)){
  auth.connectAuthEmulator(a,'http://127.0.0.1:9099',{disableWarnings:true})
  d.connectDatabaseEmulator(db,'127.0.0.1',9000)
 }
 await a.authStateReady()
 const uid=(a.currentUser||(await auth.signInAnonymously(a)).user).uid
 return {uid,d,db}
}
async function session(){
 sdk??=connect().catch(e=>{sdk=null;throw e})
 return sdk
}
export async function inspectRoom(code,created){
 const {d,db}=await session()
 const root=d.ref(db,'rooms/'+code)
 const read=async key=>(await d.get(d.child(root,key))).val()
 const [stamp,last,seats]=await Promise.all(['created','last','seats'].map(read))
 if(stamp!==created||!last)return null
 if(!seats&&Date.now()-last>=2592000000){
  // The server checks both the deadline and vacancy again at deletion.
  if(await d.remove(root).then(()=>true,()=>false))return null
 }
 return {last,count:Object.keys(seats||{}).length}
}
export async function join(code,profile,events,transfer,expected){
 const {uid,d,db}=await session()
 const create=!code
 if(create)code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 const root=d.ref(db,'rooms/'+code)
 const path=k=>d.child(root,k)
 const get=async k=>(await d.get(path(k))).val()
 const set=(k,v)=>d.set(path(k),v)
 const cleanups=[]
 const watch=(k,fn,onError=()=>{})=>cleanups.push(d.onValue(path(k),s=>fn(s.val()),onError))
 let seat='a',closed=false,disconnected=false,alone=false,owner,seats={},locks={},queue=Promise.resolve()
 const existing=await get('created').catch(e=>{
  if(/permission.denied/i.test(e.code||e.message))return false
  throw e
 })
 const persistent=create?existing!==false:!!existing
 if(create&&existing)throw Error('Oda kodu kullanımda. Tekrar deneyin.')
 if(expected&&existing!==expected)throw Error('Oda bulunamadı veya kapandı.')
 const stamp=d.serverTimestamp()
 const self={...profile,uid,ready:false}
 if(create){
  const settings=transfer?{file:transfer.file,env:transfer.env}:{file:'free',env:0}
  self.ready=!!transfer
  await d.set(root,{...(persistent?{creator:uid,created:stamp,last:stamp}:{}),owner:uid,seats:{a:self},settings,board:{rev:0}})
  if(transfer){
   // Keep the code private until the complete starting position is committed.
   try{
    await d.onDisconnect(root).remove()
    await set('start',{...settings,layout:transfer.layout})
    if(transfer.arrangement)await set('arrangement',transfer.arrangement)
    if(transfer.pieces.length||transfer.basket?.length){
     const locks={},changes={'board/rev':1}
     for(const p of transfer.pieces){
      locks[p.id]=uid
      changes['board/pieces/'+p.id]=p
      changes['locks/'+p.id]=null
     }
     for(const [i,id] of (transfer.basket||[]).entries()){
      locks['p'+id]=uid
      changes['basket/s'+i]='p'+id
      changes['packed/p'+id]='s'+i
      changes['locks/p'+id]=null
     }
     await d.update(path('locks'),locks)
     await d.update(root,changes)
    }
   }catch(e){
    await d.remove(root).then(()=>d.onDisconnect(root).cancel()).catch(()=>{})
    throw Error('Oda açılamadı. Tek kişilik kaydın korundu.')
   }
  }
 }else{
  const all=await get('seats')||(persistent?{}:null)
  if(!all)throw Error('Oda bulunamadı veya kapandı.')
  seat=Object.keys(all).find(k=>all[k].uid===uid)
  if(!seat){
   for(const id of 'abcd'){
    if(all[id])continue
    try{await set('seats/'+id,self);seat=id;break}catch{}
   }
   if(!seat)throw Error('Oda dolu veya kapandı.')
  }
 }
 let created=existing,creator
 if(persistent){
  if(transfer)await d.onDisconnect(root).cancel()
  if(!create)await set('last',stamp)
  created=await get('created')
  creator=await get('creator')
 }
 const mySeat='seats/'+seat
 const cursor='signals/'+uid,react='reactions/'+uid
 function schedule(){
  queue=queue.catch(()=>{}).then(async()=>{
   if(closed)return
   if(!persistent)await d.onDisconnect(root).cancel()
   if(alone)await d.onDisconnect(root).remove()
   else{
    const remove={[mySeat]:null,[cursor]:null,[react]:null}
    for(const [id,who] of Object.entries(locks))if(who===uid)remove['locks/'+id]=null
    await d.onDisconnect(root).update(remove)
   }
  })
  queue.catch(()=>{if(!closed)events.error('Bağlantı koruması kurulamadı.')})
 }
 function roster(){
  if(closed||!seats[seat]||!owner)return
  const people=Object.values(seats)
  if(!people.some(p=>p.uid===owner)&&people[0].uid===uid)
   set('owner',uid).catch(()=>{})
  events.roster(people,owner)
 }
 let reserved=null,basket={}
 const room={
  uid,code,created,creator,
  async erase(){
   if(!persistent||creator!==uid||room.seats.length!==1)throw Error('Oda silinemedi.')
   await d.remove(root)
   await d.onDisconnect(root).cancel().catch(()=>{})
  },
  get seats(){return Object.values(seats)},get owner(){return owner},
  get connected(){return !closed&&!disconnected},
  ready:value=>set(mySeat+'/ready',value),
  settings:value=>set('settings',value),
  setRule:value=>set('settings/placement',value),
  start:value=>set('start',value),
  signal:value=>set(cursor,value),
  messages(callback,failed){
   const recent=d.query(path('messages'),d.orderByChild('time'),d.limitToLast(50))
   cleanups.push(d.onValue(recent,snapshot=>{
    const list=[]
    snapshot.forEach(child=>{list.push({...child.val(),key:child.key})})
    callback(list)
   },failed))
  },
  async sendMessage(text){
   const sender=seats[seat]
   if(!room.connected||!sender)throw Error('offline')
   const ref=d.push(path('messages'))
   await d.set(ref,{uid,seat,name:sender.name,color:sender.color,text,time:d.serverTimestamp()})
  },
  react:value=>set(react,{...value,time:d.serverTimestamp()}),
  board:()=>get('board'),
  watchArrangement(fn){watch('arrangement',v=>fn(v||''))},
  arrange:value=>set('arrangement',value),
  watchBasket(fn){
   watch('basket',v=>{
    basket=v||{}
    fn(Object.values(basket).map(key=>Number(key.slice(1))))
   })
  },
  async pack(id,add){
   const pid='p'+id
   for(let i=0;i<30;i++){
    if(!room.connected)throw Error('offline')
    const current=Object.keys(basket).find(k=>basket[k]===pid)
    if(add===!!current)throw Error('changed')
    const slot=current||Array.from({length:30},(_,j)=>'s'+j).find(k=>!basket[k])
    if(!slot)throw Error('full')
    try{
     await d.update(root,{['basket/'+slot]:add?pid:null,['packed/'+pid]:add?slot:null,...(persistent?{last:d.serverTimestamp()}:{})})
     return
    }catch(e){
     basket=await get('basket')||{}
     if(!add||!basket[slot])throw e
    }
   }
   throw Error('full')
  },
  async borrowPiece(slot,tag){
   const id='p'+slot
   if(reserved||locks[id]||owner!==uid||!room.connected)return
   reserved=id
   let acquired=false
   try{
    const tx=await d.runTransaction(path('locks/'+id),v=>v==null?uid:undefined,{applyLocally:false})
    if(!tx.committed)return
    acquired=true
    if(!alone)await d.onDisconnect(path('locks/'+id)).remove()
    if(Object.values(basket).includes(id)||await get('board/pieces/'+id)||owner!==uid)return
    await set('locks/'+tag,uid)
    acquired=false
    if(!alone)await d.onDisconnect(path('locks/'+tag)).remove()
   }finally{
    if(acquired)await room.drop(id)
    if(!locks[tag])reserved=null
   }
  },
  async returnPiece(slot,tag){
   const id='p'+slot
   if(!room.connected||locks[tag]!==uid||locks[id]!==uid)return
   await d.update(root,{['locks/'+tag]:null,['locks/'+id]:null})
   reserved=null
   if(!alone)await Promise.all([id,tag].map(k=>d.onDisconnect(path('locks/'+k)).cancel()))
  },
  async take(id){
   if(!room.connected||id===reserved)return false
   const ref=path('locks/'+id)
   const tx=await d.runTransaction(ref,v=>!v||v===uid?uid:undefined,{applyLocally:false})
   if(!tx.committed)return false
   if(!alone)await d.onDisconnect(ref).remove()
   return true
  },
  async drop(id){
   if(!room.connected)return
   const ref=path('locks/'+id)
   await d.remove(ref)
   if(!alone)await d.onDisconnect(ref).cancel()
  },
  commit(rev,id,piece){
   if(persistent)return d.update(root,{last:d.serverTimestamp(),'board/rev':rev+1,['board/pieces/'+id]:piece})
   return d.update(path('board'),{rev:rev+1,['pieces/'+id]:piece})
  },
  listen(){
   watch('seats',s=>{
    seats=s||{}
    const single=!persistent&&Object.keys(seats).length===1
    if(single!==alone){alone=single;schedule()}
    roster()
   })
   watch('owner',o=>{owner=o;roster()})
   watch('settings',events.settings)
   watch('locks',value=>{locks=value||{};events.locks(locks)})
   watch('board',v=>{if(v)events.board(v)})
   watch('start',v=>{
    try{if(v)events.start(v)}finally{events.roomReady?.()}
   },()=>{events.error('Oda bilgileri okunamadı.');events.roomReady?.()})
   watch('signals',v=>events.signals(v||{}))
   watch('reactions',v=>events.reactions(v||{}))
   cleanups.push(d.onValue(d.ref(db,'.info/connected'),s=>{
    if(closed)return
    if(s.val()&&disconnected)location.reload()
    if(!s.val()){disconnected=true;events.error('Bağlantı kesildi. Yeniden bağlanılıyor…')}
   }))
   if(!persistent)schedule()
  },
  async leave(){
   closed=true
   cleanups.forEach(fn=>fn())
   await queue.catch(()=>{})
   if(!disconnected){
    let removed=false
    if(alone)try{await d.remove(root);removed=true}catch{}
    if(!removed){
     const remove={[mySeat]:null,[cursor]:null,[react]:null}
     for(const [id,who] of Object.entries(locks))if(who===uid)remove['locks/'+id]=null
     await d.update(root,remove)
    }
    await d.onDisconnect(root).cancel()
   }
  }
 }
 if(persistent){schedule();await queue}
 return room
}
