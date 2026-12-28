import assert from 'node:assert/strict'
import {portCycle,lanePosition} from '../js/port-motion.js'
for(let frame=0;frame<66*60;frame++){
 const t=frame/60,s=portCycle(t),lane=[]
 for(let i=0;i<12;i++){
  const x=lanePosition(t,i)
  if(x<-30||x>30)continue
  if(s.lift>0)assert(Math.abs(x)>13.4)
  if(x>-16.5&&x<-14&&s.gate>0)assert.fail('car at barrier')
  assert(lane.every(v=>Math.abs(v-x)>2.6))
  lane.push(x)
 }
 if(Math.abs(s.z)<12)assert.equal(s.lift,1)
 if(s.lift>0)assert(s.red&&s.gate===1)
 if(!s.red)assert(s.lift===0&&s.gate===0)
}
console.log('Two safe crossings OK')
