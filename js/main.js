import {frameGate} from './performance.js'
import {drawHeld} from './guide.js'
import {thumbnail} from './catalog.js'
import {settings} from './settings.js'
import {prefs} from './preferences.js'
import {sound} from './audio.js'
import {batch,sparkle,twinkle} from './effects.js'
import {lobby} from './lobby.js'
import {share} from './shared.js'
import {setSize,parts} from './rules.js'
import {animateTable,fitBoard,petCat} from './scene.js'
let apiUid,shared,online,networked=false,locked={}
import {puzzle} from './puzzle.js'
import {workshop} from './workshop.js'
import * as T from 'three'
import {camera,controls,scene,renderer,draw,base} from './scene.js'
import {snap,valid,bounds,size,removable} from './rules.js'
import {geometry,paint,position,unit} from './bricks.js'
import {setup,choice,report,toolbar,matchPart} from './ui.js'
import {Build} from './tools.js'
import {bind} from './input.js'

const build=new Build(), meshes=new Map(), ray=new T.Raycaster()
const ghost=new T.Mesh(geometry(choice.type),new T.MeshStandardMaterial({transparent:true,opacity:.64,depthWrite:false}))
ghost.name="Placement preview"
const outline=new T.BoxHelper(base,0x184a42)
outline.material.depthTest=false
outline.renderOrder=3
const lines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x286654}))
scene.add(ghost,outline,lines)
let mode='place',selected,moving,hovered,candidate,ok,armed,guides=true
let anchor={y:0,pointAt:()=>({x:0,z:0})}
const placing=()=>(mode==='place'&&(!game.active||game.held!=null))||!!moving
const prompts={select:'Parça seç',move:'Taşınacak parçayı seç',paint:'Boyanacak parçayı seç',remove:'Sökülecek parçayı seç',copy:'Kopyalanacak parçayı seç',place:'Konum seç'}
let dirty=true
addEventListener("resize",()=>{dirty=true})
// A held piece has no grid coordinates until the pointer reaches a build surface.
const heldMesh=new T.Mesh(ghost.geometry,paint(choice.color))
heldMesh.name='Held piece'
heldMesh.visible=false
scene.add(heldMesh)
const putBack=document.getElementById('putBack')
const heldCard=document.getElementById('heldCard')
let lastIcon='',freePick=false
const lastView=new T.Quaternion()
function showSelection(){
 const active=!!moving||game.held!=null||freePick&&!game.active&&mode==='place'
 if(putBack.hidden===active)putBack.hidden=!active
 const compact=document.body.classList.contains('modelTools')
 heldMesh.visible=!!cursor&&!compact
 if(heldCard.hidden===(compact&&active))heldCard.hidden=!(compact&&active)
 if(!active){lastIcon='';return}
 const p=moving||choice,r=moving?moveAngle:p.r
 const key=[compact,p.type,p.color,r,prefs.symbols].join('/')
 if(compact&&(lastIcon!==key||1-Math.abs(lastView.dot(camera.quaternion))>1e-7)){
  drawHeld(heldCard.querySelector('canvas'),p,r)
  lastView.copy(camera.quaternion)
 }
 if(lastIcon===key)return
 lastIcon=key
 if(compact){
  heldCard.querySelector('span').textContent=game.describe(p)
  heldCard.querySelector('b').textContent=r*90+'°'
 }else putBack.firstElementChild.innerHTML=thumbnail({...p,r})
}
putBack.onclick=()=>{
 if(shared?.busy)return
 if(game.heldFromBasket)return game.returnToBasket()
 cancel(game.active?'place':'select')
}
let cursor
function floatPicked(e){
 hide()
 const touch=e.pointerType==='touch'||!e.detail
 carry({pointerType:touch?'touch':'mouse',
  clientX:touch?innerWidth/2:Math.max(48,Math.min(innerWidth-68,e.clientX)),
  clientY:touch?innerHeight*.5:Math.max(70,Math.min(innerHeight-60,e.clientY))})
}
function carry(e){
 const p=moving||choice
 const {w,d,h}=parts[p.type]
 const pixel=(camera.top-camera.bottom)/(camera.zoom*innerHeight)
 const touch=e.pointerType==='touch'
 const scale=Math.max(1,Math.min(20*pixel,80*pixel/Math.max(w,d)))
 const x=e.clientX+(touch?0:10),y=e.clientY-(touch?54:12)
 heldMesh.geometry=geometry(p.type)
 heldMesh.material=paint(p.color)
 heldMesh.rotation.y=(moving?moveAngle:p.r)*Math.PI/2
 heldMesh.scale.setScalar(scale)
 heldMesh.position.set(2*x/innerWidth-1,1-2*y/innerHeight,-.86).unproject(camera)
 heldMesh.position.y-=h*unit*scale/2
 cursor=e
 dirty=true
}
function hide(){
 cursor=null
 heldMesh.visible=false
 dirty=true
 ghost.visible=lines.visible=false
 armed=hovered=null
}
let justPlaced=null,lifted=0
function landed(p){
 justPlaced=p
 sound('snap',p)
}
function lift(p){
 sound('lift',p)
 lifted=performance.now()
 dirty=true
}
function sync(message){
 if(game.active){game.update();if(!networked)game.save()}else if(!networked)studio.persist()
 online?.push()
 const floating=game.held!=null&&cursor
 hide()
 if(floating)carry(floating)
 const visible=game.current(build.board)
 const live=new Set(visible)
 for(const [p,m] of meshes){
  if(!live.has(p)){
   scene.remove(m)
   meshes.delete(p)
  }
 }
 for(const p of visible){
  if(!meshes.has(p)){
   const m=new T.Mesh(geometry(p.type),paint(p.color))
   m.userData.p=p
   m.castShadow=m.receiveShadow=true
   position(m,p)
   if(!prefs.reduced&&p===justPlaced){
    m.userData.start=performance.now()
    sparkle(p,m)
   }
   scene.add(m)
   meshes.set(p,m)
  }
  meshes.get(p).visible=p!==moving&&game.visible(p)
 }
 justPlaced=null
 batch(meshes)
 outline.visible=!!selected
 if(selected)outline.setFromObject(meshes.get(selected))
 for(const b of document.querySelectorAll('#tools button')){
  if(b.id==='pack'||b===putBack||b.id==='rotate')continue
  if(b.id==='undo'||b.id==='redo')b.disabled=!(b.id==='undo'?build.past:build.future).length
  else b.setAttribute('aria-pressed',b.id==='guide'?guides:b.id===mode)
 }
 report(game.complete?'Model tamamlandı ✨':message||(game.active&&mode==='place'?game.prompt:prompts[mode]))
}
function guide(){
 dirty=true
 lines.visible=ghost.visible&&(guides||game.active)
 if(!lines.visible)return
 const {x,z,X,Z}=bounds(candidate),h=size/2,y=candidate.y*unit+.018
 const points=[]
 for(const edge of [x,X])points.push(new T.Vector3(edge-h,y,-h),new T.Vector3(edge-h,y,h))
 for(const edge of [z,Z])points.push(new T.Vector3(-h,y,edge-h),new T.Vector3(h,y,edge-h))
 lines.geometry.setFromPoints(points)
 lines.geometry.computeBoundingSphere()
 lines.material.color.set(ok?0x286654:0xc53529)
}
function preview(){
 if(game.collecting){hide();return}
 cursor=null
 heldMesh.visible=false
 armed=null
 const board=game.current(moving?build.board.filter(p=>p!==moving):build.board)
 candidate=snap(moving?{...moving,r:moveAngle}:choice,game.active?board.filter(game.visible):board,anchor.y,anchor.pointAt)
 if(game.active&&!moving)candidate.id=game.held
 ghost.geometry=geometry(candidate.type)
 position(ghost,candidate)
 ok=game.canPlace(candidate)&&valid(candidate,board)
 ghost.material.color.set(ok?0x53e592:0xff3434)
 ghost.visible=true
 guide()
 report(ok?'Yerleştirmeye hazır':'Buraya yerleşmez')
}
let moveAngle
function hit(e,drag=false){
 const offset=drag&&e.pointerType==='touch'?54:0
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-(e.clientY-offset)/innerHeight*2},camera)
 return ray.intersectObjects([base,...game.loose,...Array.from(meshes.values()).filter(m=>m.visible)],false)[0]?.object
}
function hover(e,drag=false){
 if(game.carryingStructure){game.moveStructure(e);return}
 const object=hit(e,drag&&placing())
 if(!object||object.userData.slot!=null){
  hide()
  if(placing())carry(e)
  return
 }
 hovered=object.userData.p
 if(!placing())return
 const projected=ray.ray.clone()
 anchor={y:hovered?bounds(hovered).Y:0,pointAt:y=>projected.at((y*unit-projected.origin.y)/projected.direction.y,new T.Vector3())}
 preview()
}
function cancel(next='select',message){
 freePick=false
 shared?.release()
 game.releaseHand(justPlaced)
 moving=selected=null
 mode=next
 sync(message)
}
function history(redo){
 const next=(redo?build.future:build.past).at(-1)
 if(next&&!game.canTravel(next)){report("Dış yapı tamamlandı");return}
 if(game.active&&next&&game.inBasket(next)){report("Önce sepetten çıkar");return}
 if(game.active&&next&&(networked?game.guarded((next.before||next.after)?.id):next.some(p=>game.guarded(p.id)))){
  game.warn();return
 }
 if(build.travel(redo))cancel(mode,redo?'Yinelendi':'Geri alındı')
}
function rotate(){
 if(selected||placing())sound("turn",selected||moving||choice)
 online?.push()
 if(selected){
  const next=build.rotate(selected)
  if(next)selected=next
  sync(next?'Döndürüldü':'Dönüş için yer yok')
 }else if(placing()){
  if(moving)moveAngle=(moveAngle+1)%4
  else choice.r=(choice.r+1)%4
  if(cursor)carry(cursor)
  else if(ghost.visible||!document.body.classList.contains("modelTools"))preview()
  else dirty=true
 }else report('Önce Seç ile işaretle')
}
function act(p){
 if(shared?.busy){report("Hamle kaydediliyor…");return}
 if(p&&!game.canEdit(p)){report("Dış yapı tamamlandı");return}
 if(p&&locked['p'+p.id]){report('Parça başka bir oyuncuda');return}
 if(!p){cancel(mode);return}
 switch(mode){
  case 'select':
   selected=p
   sync('Parça seçildi')
   break
  case 'move':
   if(!removable(p,game.current(build.board))){report('Bu parça destek sağlıyor');return}
   shared?.hold(p.id)
   lift(p)
   moving=p
   moveAngle=p.r
   selected=null
   anchor={y:p.y,pointAt:()=>meshCenter(p)}
   sync('Yeni konumu seç')
   preview()
   break
  case 'copy':
   matchPart(p)
   cancel('place','Kopya hazır')
   freePick=true
   break
  case 'paint':
   if(p.color!==choice.color)build.edit(p,{...p,color:choice.color})
   cancel('paint','Boyandı')
   break
  case 'remove':
   if(build.edit(p,null)){sound('remove',p);cancel('remove','Söküldü')}
   else report('Bu parça destek sağlıyor')
 }
}
function meshCenter(p){
 const a=bounds(p)
 return {x:(a.x+a.X-size)/2,z:(a.z+a.Z-size)/2}
}
function run(id){
 if(shared?.busy)return
 if(game.active&&['paint','copy'].includes(id))return
 if(id==='undo'||id==='redo')return history(id==='redo')
 if(id==='guide'){
  guides=!guides
  document.getElementById(id).setAttribute('aria-pressed',guides)
  guide()
  return
 }
 const p=selected
 cancel(id)
 if(p&&['move','copy','remove','paint'].includes(id))act(p)
}
function release(e,drag,boardDrag){
 if(game.mount(e,drag))return
 if(shared?.busy){report('Hamle kaydediliyor…');return}
 if(!drag){
  const object=hit(e)
  if(game.guarded(object?.userData.slot)){game.warn();return}
  if(!object&&petCat(ray))return
  if(game.active&&!moving&&object?.userData.slot!=null){game.pick(object);if(placing())carry(e);return}
 }
 if(!placing()){
  if(!drag)act(hit(e)?.userData.p)
  return
 }
 if(e.pointerType==='touch'&&!game.active&&mode==='place')freePick=true
 const previous=armed
 hover(e,drag&&!boardDrag)
 if(!ghost.visible||!ok)return
 if(!drag&&e.pointerType==='touch'&&(!previous||['x','z','y'].some(k=>previous[k]!==candidate[k]))){
  armed=candidate
  report('Tekrar dokun ve tak')
  return
 }
 if(build.edit(moving,candidate)){
  landed(candidate)
  if(!game.active&&!networked)studio.remember(candidate)
  cancel(mode,moving?'Taşındı':'Parça takıldı')
 }
 else report('Bu konum uygun değil')
}
const studio=workshop(build,()=>{
 anchor={y:0,pointAt:()=>({x:0,z:0})}
 cancel('place')
},p=>{
 matchPart(p)
 cancel('place')
 freePick=true
 preview()
})
const testing=new URLSearchParams(location.search).get('debug')==='1'
const game=puzzle(build,{
 testing,
 install:marker=>shared.install(marker),
 choice,landed,lift,floatPicked,pack:(id,action)=>shared.pack(id,action),busy:()=>!!shared?.busy,locked:id=>locked['p'+id],take:id=>{shared?.hold(id);online?.push()},refresh:()=>{dirty=true},tell:report,reset:()=>{
  anchor={y:0,pointAt:()=>({x:0,z:0})}
  cancel('place')
 }
})
toolbar(run)
setup(reason=>{
 if(reason==='part')lift(choice)
 if(game.active){if(reason==='home')game.frame();return}
 if(reason==='home'){hide();return}
 if(reason==='color'&&mode==='paint'){report(prompts.paint);return}
 cancel('place')
 freePick=true
 preview()
},rotate)
bind({
 hide,rotate,history,hover,release,cancel:()=>cancel(game.active?'place':'select'),
 rightClick(e){
  if(placing()||selected){
   rotate()
   if(placing())hover(e)
  }
 },
 cameraMoved(){
  if(!placing()){hide();return}
  dirty=true
  armed=null
  if(cursor)carry(cursor)
 },
 leave(e){if(e.pointerType!=='touch'&&!armed&&!(game.held!=null&&cursor))hide()},
 // Lock the gesture to its starting surface until the finger lifts.
 touchStart(e){
  if(game.carryingStructure)return true
  if(!placing()||!(moving||game.held!=null||freePick||armed))return null
  const object=hit(e)
  if(!object||object.userData.slot!=null)return false
  const previous=armed
  hover(e)
  armed=previous
  return true
 },
 canDrag(e){
  const object=hit(e)
  if(game.active&&!moving)return object?.userData.slot!=null&&!game.guarded(object.userData.slot)||game.held!=null||mode==='move'&&object&&object!==base
  return moving||armed||object&&(mode==='place'||mode==='move'&&object!==base)
 },
 begin(e){if(game.carryingStructure)return;const obj=hit(e);if(obj?.userData.slot!=null&&!moving&&(e.pointerType!=='touch'||game.held==null)){game.pick(obj);return}if(mode==='move'&&!moving)act(hit(e)?.userData.p)},
 remove(){
  const p=selected||hovered
  if(p&&!moving){cancel('remove');act(p)}
 }
})
const meter=document.getElementById('fpsMeter')
const rendered=[]
let refreshAt=0
function resetMeter(){
 meter.hidden=!prefs.showFps
 meter.textContent='– FPS'
 rendered.length=0
 refreshAt=performance.now()+1000
}
resetMeter()
settings(key=>{
 if(key==='showFps')resetMeter()
 if(key==='symbols'){
  batch(meshes)
  game.update()
 }
 dirty=true
})
studio.resume()
sync()
if(!build.board.length)preview()
if(testing){
 import('./debug.js?v=151').then(({panel})=>panel(game,build)).catch(error=>{
  report('Test paneli açılamadı.')
  console.error(error)
 })
}else online=lobby({
 chooseModel:game.chooseModel,showRule:game.showRule,setRule:game.setRule,
 resume:file=>game.resume(file),
 tell:report,
 held:()=>moving?{...moving,r:moveAngle}:game.held!=null||(!game.active&&mode==='place')?choice:null,
 snapshot:()=>({rule:game.rule,model:game.model,basket:game.basket,arrangement:game.arrangement,board:build.board,size}),
 play(room,model,layout,freeSize,rule){
  networked=true
  if(game.active)game.exit(true)
  build.board=[];build.past=[];build.future=[]
  if(model)game.start(model,layout,room,rule)
  else{setSize(freeSize);fitBoard();cancel('place')}
  shared=share(build,room,model?.pieces,{
   closesStage:game.closesStage,
   tell:report,cancel:message=>cancel('place',message),
   refresh(){
    if(moving&&!build.board.includes(moving)||selected&&!build.board.includes(selected)||game.held!=null&&build.board.some(p=>p.id===game.held))cancel('place')
    else sync()
    game.advanceStack()
   }
  })
  apiUid=room.uid
 },
 board:v=>shared.receive(v),
 locks:v=>{
  game.locks(v)
  locked=Object.fromEntries(Object.entries(v).filter(([,uid])=>uid!==apiUid))
  game.update()
 }
})

