import {assembly} from './assembly.js'
import {animateWizard} from './wizard.js'
import {animateCandy} from './chocolate.js'
import * as T from 'three'
import {scene,friends,camera,controls,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const chaletTitles=["Taş şömine", "Plak ve kitaplık", "Kahve ve mutfak", "Ekose yatak odası", "Ressamın atölyesi", "Çatı katı banyosu", "Kiremit çatı", "Bakır alınlık", "Orman çatısı", "Sallanan koltuk", "Veranda merdiveni", "Kahvaltı köşesi", "Cam sera", "Taş patika", "Nilüfer göleti", "Klasik otomobil", "Kamp ateşi", "Sebze bahçesi", "Akçaağaç", "Altın kayın", "Dağ çamı", "Kızıl meşe", "Odunluk", "Taş fırın", "Elma tezgâhı", "Bahçe çardağı", "Baca ve uyuyan kedi", "Dere kıyısı", "Ahşap köprü", "Kabak bostanı"]
// Origin of each assembly in stud coordinates and plate heights.
const chaletOrigins=[[-30, 0, -23], [-10, 0, -23], [10, 0, -23], [-30, 39, -23], [-10, 39, -23], [10, 39, -23], [-30, 78, -23], [-10, 78, -23], [10, 78, -23], [-30, 0, -9], [-10, 0, -9], [10, 0, -9], [-30, 0, -1], [-10, 0, -1], [10, 0, -1], [-30, 0, 13], [-10, 0, 13], [10, 0, 13], [-44, 0, -20], [30, 0, -20], [-44, 0, 1], [30, 0, 1], [-44, 0, -6], [30, 0, -6], [30, 0, 15], [-44, 0, 15], [-21, 111, -22], [-30, 0, 27], [-10, 0, 27], [10, 0, 27]]
const el=id=>document.getElementById(id)
const streetTitles=["Dört ray kesimi", "Kiraz tramvayı", "Pastane", "Çizgili tente", "Piyanistin salonu", "Sardunya balkonu", "Dans salonu", "Arduvaz çatı", "Çiçekçi", "Gül sundurması", "Terzi odası", "Sarmaşık balkon", "Kış bahçesi", "Bakır çatı", "Sahaf", "Kitap vitrini", "Yazarın çalışma odası", "Okuma balkonu", "Harita odası", "Çatı pencereleri", "Kafe", "Kahve terası", "Fotoğraf stüdyosu", "Mavi balkon", "Ressamın çatı katı", "Paris bacaları", "Gazete büfesi", "Taş çeşme", "Park ve banklar", "Sokak piyanosu", "Kruvasan fırını", "Çay salonu", "Misafir odası", "Kubbeli kule", "Kestane ağacı", "Bisiklet parkı", "Plakçı", "Radyo odası", "Teraryum", "Lacivert kule", "Çınar ağacı", "Çiçek pazarı"]
const streetOrigins=[[-40, 0, 0], [-8, 3, 0], [-40, 0, -24], [-40, 0, -10], [-40, 36, -24], [-40, 42, -10], [-40, 72, -24], [-40, 108, -24], [-20, 0, -24], [-20, 0, -10], [-20, 36, -24], [-20, 42, -10], [-20, 72, -24], [-20, 108, -24], [0, 0, -24], [0, 0, -10], [0, 36, -24], [0, 42, -10], [0, 72, -24], [0, 108, -24], [20, 0, -24], [20, 0, -10], [20, 36, -24], [20, 42, -10], [20, 72, -24], [20, 108, -24], [-40, 0, 4], [-20, 0, 4], [0, 0, 4], [20, 0, 4], [-60, 0, -24], [-60, 36, -24], [-60, 72, -24], [-60, 108, -24], [-60, 0, -10], [-60, 0, 4], [40, 0, -24], [40, 36, -24], [40, 72, -24], [40, 108, -24], [40, 0, -10], [40, 0, 4]]
const japanTitles=["Islak raylar", "Hemzemin geçit", "Makinist kabini", "Yolcu vagonu", "Ramen ocağı", "Kırmızı noren", "Tatami salonu", "Çamaşır balkonu", "Çatı havalandırması", "Kızıl kiremit", "Sakura", "Sushi mutfağı", "Deniz fenerleri", "Futon odası", "Asılı saksılar", "Aşçının bahçesi", "Yeşim çatı", "Bambu korusu", "Gece marketi", "İçecek otomatı", "Retro konsol", "Neon tabela", "Su deposu", "Gece mavisi", "Taş fenerler", "Manga dükkânı", "Oyun makineleri", "Çizim masası", "Gece okuması", "Çatı anteni", "Mor saçak", "Çiçek pazarı", "Çay evi", "Bambu terası", "Bonsai odası", "Çay balkonu", "Meditasyon terası", "Çay evi çatısı", "Tapınak kapısı", "Seramik atölyesi", "Porselen tezgâhı", "Müzik odası", "Rüzgâr çanları", "Kurutma rafları", "İndigo kiremit", "Koi göleti", "Kırmızı köprü", "Şemsiye avlusu", "Nehir kıyısı", "Taş basamaklar", "Nilüferler", "Bambu çeşme", "Batı durağı", "Doğu durağı", "Tapınak kulesi", "Gözlem kulesi"]
const japanOrigins=[[-40, 0, 0], [-7, 0, -2], [-16, 3, 0], [0, 3, 0], [-40, 0, -28], [-40, 0, -14], [-40, 36, -28], [-40, 42, -14], [-40, 72, -28], [-40, 102, -28], [-40, 0, 6], [-20, 0, -28], [-20, 0, -14], [-20, 36, -28], [-20, 42, -14], [-20, 72, -28], [-20, 102, -28], [-20, 0, 6], [0, 0, -28], [0, 0, -14], [0, 36, -28], [0, 42, -14], [0, 72, -28], [0, 102, -28], [0, 0, 6], [20, 0, -28], [20, 0, -14], [20, 36, -28], [20, 42, -14], [20, 72, -28], [20, 102, -28], [20, 0, 6], [-60, 0, -28], [-60, 0, -14], [-60, 36, -28], [-60, 42, -14], [-60, 72, -28], [-60, 102, -28], [-60, 0, 6], [40, 0, -28], [40, 0, -14], [40, 36, -28], [40, 42, -14], [40, 72, -28], [40, 102, -28], [40, 0, 6], [-60, 0, 20], [-40, 0, 20], [-20, 0, 20], [0, 0, 20], [20, 0, 20], [40, 0, 20], [-60, 0, -2], [40, 0, -2], [-60, 0, -42], [40, 0, -42]]
const cocoaTitles=["İlk tabletler", "Fıstıklı pralin", "Vişneli trüf", "Kakao değirmeni", "Bakır karıştırıcı", "Çilekli krema", "Tablet kalıbı", "Soğutma kalıbı", "Paketleme presi", "Kakao ambarı", "Süt tankı", "Şeker silosu", "Kakao vagonu", "Fındık vagonu", "Karamel vagonu", "Pasta vitrini", "Pasta kursu", "Çilekli kubbe", "Hediye dükkânı", "Kurdele odası", "Hediye çatısı", "Gofret fırını", "Sabah kahvesi", "Kremalı gofret", "Lokum tezgâhı", "Şeker kavanozları", "Ahududu şekeri", "Nane mutfağı", "Tadım salonu", "Yeşil çatı", "Kurabiye fırını", "Tarif kitaplığı", "Bisküvi damı", "Süt laboratuvarı", "Kontrol odası", "Soğutma kulesi", "Karamel kazanları", "Kalıp arşivi", "Bal peteği", "Kakao kavurma", "Kış bahçesi", "Kakao bacası", "Fındık ayıklama", "Şeker ustasının odası", "Kestane saçağı", "Ustanın mutfağı", "Fabrika sahibinin evi", "Şeker çarkının kaidesi", "Reçel atölyesi", "Pikap köşesi", "Yaban mersini terası", "Nane serası", "Camlı yemek odası", "Limonlu kule", "Bakır baca", "Vanilya bacası", "Dönen şeker çarkı", "Bitter baca", "Naneli baca", "Şeker bahçesi", "Çikolata mağazası", "Fabrika kapısı", "Küçük pastane", "Lolipop bahçesi", "Trüf sandıkları", "Tadım masaları", "Hediye deposu"]
const cocoaOrigins=[[-30, 0, 0], [-10, 0, 0], [10, 0, 0], [-30, 0, -14], [-10, 0, -14], [10, 0, -14], [-30, 8, 0], [-10, 8, 0], [10, 8, 0], [-30, 0, -28], [-10, 0, -28], [10, 0, -28], [-30, 0, 12], [-10, 0, 12], [10, 0, 12], [-50, 0, 14], [-50, 36, 14], [-50, 72, 14], [30, 0, 14], [30, 36, 14], [30, 72, 14], [-50, 0, 0], [-50, 36, 0], [-50, 72, 0], [30, 0, 0], [30, 36, 0], [30, 72, 0], [-50, 0, -14], [-50, 36, -14], [-50, 72, -14], [30, 0, -14], [30, 36, -14], [30, 72, -14], [-50, 0, -28], [-50, 36, -28], [-50, 72, -28], [30, 0, -28], [30, 36, -28], [30, 72, -28], [-50, 0, -42], [-50, 36, -42], [-50, 72, -42], [-30, 0, -42], [-30, 36, -42], [-30, 72, -42], [-10, 0, -42], [-10, 36, -42], [-10, 72, -42], [10, 0, -42], [10, 36, -42], [10, 72, -42], [30, 0, -42], [30, 36, -42], [30, 72, -42], [-50, 93, -42], [-30, 93, -42], [-10, 93, -42], [10, 93, -42], [30, 93, -42], [-50, 0, 28], [-30, 0, 28], [-10, 0, 28], [10, 0, 28], [30, 0, 28], [-30, 0, 18], [-10, 0, 18], [10, 0, 18]]
export function cabin(pieces,refresh,street=false,plan){
 const magic=street==='wizard',target={position:new T.Vector3()}
 const japan=street==='ame',cocoa=street==='kakao'
 const titles=magic?plan.titles:cocoa?cocoaTitles:japan?japanTitles:street?streetTitles:chaletTitles,origins=magic?plan.origins:cocoa?cocoaOrigins:japan?japanOrigins:street?streetOrigins:chaletOrigins
 const watchLabel=magic?'Evi izle':cocoa?'Fabrikayı izle':street?'Sokağı izle':'Evi izle'
 const world=new T.Group()
 world.name=magic?'Büyücünün Mekanik Evi':cocoa?'Çikolata ve Şekerleme Fabrikası':japan?'Yağmurlu Japon Sokağı':street?'Paris Sokağı':'Sonbahar Dağ Evi'
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const stages=new Map(),motion=new Map()
 const material=new T.MeshStandardMaterial({roughness:.4})
 const glow=new T.MeshStandardMaterial({roughness:.5,emissive:0xff6717,emissiveIntensity:.45})
 const pause=el('pauseMill'),watch=el('followTrain')
 let phase=0,done=false,t=0,last=-1,paused=false,night,restore,shift=0,previous=0
 // Only committed bricks produce geometry. Motion metadata describes pivots, never props.
 let mounted,placement,install,online
 function assemble(i,placedAt,preview=false){
  const stage=new T.Group(),groups=new Map()
  stage.name=titles[i]
  for(const target of rows[i]){
   const p=placedAt(target)
   const key=target.motion||(magic&&target.type===0?'light':japan&&target.type===35?'light':'fixed')
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(p)
  }
  for(const [key,group] of groups){
   // Four strips stacked on the build board form one continuous track.
   const strip=key.startsWith('rail')?Number(key.slice(4)):0
   const [x,y,z]=key==='cat'?[-31,4,-14]:origins[i]
   const flame=(magic&&key==='light')||(japan&&group.every(p=>p.type===35))||['fire','oven','embers'].includes(key)
   const mesh=structure(group,flame?glow:material)
   const pivot=new T.Group()
   // The local work area starts at x=22, z=40 on the 64-stud board.
   const [cx,cy,cz]=plan?.pivots[key]??(key.startsWith('mix')?[10,16,7]:key==='spinner'?[10,78,7]:key==='disc'?[15,15,5]:key==='chair'?[10,3,3]:[0,Math.min(...group.map(p=>p.y)),0])
   pivot.position.set(x+cx+strip*20,(y+cy)*unit,z+cz-strip*5)
   mesh.position.set(10-cx,-cy*unit,-8-cz)
   if(key.startsWith('gate')){
    pivot.position.y+=10*unit
    pivot.position.z-=2
   }
   if(cocoa||magic)pivot.userData.home=pivot.position.clone()
   pivot.name=key
   pivot.add(mesh);stage.add(pivot)
   if(!preview&&key!=='light'&&key!=='fixed'&&!key.startsWith('rail'))motion.set(key,pivot)
  }
  if(preview)return stage
  stages.set(i,stage);world.add(stage)
 }
 function release(i,stage){
  for(const pivot of stage.children)motion.delete(pivot.name)
  stage.traverse(node=>{if(node.isInstancedMesh)node.dispose()})
  stage.removeFromParent();stages.delete(i)
 }
 function animate(){
  for(const [key,pivot] of motion){
   if(magic)animateWizard(key,pivot,t,motion.has('drHead'))
   else if(cocoa)animateCandy(key,pivot,t,Math.min(3,stages.size))
   else if(key.startsWith('car')){
    const center=24*Math.tanh(2.6*Math.sin(t*.26))/Math.tanh(2.6)
    pivot.position.x=center+(key==='car0'?-16:0)
   }else if(key.startsWith('gate')){
    // Keep both arms horizontal until the last carriage clears the crossing.
    const u=T.MathUtils.smoothstep(Math.abs(Math.sin(t*.26)),.76,.98)
    pivot.rotation.z=motion.has('car0')?1.35*u:1.35
   }else if(key.startsWith('dish')){
    const i=Number(key.slice(4))
    const start=[0,4,8,12,20,24,28,32][i]
    const d=(start+t*2.6)%40
    const x=d<14?d:d<20?14:d<34?34-d:0
    const z=d<14?0:d<20?d-14:d<34?6:40-d
    pivot.position.x=origins[11][0]+x-(i<4?4*i:14-4*(i-4))
    pivot.position.z=origins[11][2]+z-(i<4?0:6)
   }else if(key==='tram')pivot.position.x=-8+32*Math.sin(t*.34)
   else if(key==='disc')pivot.rotation.y=-t*3.49
   else if(key==='chair')pivot.rotation.x=.05*Math.sin(t*1.25)
   else if(key==='cat')pivot.scale.y=1+.043*Math.sin(t*2.1)
   else pivot.scale.y=1+.16*Math.sin(t*7)+.1*Math.sin(t*11)
  }
  if(magic){
   const flying=motion.has('drHead')&&!prefs.reduced
   if(flying)motion.get('drBody').getWorldPosition(target.position)
   friends.watchPlane(flying?target:null)
  }
  glow.emissiveIntensity=japan?(night?.75:.18):(night?.88:.42)+.12*Math.sin(t*7)
 }
 function resetWatch(){
  restore=null
  watch.textContent=watchLabel
 }
 return {
  manual(count,room,fn){
   mounted=Number.isInteger(count)&&count>=0?count:undefined
   online=!!room
   install=fn
  },
  checkpoint(){mounted=undefined},
  get mounted(){return mounted},
  get pending(){return !!placement},
  focus(){placement?.focus()},
  setup(){
   scene.add(world)
   pause.hidden=false
   pause.textContent='Hareketi durdur'
   pause.onclick=()=>{paused=!paused;last=-1;pause.textContent=paused?'Hareketi başlat':'Hareketi durdur'}
   watch.onclick=()=>{
    if(restore){
     camera.position.copy(restore.eye);controls.target.copy(restore.at);camera.zoom=restore.zoom
     resetWatch()
    }else{
     restore={eye:camera.position.clone(),at:controls.target.clone(),zoom:camera.zoom}
     watch.textContent='İnşaata dön'
     const h=street?50*world.scale.y:(phase<=4?14:phase<=7?26:38)*world.scale.y
     if(magic)controls.target.set(0,16,world.position.z)
     else if(cocoa)controls.target.set(phase<=3?-40+10*phase:0,phase<=16?3:h/2,world.position.z-(phase<=16?0:4)*world.scale.z)
     else if(japan)controls.target.set(0,phase<=5?2:h/2,world.position.z-(phase<=5?0:5)*world.scale.z)
     else if(street)controls.target.set(0,phase<=3?2:h/2,world.position.z-(phase<=3?0:6)*world.scale.z)
     else controls.target.set(phase===2?-20*world.scale.x:0,h/2,world.position.z-15*world.scale.z)
     camera.position.copy(controls.target).add(new T.Vector3(7,12,82))
     camera.zoom=Math.max(controls.minZoom,Math.min(controls.maxZoom,(camera.top-camera.bottom)/(h+22),(camera.right-camera.left)/((magic?137:cocoa?(phase<=16?68:110):japan?(phase<=5?86:126):street?(phase>31?126:88):phase===2?26:64)*world.scale.x)))
    }
    camera.updateProjectionMatrix();controls.update();refresh()
   }
  },
  resetWatch(){resetWatch();shift=0},
  get phase(){return phase},
  get stage(){return rows[phase-1]},
  get label(){return phase+'/'+rows.length+' · '+titles[phase-1]},
  active:id=>!placement&&!done&&pieces[id]?.phase===phase,
  clear:p=>p.z>=36,
  change(missing,placedAt){
   const next=missing.values().next().value?.phase||rows.length
   const built=missing.size?next-1:rows.length
   // Old saves have no mounting checkpoint. Keep their finished sections in place.
   const marker=online&&built?rows[built-1].map(placedAt).find(p=>p.stamp?.startsWith('fit:')):null
   if(online)mounted=built-(marker?1:0)
   else mounted=install?Math.min(built,mounted??built):built
   const waiting=mounted<built,count=mounted
   const current=waiting?count+1:next,finished=!waiting&&!missing.size
   if(current===phase&&done===finished&&waiting===!!placement)return false
   placement?.dispose();placement=null
   phase=current;done=finished
   for(const [i,stage] of stages)if(i>=count)release(i,stage)
   for(let i=0;i<count;i++)if(!stages.has(i))assemble(i,placedAt)
   previous=shift=0
   resetWatch();watch.hidden=pause.hidden=count===0
   world.scale.setScalar(street?(done?.5:.42):done?.68:.49)
   world.position.z=done?-4:magic?-22:cocoa?-20:japan?-20:-17
   animate()
   if(waiting){
    const part=assemble(count,placedAt,true)
    placement=assembly(world,part,phase+'/'+rows.length+' · '+titles[count],()=>{
     if(!online)mounted++
     return install(marker)
    },refresh)
   }
   renderer.shadowMap.needsUpdate=true
   return true
  },
  followLayer(y){
   if(y==null)return
   if(!restore&&camera.zoom>1)shift+=(y-previous)*unit
   previous=y
  },
  tick(now){
   if(placement)return placement.tick(now)
   const dark=scene.userData.environment===2
   if(last>=0&&now-last<32)return false
   if(last>=0&&!paused&&!prefs.reduced)t+=Math.min(.1,(now-last)/1000)
   const moving=shift!==0
   if(moving){
    const dy=prefs.reduced||Math.abs(shift)<.04?shift:shift*.26
    camera.position.y+=dy;controls.target.y+=dy;shift-=dy
    controls.update()
   }
   if(last>=0&&(paused||prefs.reduced)&&night===dark&&!moving)return false
   last=now;night=dark;animate()
   return true
  },
  dispose(){
   placement?.dispose()
   if(magic)friends.watchPlane(null)
   world.removeFromParent()
   for(const [i,stage] of stages)release(i,stage)
   material.dispose();glow.dispose()
   for(const b of [pause,watch]){b.hidden=true;b.onclick=null}
  }
 }
}
