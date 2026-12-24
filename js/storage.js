import {bounds,parts,sizes} from './rules.js'
export function recenter(board,from,to){
 const delta=(to-from)/2
 const next=board.map(p=>({...p,x:p.x+delta,z:p.z+delta}))
 return next.every(p=>{
  const {X,Z}=bounds(p)
  return Math.min(p.x,p.z)>=0&&Math.max(X,Z)<=to
 })?next:null
}
export function decode(raw){
 const data=JSON.parse(raw)
 const piece=p=>p&&Number.isInteger(p.type)&&parts[p.type]&&/^#[a-f0-9]{6}$/i.test(p.color)&&Number.isInteger(p.r)&&p.r>=0&&p.r<4
 if(data?.version!==1||!sizes.includes(data.size)||!Array.isArray(data.board)||
 !data.board.every(p=>piece(p)&&[p.x,p.y,p.z].every(Number.isSafeInteger)&&p.y>=0)||
 !recenter(data.board,data.size,data.size)||!Array.isArray(data.recent)||!data.recent.every(piece))throw Error('Kayıt okunamadı')
 return data
}
const prefix='pitpit:v1:'
export const read=name=>decode(localStorage.getItem(prefix+name))
export const save=(name,data)=>localStorage.setItem(prefix+name,JSON.stringify(data))
export const list=()=>Object.keys(localStorage).filter(k=>k.startsWith(prefix+'slot:')).map(k=>k.slice(prefix.length+5)).sort()
export function download(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
