// Carry the deadline forward so 75/120/144 Hz displays don't accumulate drift.
export function frameGate(){
 let next=0,previous=0
 return (now,mobile,active,quality,hidden,cameraMoved=false)=>{
  if(hidden){next=previous=0;return false}
  const fps=quality==='low'?(active?30:20):!active?30:quality==='high'&&!mobile&&cameraMoved?120:60
  const interval=1000/fps
  if(previous!==interval)next=0
  previous=interval
  if(now+.5<next)return false
  next=(next===0||now-next>=interval?now:next)+interval
  return true
 }
}
