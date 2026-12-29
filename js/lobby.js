import {gallery,roomCover} from './gallery.js'
import {control,encodeModel,decodeModel} from './placement.js'
import {remember,forget,recent,sweep,retiredRoom} from './recent.js?v=145'
import {roomPieces} from './shared.js'
import {sizes} from './rules.js'
import {chat} from './chat.js'
import {tr} from './language.js'
import {join} from './network.js'
import {library,scatter,roomLayout,readLayout} from './models.js'
import {unlock} from './guide.js'
import {peers} from './peers.js'
const el=id=>document.getElementById(id)
export function lobby(api){
 const modal=el('lobby'),url=new URL(location.href)
 let room,models=[],playing=false,remote,state,signals={},locks={},incoming=false
 // Keep the legacy env field for existing room rules. Lighting is local.
 const settings={file:'free',env:0}
 let roomRule='relaxed',override
 const picker=control('roomRule',value=>{roomRule=value;sendSettings()})
 el('roomGallery').onclick=()=>{
  if(!room||room.owner!==room.uid||playing)return
  gallery(models,m=>{
   if(!room||room.owner!==room.uid||playing)return
   el('roomModel').value=m?.file||'free'
   el('modelMenu').close()
   sendSettings()
  },{room:true,current:settings.file})
 }
 function updatePicker(){
  el('roomGallery').disabled=room.owner!==room.uid
  roomCover(models.find(m=>m.file===settings.file))
  if(settings.file==='free')el('roomRule').hidden=true
  else picker.show(roomRule,room.owner===room.uid,true)
 }
 function sendSettings(){
  if(room.owner!==room.uid||playing)return
  settings.file=el('roomModel').value
  updatePicker()
  safe(room.settings({...settings,file:encodeModel(settings.file,roomRule)}))
 }
 let inGame=false,showInvite=false
 const invite=/^\d{6}$/.test(url.searchParams.get('room'))?url.searchParams.get('room'):null
 const lastKey='pitpit:lastGame'
 function rememberMode(mode){
  try{localStorage.setItem(lastKey,mode)}catch{}
 }
 function launch(){
  modal.classList.remove('landing')
  inGame=true
 }
 const storage='pitpit:room'
 const error=message=>{
  el('netStatus').textContent=message
  if(!modal.open)api.tell(message)
 }
 function safe(p){p.catch(()=>error('Değişiklik kaydedilemedi. Bağlantıyı kontrol edin.'))}
 function saveRecent(){
  const model=models.find(m=>m.file===settings.file)
  const meter=el('meter')
  remember(room,playing?model?.name||'Serbest mod':'Bekleme odası',
   !playing?'':model?'%'+Math.floor(meter.value*100/meter.max):Object.keys(state?.pieces||{}).length+' parça')
 }
 function roster(people,owner){
  el('eraseRoom').hidden=room.creator!==room.uid||people.length!==1
  const host=room.uid===owner
  if(!host&&el('modelMenu').open)el('modelMenu').close()
  if(playing)api.showRule();else updatePicker()
  el('players').replaceChildren()
  for(const person of people){
   const item=document.createElement('div')
   item.style.borderLeft='12px solid '+person.color
   item.textContent=person.name+(person.uid===owner?' · Oda sahibi':'')+(person.ready?' ✓':'')
   el('players').append(item)
  }
  el('ready').textContent=people.find(p=>p.uid===room.uid)?.ready?'Hazır değilim':'Hazırım'
  el('roomModel').disabled=!host
  el('startGame').hidden=!host
  el('startGame').disabled=!people.every(p=>p.ready)
  el('online').textContent=room.code+' · '+people.length+'/4'
 }
 function configure(v){
  if(!v)return
  override=v.placement
  if(playing){if(override)api.setRule(override);return}
  const {file,rule}=decodeModel(v.file)
  Object.assign(settings,{file,env:v.env})
  roomRule=rule||roomRule
  updatePicker()
  el('roomModel').value=file
 }
 function roomReady(){
  modal.classList.remove('resuming')
  el('roomLoading').hidden=true
 }
 el('cancelResume').onclick=()=>el('goHome').click()
 function resumeRoom(row){
  if(incoming||room)return
  el('code').value=row.code
  if(!el('nick').value.trim()||!/^\d{6}$/.test(row.code))return entry(true,true)
  enter(false,false,row.created,true)
 }
 function start(v){
  if(playing)return
  const decoded=decodeModel(v.file)
  v={...v,file:decoded.file}
  Object.assign(settings,{file:v.file,env:v.env})
  const model=models.find(m=>m.file===v.file)
  if(!model&&v.file!=='free'){error('Odadaki model bu cihazda bulunamadı.');return}
  try{
   launch()
   playing=true
   document.body.classList.add('connected')
   const freeSize=model?14:JSON.parse(v.layout)?.size
   api.play(room,model,model?readLayout(v.layout):[],sizes.includes(freeSize)?freeSize:14,override||decoded.rule)
   api.locks(locks)
   if(state)api.board(state)
   saveRecent()
   rememberMode(room.code)
   remote=peers(room,api.held)
   remote.signals(signals)
   chat(room,remote.pin)
   el('waiting').hidden=true
   el('returnGame').hidden=false
   if(!showInvite)modal.close()
   showInvite=false
  }catch(e){error('Oyun açılamadı. '+e.message)}
 }
 async function enter(create,carry=false,expected,resume=false){
  if(incoming||room)return
  const code=create?'':el('code').value.trim()
  const name=el('nick').value.trim(),color=el('avatar').value
  if(!name)return error('Takma adınızı yazın.')
  if(!create&&!/^\d{6}$/.test(code))return error('Altı rakamlı oda kodunu yazın.')
  unlock()
  incoming=true
  if(!create||carry){
   modal.classList.add('resuming')
   el('roomLoading').hidden=false
   el('roomLoading').querySelector('strong').textContent=tr(resume?'Oyununa dönülüyor…':carry?'Oda hazırlanıyor…':'Bağlanılıyor…')
   el('cancelResume').focus()
  }
  error('Bağlanılıyor…')
  try{
   let transfer
   if(carry){
    const {model,board,size,basket,arrangement,rule}=api.snapshot()
    transfer={arrangement,basket:model?basket:[],file:encodeModel(model?.file||'free',rule),env:0,pieces:roomPieces(board,model),
     layout:model?roomLayout(scatter(model.pieces,model.size)):JSON.stringify({size})}
    models=model?[model]:[]
   }
   room=await join(code,{name,color},{
    error,roster,settings:configure,start,roomReady,
    board:v=>{state=v;if(playing){api.board(v);saveRecent()}},
    locks:v=>{locks=v;if(playing)api.locks(v)},
    signals:v=>{signals=v;remote?.signals(v)},
    reactions:v=>remote?.reactions(v)
   },transfer,expected)
   saveRecent()
   el("retention").textContent=room.created?"Son giriş veya hamleden itibaren 30 gün saklanır.":"Geçici oda. Kalıcı kayıt için Firebase kurallarını güncelleyin."
   showInvite=carry
   sessionStorage.setItem(storage,room.code)
   localStorage.setItem('pitpit:profile',JSON.stringify({name,color}))
   el('entry').hidden=true
   el('room').hidden=false
   el('roomId').textContent='Oda '+room.code
   if(!carry)try{models=await library()}catch{error('Model listesi yüklenemedi.')}
   el('roomModel').length=1
   for(const m of models)el('roomModel').add(new Option(m.pieces.length>=10000?'Mega Modeller · '+m.name:m.living?'Yaşayan Modeller · '+m.name:m.name,m.file))
   error('')
   room.listen()
  }catch(e){
   if(modal.classList.contains('resuming')){
    roomReady()
    if(resume&&!room){
     incoming=false
     entry(false)
    }
   }
   sessionStorage.removeItem(storage)
   if(e.code?.startsWith('auth/')){
    const messages={
     'auth/configuration-not-found':'Firebase Authentication ayarları bulunamadı. Authentication bölümünde kurulumu başlatıp Anonymous girişini açın.',
     'auth/operation-not-allowed':'Firebase Authentication → Sign-in method bölümünde Anonymous girişini açın.',
     'auth/admin-restricted-operation':'Anonim hesap oluşturma engellendi. Firebase Anonymous giriş ayarlarını kontrol edin.',
     'auth/invalid-api-key':'firebase-config.js içindeki API anahtarını kontrol edin.',
     'auth/too-many-requests':'Çok fazla giriş denemesi yapıldı. Biraz bekleyip tekrar deneyin.',
     'auth/network-request-failed':'Firebase erişilemedi. İnternet bağlantınızı kontrol edin.'
    }
    error((messages[e.code]||'Firebase girişi başarısız oldu.')+' ('+e.code+')')
    return
   }
   error(e.message.includes('firebase-config')||e.message.startsWith('Oda')?e.message:'Bağlantı kurulamadı. İnternet ve Firebase ayarlarını kontrol edin.')
  }finally{incoming=false}
 }
 function open(){
  if(!modal.open){modal.showModal();modal.focus()}
 }
 let joining=false
 function chooseMode(guest){
  if(incoming)return
  joining=guest
  el('hostMode').setAttribute('aria-pressed',!guest)
  el('guestMode').setAttribute('aria-pressed',guest)
  el('codeField').hidden=el('joinRoom').hidden=!guest
  el('createRoom').hidden=guest
  const {model,board}=api.snapshot()
  const offer=inGame&&!guest&&(!!model||board.length>0)
  el('carryChoice').hidden=!offer
  el('createRoom').classList.toggle('secondary',offer)
  el('createRoom').textContent=offer?'Yeni oda kur':'Oda kur'
  if(offer)el('carrySummary').textContent=(model?.name||'Serbest mod')+' · '+board.length+' parça'
  error('')
 }
 function entry(online,guest=false){
  if(incoming)return
  el('soloModes').hidden=true
  el('gamesPage').hidden=true
  el('multiplayer').append(el('historyRooms'))
  if(online)recent(row=>{
   if(incoming)return
   chooseMode(true)
   el('code').value=row.code
   enter(false,false,row.created)
  })
  el('welcome').hidden=online
  el('multiplayer').hidden=el('backEntry').hidden=!online
  chooseMode(guest)
  if(modal.open)el(online?'nick':'together').focus()
 }
 const outside=e=>{
  const b=modal.getBoundingClientRect()
  return e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)
 }
 let backdrop=false
 modal.onpointerdown=e=>{backdrop=outside(e)}
 modal.onclick=e=>{
  if(backdrop&&outside(e)&&!incoming&&(playing||inGame&&!room))modal.close()
  backdrop=false
 }
 el('online').onclick=()=>{inGame=true;if(!room)entry(true);open()}
 el('together').onclick=()=>{if(invite)el('code').value=invite;entry(true,!!invite&&!inGame)}
 el('backEntry').onclick=()=>{if(!incoming){if(inGame)modal.close();else entry(false)}}
 el('hostMode').onclick=()=>chooseMode(false)
 el('guestMode').onclick=()=>chooseMode(true)
 el('carryRoom').onclick=()=>enter(true,true)
 el('multiplayer').onsubmit=e=>{e.preventDefault();enter(!joining)}
 function solo(){
  if(incoming)return
  unlock()
  launch()
  rememberMode('solo')
  modal.close()
 }
 el('solo').onclick=()=>{
  if(incoming)return
  el('welcome').hidden=true
  el('soloModes').hidden=el('backEntry').hidden=false
  el('soloFree').focus()
 }
 el('soloModel').onclick=()=>api.chooseModel(solo)
 el('soloFree').onclick=()=>{
  try{localStorage.removeItem('pitpit:active')}catch{}
  solo()
 }
 async function resumeSolo(file){
  if(incoming)return
  if(!file){el('soloFree').click();return}
  unlock()
  incoming=true
  const pages=[el('welcome'),el('gamesPage')]
  for(const page of pages)page.inert=true
  error(tr('Modeller yükleniyor…'))
  try{
   if(await api.resume(file)===false){error(tr('Model açılamadı'));return}
   error('')
   incoming=false
   solo()
  }finally{
   incoming=false
   for(const page of pages)page.inert=false
  }
 }
 el('myGames').onclick=()=>{
  if(incoming)return
  el('welcome').hidden=true
  el('gamesPage').hidden=el('backEntry').hidden=false
  el('gamesRooms').append(el('historyRooms'))
  recent(resumeRoom)
  const list=el('localGames')
  list.replaceChildren()
  function add(file,name,count){
   const button=document.createElement('button')
   const title=document.createElement('strong'),info=document.createElement('small'),action=document.createElement('span')
   title.textContent=name
   info.textContent=count+' parça'
   action.textContent='Devam et'
   button.append(title,info,action)
   button.onclick=()=>resumeSolo(file)
   list.append(button)
  }
  try{
   const keys=Object.keys(localStorage).filter(k=>k.startsWith('pitpit:model:'))
   const active='pitpit:model:'+localStorage.getItem('pitpit:active')
   keys.sort((a,b)=>Number(b===active)-Number(a===active)||a.localeCompare(b))
   for(const key of [...keys,'pitpit:v1:auto']){
    try{
     const data=JSON.parse(localStorage.getItem(key))
     if(!Array.isArray(data?.board))continue
     const file=key==='pitpit:v1:auto'?null:key.slice('pitpit:model:'.length)
     if(file==='bogazici.json')continue
     if(file||data.board.length)add(file,file?data.name||file.replace(/\.json$/,''):'Serbest mod',data.board.length)
    }catch{}
   }
  }catch{error(tr('Tarayıcı kayıtlarına erişilemedi.'))}
  el('backEntry').focus()
  modal.scrollTop=0
 }
 el('goHome').onclick=()=>{
  if(room){el('leave').click();return}
  url.searchParams.delete('room')
  location.replace(url.href)
 }
 el('returnGame').onclick=()=>modal.close()
 modal.oncancel=e=>{
  if(incoming||room&&!playing||!inGame&&!el('welcome').hidden)e.preventDefault()
  else if(!room&&!inGame&&el('welcome').hidden){e.preventDefault();entry(false)}
 }
 el('copyLink').onclick=async()=>{
  url.searchParams.set('room',room.code)
  try{await navigator.clipboard.writeText(url.href);error('Davet bağlantısı kopyalandı.')}
  catch{prompt(tr('Davet bağlantısı'),url.href)}
 }
 el('ready').onclick=()=>safe(room.ready(!room.seats.find(p=>p.uid===room.uid)?.ready))
 el('roomModel').onchange=sendSettings
 el('startGame').onclick=()=>{
  if(room.owner!==room.uid||!room.seats.every(p=>p.ready))return
  const model=models.find(m=>m.file===settings.file)
  safe(room.start({...settings,file:encodeModel(settings.file,roomRule),layout:roomLayout(model?scatter(model.pieces,model.size):[])}))
 }
 el('eraseRoom').onclick=async()=>{
  if(!confirm(tr('Oda, yapı ve sohbet kalıcı olarak silinsin mi?')))return
  try{
   await room.erase()
   forget(room.code)
   sessionStorage.removeItem(storage)
   url.searchParams.delete('room')
   location.replace(url.href)
  }catch{error('Oda silinemedi. Odada yalnız olmalısın.')}
 }
 sweep()
 el('leave').onclick=async()=>{
  sessionStorage.removeItem(storage)
  url.searchParams.delete('room')
  try{await Promise.race([room.leave(),new Promise(r=>setTimeout(r,2000))])}finally{location.replace(url.href)}
 }
 try{
  const profile=JSON.parse(localStorage.getItem('pitpit:profile'))
  if(profile){el('nick').value=profile.name;el('avatar').value=profile.color}
  if(invite){
   el('code').value=invite
   el('inviteNote').hidden=false
   el('inviteNote').textContent='Oda daveti'+' · '+invite.slice(0,6)
  }
  const last=localStorage.getItem(lastKey)||sessionStorage.getItem(storage)
  const row=last&&JSON.parse(localStorage.getItem('pitpit:recent:'+last))
  const file=localStorage.getItem('pitpit:active')
  const data=JSON.parse(localStorage.getItem(file?'pitpit:model:'+file:'pitpit:v1:auto'))
  const next=el('continueGame')
  if(row&&!retiredRoom(row)&&row.code===last&&profile){
   el('lastBuild').textContent=row.title+' · '+row.code
   next.hidden=false
   next.onclick=()=>resumeRoom(row)
  }else if(file!=='bogazici.json'&&data?.board&&(file||data.board.length)){
   el('lastBuild').textContent=(file?data.name||file.replace(/\.json$/,''):'Serbest mod')+' · '+data.board.length+' parça'
   next.hidden=false
   next.onclick=()=>resumeSolo(file)
  }
 }catch{}
 if(invite)entry(true,true)
 open()
 return {push:()=>remote?.push()}
}
