export let size=14
export const sizes=[10,14,22]
export function setSize(n){if(!Number.isInteger(n)||n<10||n>26)throw Error("Geçersiz boyut"); size=n}
export const parts=[]
for(const kind of ['Tuğla','Plaka','Karo','Eğim','Yuvarlak']){
 for(const code of ['11','12','13','14','16','22','23','24','26']){
  const [d,w]=Array.from(code,Number)
  if(kind==='Yuvarlak'&&w!==d || kind==='Eğim'&&w<2) continue
  parts.push({kind,w,d,h:['Plaka','Karo'].includes(kind)?1:3})
 }
}
export function bounds({type,r,x,z,y}){
 const {w,d,h}=parts[type]
 return {x,z,y,X:x+(r%2?d:w),Z:z+(r%2?w:d),Y:y+h}
}
function attaches(lower,upper){
 const a=bounds(lower), b=bounds(upper)
 if(a.Y!==b.y || parts[lower.type].kind==='Karo')return false
 if(parts[lower.type].kind==='Eğim'){
  switch(lower.r){
   case 0:a.X=a.x+1;break
   case 1:a.z=a.Z-1;break
   case 2:a.x=a.X-1;break
   case 3:a.Z=a.z+1
  }
 }
 return overlaps(a,b)
}
function overlaps(a,b){
 return a.x<b.X&&a.X>b.x&&a.z<b.Z&&a.Z>b.z
}
export function valid(p,board){
 if(!parts[p.type]||![p.x,p.y,p.z,p.r].every(Number.isInteger)||p.r<0||p.r>3)return false
 const a=bounds(p)
 if(Math.min(a.x,a.z,a.y)<0||Math.max(a.X,a.Z)>size)return false
 let supported=!p.y
 for(const q of board){
  const b=bounds(q)
  if(!overlaps(a,b))continue
  if(a.y<b.Y&&a.Y>b.y)return false
  supported ||= attaches(q,p)||attaches(p,q)
 }
 return supported
}
export function removable(piece,board){
 const rest=board.filter(p=>p!==piece), connected=new Set(rest.filter(p=>!p.y))
 for(const a of connected)for(const b of rest)
  if(!connected.has(b)&&(attaches(a,b)||attaches(b,a)))connected.add(b)
 return connected.size===rest.length
}

// Project the pointer onto each possible support plane, highest first.
export function snap(choice,board,minY,pointAt){
 const {w,d}=parts[choice.type]
 const [width,depth]=choice.r%2?[d,w]:[w,d]
 const levels=new Set([minY])
 for(const p of board){
  const top=bounds(p).Y
  if(top>minY)levels.add(top)
 }
 for(const y of [...levels].sort((a,b)=>b-a)){
  const center=pointAt(y)
  const x=Math.round(center.x+(size-width)/2)
  const z=Math.round(center.z+(size-depth)/2)
  const p={...choice,x,y,z}
  if(y===minY||valid(p,board))return p
 }
}
