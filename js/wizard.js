import {Vector3} from 'three'
import {unit} from './bricks.js'
const up=new Vector3(0,1,0)
export function animateWizard(key,node,t,flying){
 const home=node.userData.home
 if(key.startsWith('hand')){
  node.position.set(home.x+2,home.y+13.5*unit,home.z-1.8-(key==='hand1'?1:0))
  node.rotation.z=key==='hand0'?2-t*.02:1-t*.24
 }
 if(key==='stir')node.rotation.y=t*1.25
 if(key==='secret')node.rotation.y=Math.PI*.5*(1-Math.cos(t*.42))
 if(key==='rock')node.rotation.x=.08*Math.sin(1.6*t)
 if(key==='ladder')node.position.x=home.x+3*Math.sin(t*.64)
 if(key.startsWith('gear'))node.rotation.y=(Number(key.slice(4))%2?-t:t)*1.5
 if(key==='swing')node.rotation.z=.32*Math.sin(t*2.4)
 if(key==='cuckoo')node.position.z=home.z+4*Math.max(0,Math.cos(.8*t))**8
 if(key==='wheelMagic')node.rotation.z=-t*.54
 if(key.startsWith('bloom'))node.scale.setScalar(.72+.28*Math.sin(1.6*t+home.x))
 if(key.startsWith('dome'))node.position.x=home.x+(key==='dome0'?-1:1)*4*(1-Math.cos(t*.45))
 if(key.startsWith('orbit'))node.rotation.y=t/(1+Number(key.slice(5))*.65)+Number(key.slice(5))*2
 if(!key.startsWith('dr'))return
 node.position.copy(home)
 node.rotation.set(0,0,0)
 if(!flying)return
 const angle=t*.23-.35
 // The whole creature shares a moving origin. Wings hinge at the shoulders.
 if(key.startsWith('drWing')){
  const left=key==='drWing0',fold=(left?1:-1)*(.15+.48*Math.sin(t*3.2))
  if(left){
   node.position.y+=14*Math.sin(fold)
   node.position.z+=14*(1-Math.cos(fold))
  }
  node.rotation.x=fold
 }
 node.position.y-=10*unit
 node.position.applyAxisAngle(up,angle)
 node.position.x+=46*Math.sin(angle)
 node.position.z+=34*Math.cos(angle)
 node.position.y+=85+3*Math.sin(t*.86)
 node.rotation.order='YXZ'
 node.rotation.y=angle
}
