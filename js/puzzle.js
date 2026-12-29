import {gallery} from './gallery.js'
import {cabin} from './cabin.js'
import {cruise} from './cruise.js'
import {hotel} from './hotel.js'
import {tower} from './tower.js'
import {valley} from './valley.js'
import {port} from './port.js'
import {flight} from './flight.js'
import {ocean} from './ocean.js'
import {tree} from './tree.js'
import {alps} from './alps.js'
import {marble} from './marble.js'
import {sky} from './sky.js'
import {factory} from './factory.js'
import {park} from './park.js'
import {train} from './train.js'
import {windmill} from './windmill.js'
import {chooseRule,control,preference,rememberRule} from './placement.js'
import {basketUI} from './basket.js'
import {catPlay} from './cat-play.js'
import {label,mark} from './effects.js'
import {colorName} from './colors.js'
import {prefs} from './preferences.js'
import * as T from 'three'
import {renderer,friends,scene,camera,controls,home,fitBoard,modelTable} from './scene.js'
import {size,setSize,parts,valid,bounds} from './rules.js'
import {geometry,paint,position,modelParts,partName} from './bricks.js'
import {check,matches,same,scatter,arrangement,library,savedPieces} from './models.js'
import {mini,celebrate,unlock} from './guide.js'
const el=id=>document.getElementById(id)
export function puzzle(build,api){
 let mill
 const active=id=>!mill||mill.active(id)
 const current=board=>mill?board.filter(p=>active(p.id)&&!mill.assembling&&!mill.retired?.(p)):board
 function clearBase(p){
  const {x,z,X,Z}=bounds(p)
  if(model.living==='clock')return x>=19||X<=5||z>=14
  if(model.living==='wheel')return !(x<21&&X>3&&z<10&&Z>6)&&!(Z>10&&z<15&&bounds(p).Y>7)
  for(let i=x;i<X;i++)for(let j=z;j<Z;j++)if(Math.hypot(i-11.5,j-8.5)<=6.2)return false
  return true
 }
 function install(p){
  if(api.busy()||api.locked(p.id)||!active(p.id))return
  if(build.edit(null,p)){api.landed(p);api.reset()}
 }
 let rule='relaxed'
 const playRule=control('playRule',async value=>{
  if(!session){
   setRule(value)
   rememberRule(value,el('rememberInGame').checked)
   return
  }
  if(session.uid!==session.owner)return
  try{await session.setRule(value)}
  catch{playRule.show(rule,true,true);el('ruleError').textContent='Oyun sırasında değiştirmek için Firebase kurallarını güncelleyin.'}
 })
 function showRule(){
  if(!model)return
  playRule.show(rule,!session||session.uid===session.owner,!!session)
  el('rememberPlay').hidden=!!session
 }
 function setRule(value){
  if(!model)return
  rule=value
  showRule()
  if(!session){savedBoard=null;save()}
 }
 el('rememberInGame').onchange=e=>rememberRule(rule,e.target.checked)
 let savedBoard,free,model,pieces=[],loose=[],targets=[],layer=-1,firstMissing,levels=[],showMini,goal,source,completed=false,stop
 let inside=false,unlocked=false,stage=[],shell=[],furniture=[],shellCells=new Map()
 const cell=p=>p.x+','+p.y+','+p.z
 const exterior=p=>!!model?.shellCount&&shellCells.has(cell(p))&&matches(p,shellCells.get(cell(p)))
 const door=el('door')
 function stageGuide(){
  stage=mill?.stage||(unlocked?furniture:shell)
  levels=[...new Set(stage.map(p=>p.y))].sort((a,b)=>a-b)
  firstMissing=undefined
  goal=source=null
  showMini=mini(stage)
 }
 function setView(value){
  inside=value
  document.body.classList.toggle('indoors',inside)
  goal=source=null
  firstMissing=undefined
  el('tidy').hidden=inside
  el('all').hidden=inside
 }
 door.onclick=()=>{
  if(!unlocked||api.busy())return
  if(game.held!=null){api.tell('Önce sepete ekle veya bırak');return}
  setView(!inside)
  api.reset()
  if(compact.matches)fold(true)
  frame()
 }
 let visit,borrowed=null,extent
 let basket=[],session,mask=''
 // Only the piece in hand is reserved. Read the shared stock on each update.
 // Firebase reports the basket removal before the hand takes ownership.
 let taking=null
 let stack=null,heldFromBasket=false
 const badge=el('stackCount')
 function available(){
  return basket.filter(id=>id!==game.held&&active(id)&&same(stack.piece,pieces[id])&&!api.locked(id))
 }
 function releaseHand(placed){
  if(stack&&game.held!=null&&placed?.id===game.held){
   stack.waiting=game.held
   stack.r=placed.r
   if(!session)queueMicrotask(advanceStack)
  }else stack=null
  heldFromBasket=false
  game.held=null
  badge.hidden=true
 }
 async function advanceStack(){
  if(stack?.waiting==null||api.busy())return
  const group=stack
  if(completed||unlocked&&!inside||!build.board.some(p=>p.id===group.waiting)){
   stack=null
   return
  }
  group.waiting=null
  for(const id of available()){
   if(group!==stack)return
   if(await basketAction('take',id,null,group))return
  }
  if(stack===group)stack=null
 }
 async function basketAction(action,id,e,group){
  if(api.busy())return false
  if(unlocked&&!inside&&action==='take'){
   el('basketHelp').textContent='Yerleştirmek için içeri gir'
   return false
  }
  const add=action==='add'
  if(add)id=game.held
  if(id==null||!active(id)||mill?.assembling||!pieces[id]||basket.includes(id)===add||guarded(id)||api.locked(id))return false
  if(add&&basket.length>=30){api.tell('Sepet dolu');return false}
  // Return a borrowed piece before giving up its lock or starting another stack.
  if(!add&&!group&&heldFromBasket){
   if(basket.length>=30){
    el('basketHelp').textContent='Sepet dolu'
    return false
   }
   if(!await basketAction('add'))return false
   return basketAction(action,id,e)
  }
  if(!add&&!group)api.reset()
  const original=pieces
  if(session){
   const transfer=action==='take'?{id,pieces}:null
   if(transfer)taking=transfer
   try{await api.pack(id,action)}catch(e){
    if(transfer&&taking===transfer){
     taking=null
     if(original===pieces)update()
    }
    if(group&&e.message==='changed')return false
    if(group)stack=null
    if(add&&(!heldFromBasket||e.message==="changed"))api.reset()
    const message=e.message==='full'?'Sepet dolu':e.message==='changed'?'Parça artık burada değil':e.message==='offline'?'Bağlantı yok':'Sepet güncellenemedi. Firebase kurallarını kontrol edin.'
    api.tell(message)
    el('basketHelp').textContent=message
    return false
   }
   if(taking===transfer)taking=null
  }else{
   basket=add?[...basket,id]:basket.filter(n=>n!==id)
   savedBoard=null
   save()
  }
  if(add&&unlocked)goal=source=null
  if(original!==pieces)return false
  if(group&&stack!==group){update();return false}
  if(action==='take'){
   stack=group||{piece:pieces[id]}
   pick(loose[id],true,group?.r)
   if(compact.matches)fold(true)
   if(e)api.floatPicked(e)
  }else api.reset()
  return true
 }
 const displayBasket=basketUI(describe,basketAction,api.locked)
 const notice='Önce kediyi sev'
 const guarded=id=>id!=null&&id===borrowed
 function warn(){
  api.tell(notice)
  if(goal)el('instruction').textContent=notice
 }
 function watchCat(room){
  visit=catPlay(room,id=>{
   if(id!=null&&!loose[id])return
   if(id==null&&game.held==null)api.tell('Masadan parça al')
   borrowed=id
   const part=id==null?null:parts[pieces[id].type]
   friends.borrow(loose[id],part?.w,part?.d)
   update()
  })
  friends.connect({
   pet:visit.pet,
   wake(point,scale){
    if(model?.living==='flight'||api.busy()||completed||borrowed!=null)return
    const available=loose.filter(m=>m.visible&&!api.locked(m.userData.slot)&&m.userData.slot!==game.held)
    if(!available.length)return
    const distance=m=>m.position.distanceToSquared(point)
    const nearest=available.reduce((a,b)=>distance(a)<distance(b)?a:b)
    const chosen=distance(nearest)<(4*scale)**2?nearest:available[Math.floor(Math.random()*available.length)]
    visit.wake(chosen.userData.slot)
   }
  })
 }
 const ghostMaterials=new Map()
 function ghostPaint(color){
  if(!ghostMaterials.has(color)){
   const material=paint(color).clone()
   material.transparent=true
   material.opacity=.52
   material.depthWrite=false
   ghostMaterials.set(color,material)
  }
  return ghostMaterials.get(color)
 }
 const highlight=new T.MeshBasicMaterial({color:0xffdf47,transparent:true,opacity:.82,depthTest:false,depthWrite:false})
 const lit=new T.MeshStandardMaterial({color:0xffed68,emissive:0xffb811,emissiveIntensity:.7})
 const key=()=> 'pitpit:model:'+model.file
 const found=p=>build.board.some(q=>(!mill||pieces[q.id]?.phase===p.phase)&&matches(q,p))
 const compact=matchMedia('(max-width:900px),(max-height:660px),(pointer:coarse)')
 const guide=el('guideBox'),bar=el('fold').parentElement
 function fold(closed){
  guide.classList.toggle('fold',closed)
  el('fold').setAttribute('aria-expanded',String(!closed))
  guide.scrollTop=0
 }
 function layoutGuide(){
  const mobile=model&&compact.matches
  const parent=mobile?document.querySelector('footer'):guide
  parent.prepend(bar)
  if(mobile)el('meter').before(el('progress'))
  else el('fold').after(el('progress'))
  document.body.classList.toggle('modelTools',!!mobile)
  if(stack)(mobile?el("heldCard"):el("putBack")).append(badge)
  if(mobile){
   el('tools').prepend(el('putBack'),el('rotate'),el('pack'))
  }else{
   el('info').before(el('putBack'))
   el('colors').before(el('rotate'),el('pack'))
  }
  api.refresh()
  fold(!!mobile)
 }
 compact.addEventListener('change',layoutGuide)
 let lastFit=0
 function fitZoom(){
  if(inside)return Math.min((camera.top-camera.bottom)*.67,(camera.right-camera.left)*.87)/size
  return Math.min((camera.top-camera.bottom)*.68,(camera.right-camera.left)*.84)/(2*extent)
 }
 addEventListener('resize',()=>{
  if(!model||!loose.length||completed)return
  const fitted=camera.zoom===lastFit
  lastFit=fitZoom()
  if(fitted){
   camera.zoom=lastFit
   camera.updateProjectionMatrix()
  }
 })
 function frame(){
  mill?.resetWatch?.()
  stop?.()
  if(loose.length)extent=Math.max(size*.72,...loose.filter(m=>m.visible).map(m=>Math.hypot(m.position.x,m.position.z)))+2
  if(mill?.pending||mill?.assembling||model?.living==='clock'&&mill?.phase===4&&!loose.some(m=>m.visible)){mill.focus();return}
  home()
  if(inside){
   camera.position.set(0,36,14).setLength(camera.position.length())
   controls.update()
  }
  camera.zoom=lastFit=fitZoom()
  camera.updateProjectionMatrix()
  api.refresh()
 }
 function clear(){
  mill?.dispose()
  mill=null
  build.scope=null
  document.body.classList.remove('assembling','trainGame')
  el('playRule').hidden=el('rememberPlay').hidden=true
  el('ruleError').textContent=''
  setView(false)
  door.hidden=true
  el('phase').hidden=true
  unlocked=false
  stage=shell=furniture=[]
  shellCells.clear()
  basket=[]
  session=null
  mask=''
  el('pack').hidden=true
  el('basketDialog').close()
  visit?.close()
  visit=null
  borrowed=null
  friends.connect(null)
  stop?.()
  stop=null
  for(const m of [...loose,...targets])scene.remove(m)
  loose=[];targets=[];pieces=[]
  savedBoard=null
  completed=false
  goal=source=null
  layer=-1
  firstMissing=undefined
  releaseHand()
 }
 function exit(keepSave=false){
  clear()
  modelParts()
  model=null
  layoutGuide()
  document.body.classList.remove('puzzle')
  modelTable(false)
  setSize(free.size)
  Object.assign(build,free.build)
  Object.assign(api.choice,free.choice)
  fitBoard()
  if(!keepSave)try{localStorage.removeItem('pitpit:active')}catch{}
  api.reset()
 }
 function start(data,layout,room,selectedRule){
  if(!model)free={size,build:{board:build.board,past:build.past,future:build.future},choice:{...api.choice}}
  const old=size
  let slots,mounted
  try{
   setSize(data.size)
   check(data)
   slots=layout||scatter(data.pieces)
   if(slots.length!==data.pieces.length||!slots.every(s=>s&&Number.isFinite(s.x)&&Number.isFinite(s.z)&&Number.isInteger(s.r)))throw Error('Geçersiz dağılım')
  }catch(e){setSize(old);throw e}
  clear()
  modelParts(data.styles)
  document.body.classList.toggle('trainGame',data.living==='train')
  model=data
  pieces=data.pieces
  session=room
  rule=selectedRule||(data.shellCount?'relaxed':'classic')
  el('rememberInGame').checked=!!preference()
  build.board=[];build.past=[];build.future=[]
  try{
   const saved=!layout&&JSON.parse(localStorage.getItem(key()))
   if(saved){
    if(!selectedRule&&saved.rule)rule=saved.rule
    if(saved.signature===JSON.stringify(pieces)&&saved.mask?.length===Math.ceil(pieces.length/4)&&/^[0-9a-f]+$/.test(saved.mask)){
     mask=saved.mask
     slots=scatter(pieces,size,mask)
    }
    const board=savedPieces(data,saved)
    if(board.length)mounted=saved.mounted
    const ids=new Set()
    if(board.every(p=>Number.isInteger(p.id)&&pieces[p.id]&&same(p,pieces[p.id])&&!ids.has(p.id)&&ids.add(p.id)))build.board=board
    if(Array.isArray(saved.basket)&&saved.signature===JSON.stringify(pieces))
     basket=[...new Set(saved.basket.filter(i=>Number.isInteger(i)&&pieces[i]&&!ids.has(i)))].slice(0,30)
   }
  }catch{}
  showRule()
  document.body.classList.add('puzzle')
  el('modelMenu').close()
  el('catalog').hidden=true
  el('tips').hidden=true
  layoutGuide()
  renderer.shadowMap.needsUpdate=true
  modelTable(true,slots)
  fitBoard()
  shell=model.shellCount?pieces.slice(0,model.shellCount):pieces
  furniture=pieces.slice(shell.length)
  shellCells=new Map(shell.map(p=>[cell(p),p]))
  if(['windmill','wheel','clock','train','park','factory','sky','marble','alps','tree','aquarium','flight','port','valley','tower','hotel','cruise','cabin','paris','ame','kakao','wizard'].includes(model.living)){
   mill=model.living==='wizard'?cabin(pieces,api.refresh,'wizard',model.assemblies):model.living==='kakao'?cabin(pieces,api.refresh,'kakao'):model.living==='ame'?cabin(pieces,api.refresh,'ame'):model.living==='paris'?cabin(pieces,api.refresh,true):model.living==='cabin'?cabin(pieces,api.refresh):model.living==='cruise'?cruise(pieces,api.refresh):model.living==='hotel'?hotel(pieces,api.refresh):model.living==='tower'?tower(pieces,api.refresh):model.living==='valley'?valley(pieces,api.refresh):model.living==='port'?port(pieces,api.refresh):model.living==='flight'?flight(pieces,api.refresh):model.living==='aquarium'?ocean(pieces):model.living==='tree'?tree(pieces):model.living==='alps'?alps(pieces):model.living==='marble'?marble(pieces):model.living==='sky'?sky(pieces):model.living==='factory'?factory(pieces):model.living==='park'?park(pieces):model.living==='train'?train(pieces,install,api.refresh,()=>stop?.()):windmill(pieces,install,api.refresh,model.living)
   build.scope=(board,p)=>board.filter(q=>pieces[q.id]?.phase===pieces[p.id]?.phase)
   mini(pieces.filter(p=>p.phase===1))
   mill.manual?.(mounted,room,marker=>{
    if(room)return api.install(marker)
    savedBoard=null
    api.reset()
   })
   mill.setup()
  }else stageGuide()
  for(const [id,p] of pieces.entries()){
   const m=new T.Mesh(geometry(p.type),paint(p.color)),s=slots[id]
   m.position.set(s.x,-.54,s.z)
   m.rotation.y=s.r*Math.PI/2
   m.userData.slot=id
   m.userData.piece=p
   m.castShadow=true
   loose.push(m)
   const g=new T.Mesh(geometry(p.type),ghostPaint(p.color))
   position(g,p)
   targets.push(g)
   scene.add(g,m)
  }
  extent=Math.max(...slots.map(s=>Math.hypot(s.x,s.z)))+2
  room?.watchBasket(ids=>{
   if(session!==room)return
   basket=ids.filter(i=>pieces[i])
   if(!api.busy()&&basket.includes(game.held))api.reset()
   else update()
  })
  if(!api.testing)watchCat(room)
  room?.watchArrangement(value=>{
   if(session===room&&value!==mask)rearrange(value)
  })
  el('ghostModel').checked=true
  completed=build.board.length===pieces.length&&pieces.every(found)
  frame()
  api.reset()
 }
 function save(){
  if(api.testing||savedBoard===build.board)return
  try{
   localStorage.setItem(key(),JSON.stringify({mounted:mill?.mounted,rule,name:model.name,signature:JSON.stringify(pieces),mask,basket,board:build.board}))
   localStorage.setItem('pitpit:active',model.file)
   savedBoard=build.board
  }catch{el('instruction').textContent='Model kaydedilemedi.'}
 }
 function update(){
  if(!model)return
  const used=new Set(build.board.map(p=>p.id))
  for(const id of basket)used.add(id)
  if(taking?.pieces===pieces)used.add(taking.id)
  const address=(p,phase)=>mill?phase+'/'+cell(p):cell(p)
  const placed=new Map(build.board.map(p=>[address(p,pieces[p.id]?.phase),p]))
  const placedAt=p=>placed.get(address(p,p.phase))
  const missing=new Set(pieces.filter(p=>{
   const q=placedAt(p)
   return !q||!matches(p,q)
  }))
  if(mill){
   if(mill.change(missing,placedAt)){
    stageGuide()
    build.past=[];build.future=[]
    const assembling=mill.assembling===true
    document.body.classList.toggle('assembling',assembling)
    el('phase').hidden=false
    el('phase').textContent=mill.label||['','1/4 · Gövde',model.living==='clock'?'2/4 · Kadran':model.living==='wheel'?'2/4 · Çark':'2/4 · Pervane','3/4 · Birleştirme',model.living==='clock'?'4/4 · Meydan':model.living==='wheel'?'4/4 · Park':'4/4 · Bahçe'][mill.phase]
    el('tidy').hidden=assembling
    el('all').hidden=assembling
    el('basketDialog').close()
    if(compact.matches)fold(true)
    for(const [id,m] of loose.entries())m.visible=active(id)&&!used.has(id)&&!mill.assembling
    frame()
   }
  }
  if(model.shellCount){
   const ready=shell.every(p=>!missing.has(p))
   if(ready!==unlocked){
    unlocked=ready
    if(!ready)setView(false)
    stageGuide()
   }
   door.hidden=!ready
   door.textContent=inside?'Dışarı çık':'İçeri gir'
   el('phase').hidden=false
   el('phase').textContent=!ready?'Dış yapı':inside?'İç mekân':'İç mekân için sepete topla'
  }
  const done=pieces.length-missing.size
  const heights=new Set(stage.filter(p=>missing.has(p)).map(p=>p.y))
  const nextLayer=levels.findIndex(y=>heights.has(y))
  // Keep manual browsing until a layer is completed or reopened.
  if(firstMissing!==nextLayer){
   firstMissing=layer=nextLayer
   mill?.followLayer?.(levels[layer])
   showMini(layer<0?Infinity:levels[layer])
   if(goal&&goal.y!==levels[layer])goal=source=null
  }
  if(goal&&!missing.has(goal))goal=source=null
  if(goal&&!inside){
   const candidates=loose.filter(m=>active(m.userData.slot)&&!used.has(m.userData.slot)&&same(goal,pieces[m.userData.slot]))
   source=candidates.find(m=>!guarded(m.userData.slot)&&!api.locked(m.userData.slot))||candidates.find(m=>guarded(m.userData.slot))
  }
  const complete=done===pieces.length&&!mill?.pending
  el('progress').textContent=(mill?el('phase').textContent:model.name)+' · %'+Math.floor(done*100/pieces.length)
  const percent=Math.floor(done*100/pieces.length)
  const indicator=el('mobilePercent')
  indicator.textContent='%'+percent
  indicator.title=el('progress').textContent
  indicator.style.setProperty('--done',percent+'%')
  el('meter').max=pieces.length
  el('meter').value=done
  const y=levels[layer]
  const group=layer<0?stage:stage.filter(p=>p.y===y)
  badge.hidden=!stack||game.held==null
  if(!badge.hidden){
   const parent=document.body.classList.contains('modelTools')?el('heldCard'):el('putBack')
   if(badge.parentNode!==parent)parent.append(badge)
   badge.textContent=(1+available().length)+'×'
  }
  const strip=el('layerStrip')
  const layerKey=model.name+'|'+el('phase').textContent+'|'+layer
  if(strip.dataset.layer!==layerKey){
   strip.dataset.layer=layerKey
   strip.scrollLeft=0
  }
  displayBasket(pieces,mill?basket.filter(active):basket,group.filter(p=>missing.has(p)),heldFromBasket?null:game.held)
  el('step').textContent=layer<0?'Tüm model':'Kat '+(layer+1)+' / '+levels.length
  el('instruction').textContent=complete?'Tamamlandı ✨':group.filter(p=>!missing.has(p)).length+' / '+group.length+' parça'
  const next=goal&&goal.y===y?goal:group.find(p=>missing.has(p))
  el('detail').textContent=next?describe(next)+' · '+(next.r*90)+'°':'Katman tamam'
  el('detail').style.borderLeftColor=next?.color||'transparent'
  for(const [id,m] of loose.entries()){
   const p=pieces[id],g=targets[id]
   label(m,p)
   label(g,p)
   const wasVisible=m.visible
   m.visible=active(id)&&!mill?.assembling&&!inside&&!used.has(id)&&id!==game.held&&(guarded(id)||!api.locked(id))
   if(wasVisible!==m.visible)renderer.shadowMap.needsUpdate=true
   m.material=m===source&&!guarded(id)?lit:paint(p.color)
   g.visible=active(id)&&!mill?.assembling&&(!unlocked||inside)&&missing.has(p)&&(unlocked||id<shell.length)&&(p===goal||el('ghostModel').checked&&(layer<0||p.y===y))
   g.material=p===goal?highlight:ghostPaint(p.color)
   g.renderOrder=p===goal?4:0
  }
  el('hint').disabled=complete||!!mill?.assembling
  el('assist').hidden=!goal
  if(inside&&goal&&(game.held==null||!same(pieces[game.held],goal)))el('assist').hidden=true
  el('assist').textContent=goal&&game.held!=null&&same(pieces[game.held],goal)?'Hedefe tak':source?'Vurgulananı al':'Yerini düzelt'
  if(unlocked&&!inside)el('assist').textContent=game.held!=null?'Sepete ekle':source?'Vurgulananı al':'İçeri gir'
  if(guarded(source?.userData.slot))el('assist').textContent=notice
  if(complete&&!completed)stop=celebrate(inside?stage:pieces,api.refresh,model.living)
  if(!complete&&completed)stop?.()
  completed=complete
  api.refresh()
 }
 function describe(p){
  const {w,d}=parts[p.type],kind=partName(p.type)
  const name=colorName(p.color)
  return (prefs.symbols?mark(p.color)+' ':'')+name+' · '+kind+' '+d+' × '+w
 }
 function pick(m,fromBasket=false,rotation){
  if(api.busy()){api.tell("Hamle kaydediliyor…");return}
  if(!m||!active(m.userData.slot)||mill?.assembling||m.userData.slot==null||!fromBasket&&!m.visible)return
  unlock()
  const id=m.userData.slot
  if(guarded(id)){warn();return}
  if(!fromBasket)api.reset()
  game.held=id
  heldFromBasket=fromBasket
  api.take(id)
  const p=pieces[id]
  api.lift(p)
  Object.assign(api.choice,{type:p.type,color:p.color,r:rotation??Math.round(m.rotation.y/(Math.PI/2))})
  update()
  api.tell(describe(p)+' alındı')
 }
 function step(i){
  layer=i
  showMini(layer<0?Infinity:levels[layer])
  update()
 }
 el('prev').onclick=()=>step(layer===-1?levels.length-1:layer-1)
 el('next').onclick=()=>step(layer===levels.length-1?-1:layer+1)
 el('ghostModel').onchange=update
 el('hint').onclick=()=>{
  unlock()
  const need=stage.filter(p=>!found(p)&&(rule==='classic'||p.y===levels[firstMissing]))
  goal=need.find(p=>p.y===levels[firstMissing]&&game.held!=null&&same(p,pieces[game.held]))||need.find(p=>valid(p,current(build.board)))||need[0]
  if(!goal)return
  if(unlocked&&game.held==null){
   const current=need.filter(p=>p.y===levels[firstMissing])
   const supply=basket.map(i=>pieces[i])
   const toCollect=current.filter(p=>{
    const i=supply.findIndex(q=>same(p,q))
    if(i<0)return true
    supply.splice(i,1)
    return false
   })
   if(inside)goal=current.find(p=>basket.some(i=>same(p,pieces[i])))||goal
   else if(toCollect.length)goal=toCollect[0]
   else{goal=source=null;update();api.tell('Yerleştirmek için içeri gir');return}
  }
  step(levels.indexOf(goal.y))
  frame()
  if(inside){
   if(game.held!=null&&same(pieces[game.held],goal))return
   if(basket.some(i=>same(pieces[i],goal)))el('basketButton').click()
   else api.tell('Dışarıdan parça getir')
   return
  }
  if(guarded(source?.userData.slot)){warn();return}
  if(unlocked&&!source){api.tell('Yerleştirmek için içeri gir');return}
  if(!source&&basket.some(i=>same(pieces[i],goal))){el('basketButton').click();return}
  api.tell(source?'Sarı parça ve hedef':'Yanlış parçayı taşı')
 }
 el('assist').onclick=()=>{
  if(!goal)return
  if(unlocked&&!inside){
   if(game.held!=null)el('pack').click()
   else if(source)pick(source)
   else door.click()
   return
  }
  if(game.held==null||!same(pieces[game.held],goal)){
   if(source)pick(source)
   else api.tell('Bu türün hepsi tahtada')
   return
  }
  if(!matches({...goal,r:api.choice.r},goal)){api.tell('Parçayı döndür');return}
  const placed={...goal,id:game.held}
  if(game.canPlace(placed)&&build.edit(null,placed)){api.landed(placed);api.reset()}
  else api.tell('Hedefi boşalt')
 }
 function rearrange(value){
  if(value&&value.length!==Math.ceil(pieces.length/4))return
  const slots=scatter(pieces,size,value)
  mask=value
  if(borrowed!=null)friends.borrow(null)
  for(const [id,m] of loose.entries()){
   const s=slots[id]
   m.position.set(s.x,-.54,s.z)
   m.rotation.y=s.r*Math.PI/2
   m.updateMatrixWorld()
  }
  if(borrowed!=null){
   const p=parts[pieces[borrowed].type]
   friends.borrow(loose[borrowed],p.w,p.d)
  }
  renderer.shadowMap.needsUpdate=true
  modelTable(true,slots)
  api.refresh()
 }
 el('tidy').onclick=async()=>{
  if(api.busy())return
  const ids=game.loose.map(m=>m.userData.slot).filter(i=>!guarded(i))
  if(!ids.length){api.tell('Masada boş parça yok');return}
  const value=arrangement(pieces,ids)
  el('tidy').disabled=true
  try{
   if(session)await session.arrange(value)
   else{rearrange(value);savedBoard=null;save()}
   if(compact.matches)fold(true)
   api.tell('Parçalar toplandı')
  }catch{api.tell('Masa düzenlenemedi. Firebase kurallarını kontrol edin.')}
  finally{el('tidy').disabled=false}
 }
 el('all').onclick=()=>{frame();if(compact.matches)fold(true)}
 el('fold').onclick=()=>fold(!guide.classList.contains('fold'))

 el('closeModels').onclick=()=>el('modelMenu').close()
 let items
 let menuId=0
 async function menu(resume,onPicked){
  const id=++menuId
  const list=el('modelList')
  if(!resume){
   el('modelMenu').showModal()
   el('freeMode').hidden=!model
   el('freeMode').textContent='Serbest moda dön'
   el('freeMode').onclick=()=>{el('modelMenu').close();exit()}
   el('galleryTools').hidden=true
   list.textContent='Modeller yükleniyor…'
  }
  try{
   items??=await library()
   if(id!==menuId)return
   if(resume){
    const item=items.find(m=>m.file===resume)
    if(!item)throw Error()
    start(item)
    return
   }
   if(!el('modelMenu').open)return
   gallery(items,m=>chooseRule(m,selected=>{
    unlock()
    try{start(m,null,null,selected);onPicked?.()}catch(e){list.textContent=e.message}
   }),{current:model?.file})
  }catch{if(resume){api.tell('Model açılamadı');return false}else list.textContent='Modeller açılamadı. Bağlantıyı kontrol edin.'}
 }
 el('models').onclick=()=>menu()
 const game={
  closesStage(board,after){
   if(!mill?.manual||!after)return false
   const phase=pieces[after.id].phase
   const placed=new Map()
   for(const p of board)if(pieces[p.id].phase===phase)placed.set(cell(p),p)
   return pieces.every(p=>p.phase!==phase||placed.has(cell(p))&&matches(p,placed.get(cell(p))))
  },
  testState(snapshot){
   if(!api.testing||session||!model)return
   if(snapshot.board){
    stop?.();stop=null
    mill?.checkpoint?.()
    build.board=snapshot.board
    build.past=[];build.future=[]
    completed=false
    goal=source=null
    firstMissing=undefined
    if(inside)setView(false)
   }
   basket=snapshot.basket||[]
   api.reset()
   if(snapshot.inside&&unlocked&&!inside){setView(true);api.reset()}
   if(snapshot.last!=null&&active(snapshot.last)&&!mill?.assembling){
    const id=snapshot.last
    pick(loose[id],false,pieces[id].r)
    goal=pieces[snapshot.target??id]
    step(levels.indexOf(goal.y))
   }
   if(snapshot.board)frame()
  },
  current,tick:now=>mill?.tick(now),get carryingStructure(){return mill?.carrying},moveStructure:e=>mill?.move?.(e),mount:(e,drag)=>mill?.mount?.(e,drag),
  get heldFromBasket(){return heldFromBasket},returnToBasket:()=>basketAction("add"),
  releaseHand,advanceStack,showRule,setRule,get rule(){return rule},
  chooseModel:onPicked=>menu(null,onPicked),
  visible:p=>!mill?.moving?.(p)&&(!inside||p.y===0||!exterior(p)),
  canEdit:p=>!unlocked||inside&&!exterior(p),
  canPlace:p=>!model||active(p.id)&&!mill?.assembling&&(mill?.clear?mill.clear(p):!mill||mill.phase!==4||clearBase(p))&&((!unlocked||inside)&&(rule==='classic'||stage.some(q=>q.y===levels[firstMissing]&&matches(p,q)))),
  canTravel(next){
   if(mill){
    if(mill.assembling)return false
    if(!Array.isArray(next))return active((next.before||next.after).id)
    return next.filter(p=>!active(p.id)).length===build.board.filter(p=>!active(p.id)).length
   }
   if(!unlocked)return true
   if(!inside)return false
   if(!Array.isArray(next))return !exterior(next.before||next.after)
   return next.filter(exterior).length===shell.length
  },
  get prompt(){return inside?'Sepetten parça al':unlocked?'İç mekân için sepete topla':'Masadan parça al'},
  get collecting(){return unlocked&&!inside},
  get arrangement(){return mask},
  get basket(){return basket},
  inBasket:next=>Array.isArray(next)?next.some(p=>basket.includes(p.id)):basket.includes((next.before||next.after)?.id),
  get model(){return model},get active(){return !!model},get complete(){return !!model&&completed},held:null,
  describe,guarded,warn,locks:data=>visit?.locks(data),
  get loose(){return loose.filter(m=>m.visible)},
  pick,update,save,frame,start,exit,
  resume(file){try{const name=file||localStorage.getItem('pitpit:active');if(name)return menu(name)}catch{}}
 }
 return game
}