const due=frameGate()
const coarse=matchMedia('(pointer:coarse)')
let activeUntil=0
let cameraMoved=false
controls.addEventListener("change",()=>{cameraMoved=true;interact();dirty=true})
function interact(){activeUntil=performance.now()+320}
for(const event of ['pointerdown','pointermove','wheel','keydown']){
 renderer.domElement.ownerDocument.addEventListener(event,interact,{passive:true,capture:true})
}
document.addEventListener('visibilitychange',()=>{
 resetMeter()
 due(0,false,false,prefs.quality,true)
 dirty=true
})
renderer.setAnimationLoop(now=>{
 if(prefs.showFps&&now>=refreshAt){
  while(rendered.length&&rendered[0]<now-1000)rendered.shift()
  meter.textContent=rendered.length+' FPS'
  refreshAt=now+250
 }
 if(!due(now,coarse.matches,now<activeUntil,prefs.quality,document.hidden,cameraMoved))return
 cameraMoved=false
 if(game.tick(now))dirty=true
 if(!animateTable(now,dirty)&&!dirty)return
 showSelection()
 dirty=twinkle()
 if(ghost.visible&&candidate){
  position(ghost,candidate)
  const t=(performance.now()-lifted)/240
  if(t<1&&!prefs.reduced){ghost.position.y+=Math.sin(Math.PI*t)*.26;dirty=true}
 }
 let settled=false
 for(const [p,m] of meshes){
  if(m.userData.start===undefined)continue
  const t=prefs.reduced?1:Math.min(1,(performance.now()-m.userData.start)/240)
  m.position.y=p.y*unit+.36*(1-t)**4
  m.scale.y=1-.06*Math.sin(Math.PI*t)**4
  if(t===1){delete m.userData.start;settled=true}
  else dirty=true
 }
 if(settled)batch(meshes)
 draw()
 if(prefs.showFps)rendered.push(now)
})
