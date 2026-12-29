import * as T from 'three'
import {scene,camera,controls,renderer} from './scene.js'
import {structure} from './windmill.js'
import {prefs} from './preferences.js'
import {unit} from './bricks.js'

const titles=["Taş şömine", "Plak ve kitaplık", "Kahve ve mutfak", "Ekose yatak odası", "Ressamın atölyesi", "Çatı katı banyosu", "Kiremit çatı", "Bakır alınlık", "Orman çatısı", "Sallanan koltuk", "Veranda merdiveni", "Kahvaltı köşesi", "Cam sera", "Taş patika", "Nilüfer göleti", "Klasik otomobil", "Kamp ateşi", "Sebze bahçesi", "Akçaağaç", "Altın kayın", "Dağ çamı", "Kızıl meşe", "Odunluk", "Taş fırın", "Elma tezgâhı", "Bahçe çardağı", "Baca ve uyuyan kedi", "Dere kıyısı", "Ahşap köprü", "Kabak bostanı"]
// Origin of each assembly in stud coordinates and plate heights.
const origins=[[-30, 0, -23], [-10, 0, -23], [10, 0, -23], [-30, 39, -23], [-10, 39, -23], [10, 39, -23], [-30, 78, -23], [-10, 78, -23], [10, 78, -23], [-30, 0, -9], [-10, 0, -9], [10, 0, -9], [-30, 0, -1], [-10, 0, -1], [10, 0, -1], [-30, 0, 13], [-10, 0, 13], [10, 0, 13], [-44, 0, -20], [30, 0, -20], [-44, 0, 1], [30, 0, 1], [-44, 0, -6], [30, 0, -6], [30, 0, 15], [-44, 0, 15], [-21, 111, -22], [-30, 0, 27], [-10, 0, 27], [10, 0, 27]]
const el=id=>document.getElementById(id)
export function cabin(pieces,refresh){
 const world=new T.Group()
 world.name='Sonbahar Dağ Evi'
 const rows=titles.map((_,i)=>pieces.filter(p=>p.phase===i+1))
 const stages=new Map(),motion=new Map()
 const material=new T.MeshStandardMaterial({roughness:.4})
 const glow=new T.MeshStandardMaterial({roughness:.5,emissive:0xff6717,emissiveIntensity:.45})
 const pause=el('pauseMill'),watch=el('followTrain')
 let phase=0,done=false,t=0,last=-1,paused=false,night,restore,shift=0,previous=0
 // Only committed bricks produce geometry. Motion metadata describes pivots, never props.
 function assemble(i,placedAt){
  const stage=new T.Group(),groups=new Map()
  stage.name=titles[i]
  for(const target of rows[i]){
   const p=placedAt(target)
   const key=target.motion||'fixed'
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(p)
  }
  for(const [key,group] of groups){
   const [x,y,z]=key==='cat'?[-31,4,-14]:origins[i]
   const flame=['fire','oven','embers'].includes(key)
   const mesh=structure(group,flame?glow:material)
   const pivot=new T.Group()
   // The local work area starts at x=22, z=40 on the 64-stud board.
   const [cx,cy,cz]=key==='disc'?[15,15,5]:key==='chair'?[10,3,3]:[0,Math.min(...group.map(p=>p.y)),0]
   pivot.position.set(x+cx,(y+cy)*unit,z+cz)
   mesh.position.set(10-cx,-cy*unit,-8-cz)
   pivot.name=key
   pivot.add(mesh);stage.add(pivot)
   if(key!=='fixed')motion.set(key,pivot)
  }
  stages.set(i,stage);world.add(stage)
 }
 function release(i,stage){
  for(const pivot of stage.children)motion.delete(pivot.name)
  stage.traverse(node=>{if(node.isInstancedMesh)node.dispose()})
  stage.removeFromParent();stages.delete(i)
 }
 function animate(){
  for(const [key,pivot] of motion){
   if(key==='disc')pivot.rotation.y=-t*3.49
   else if(key==='chair')pivot.rotation.x=.05*Math.sin(t*1.25)
   else if(key==='cat')pivot.scale.y=1+.043*Math.sin(t*2.1)
   else pivot.scale.y=1+.16*Math.sin(t*7)+.1*Math.sin(t*11)
  }
  glow.emissiveIntensity=(night?.88:.42)+.12*Math.sin(t*7)
 }
 function resetWatch(){
  restore=null
  watch.textContent='Evi izle'
 }
 return {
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
     const h=(phase<=4?14:phase<=7?26:38)*world.scale.y
     controls.target.set(phase===2?-20*world.scale.x:0,h/2,world.position.z-15*world.scale.z)
     camera.position.copy(controls.target).add(new T.Vector3(7,12,82))
     camera.zoom=Math.max(controls.minZoom,Math.min(controls.maxZoom,(camera.top-camera.bottom)/(h+22),(camera.right-camera.left)/((phase===2?26:64)*world.scale.x)))
    }
    camera.updateProjectionMatrix();controls.update();refresh()
   }
  },
  resetWatch(){resetWatch();shift=0},
  get phase(){return phase},
  get stage(){return rows[phase-1]},
  get label(){return phase+'/30 · '+titles[phase-1]},
  active:id=>!done&&pieces[id]?.phase===phase,
  clear:p=>p.z>=36,
  change(missing,placedAt){
   const next=missing.values().next().value?.phase||rows.length
   if(next===phase&&done===!missing.size)return false
   phase=next;done=!missing.size
   const count=done?phase:phase-1
   for(const [i,stage] of stages)if(i>=count)release(i,stage)
   for(let i=0;i<count;i++)if(!stages.has(i))assemble(i,placedAt)
   previous=shift=0
   resetWatch();watch.hidden=pause.hidden=count===0
   world.scale.setScalar(done?.68:.49)
   world.position.z=done?-4:-17
   animate();renderer.shadowMap.needsUpdate=true
   return true
  },
  followLayer(y){
   if(y==null)return
   if(!restore&&camera.zoom>1)shift+=(y-previous)*unit
   previous=y
  },
  tick(now){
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
   world.removeFromParent()
   for(const [i,stage] of stages)release(i,stage)
   material.dispose();glow.dispose()
   for(const b of [pause,watch]){b.hidden=true;b.onclick=null}
  }
 }
}
