import assert from 'node:assert/strict'
import {frameGate} from '../js/performance.js'
import {coveredTops} from '../js/coverage.js'
for(const hz of [60,75,90,120,144,165,240]){
 for(const mobile of [true,false])for(const [active,q,fps,moving] of [
  [true,'high',60],[true,'high',mobile?60:120,true],[true,'auto',60,true],[true,'low',30,true],[true,'auto',60],[true,'low',30],
  [false,'high',30],[false,'auto',30],[false,'low',20]
 ]){
  const due=frameGate()
  let count=0
  for(let i=0;i<hz*10;i++)if(due(i*1000/hz,mobile,active,q,false,moving))count++
  assert(Math.abs(count-Math.min(hz,fps)*10)<=1,[hz,count,fps])
  assert(!due(10001,mobile,active,q,true))
  assert(due(10002,mobile,active,q,false,moving))
 }
}
const base={x:3,z:4,type:7,r:1,y:0}
const a={...base,type:5,y:3},b={...a,z:6}
assert(coveredTops([a,b])(base))
for(const partial of [[a],[a,{...b,type:36}],[a,{...b,y:4}],[b]])assert(!coveredTops(partial)(base))
console.log('Frame limits, resume and covered stud checks passed')
