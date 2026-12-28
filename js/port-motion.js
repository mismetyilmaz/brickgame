// One clock drives both lanes and the boat. No accumulated position drift.
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function portCycle(seconds){
 const pass=Math.floor(seconds/33),t=seconds-pass*33
 const dir=pass%2?-1:1
 const lift=ease((t-6.3)/2.7)-ease((t-17)/2.7)
 const gate=ease((t-5)/1.2)-ease((t-19.7)/1.2)
 const z=dir*(40*ease((t-8.6)/8.8)-20)
 return {red:t<21,lift,gate,z,heading:(dir>0?-1:1)*Math.PI/2+Math.PI*ease((t-20)/9)}
}
// Six cars brake in sequence at each stop line and leave at staggered intervals.
export function lanePosition(seconds,i){
 const t=(seconds+4+(i>=6?33:0))%66-4
 i%=6
 const stop=-16.5-i*3.4
 const release=21+i*1.32
 if(t<0)return stop+t*5
 if(t<release)return stop
 return stop+5*(t-release)
}
