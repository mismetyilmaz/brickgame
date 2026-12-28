import {inspectRoom} from './network.js'
import {tr} from './language.js'
const prefix='pitpit:recent:'
const key=code=>prefix+code
export function forget(code){
 try{localStorage.removeItem(key(code))}catch{}
}
export function remember(room,title,progress){
 if(!room.created)return
 const {code,created}=room
 try{localStorage.setItem(key(code),JSON.stringify({code,created,title,progress,time:Date.now()}))}catch{}
}
export const retiredRoom=row=>row?.title==='15 Temmuz Şehitler Köprüsü'||row?.title==='15 July Martyrs Bridge'
function entries(){
 const rows=[]
 try{
  for(const id of Object.keys(localStorage)){
   if(!id.startsWith(prefix))continue
   try{
    const row=JSON.parse(localStorage[id])
    if(!retiredRoom(row)&&/^\d{6}$/.test(row.code)&&key(row.code)===id&&Number.isFinite(row.created))rows.push(row)
   }catch{}
  }
 }catch{}
 return rows.sort((a,b)=>b.time-a.time)
}
const inspect=async row=>{
 const data=await inspectRoom(row.code,row.created)
 if(!data&&JSON.parse(localStorage[key(row.code)]||'null')?.created===row.created)forget(row.code)
 return data
}
export function sweep(){
 for(const row of entries())if(Date.now()-row.time>=2592000000)inspect(row).catch(()=>{})
}
export function recent(resume){
 const box=document.getElementById('recentRooms')
 box.replaceChildren()
 const list=entries()
 box.parentElement.hidden=!list.length
 for(const row of list){
  const button=document.createElement('button'),title=document.createElement('strong'),info=document.createElement('small')
  button.type='button'
  title.textContent=row.title+(row.progress?' · '+row.progress:'')
  const describe=(time,count)=>row.code+' · '+new Date(time).toLocaleDateString(document.documentElement.lang)+(count==null?'':' · '+count+'/4')
  info.textContent=describe(row.time)
  const action=document.createElement('span')
  action.textContent='Devam et'
  button.append(title,info,action)
  button.onclick=()=>resume(row)
  box.append(button)
  inspect(row).then(data=>{
   if(data)info.textContent=describe(data.last,data.count)
   else{button.remove();box.parentElement.hidden=!box.childElementCount}
  }).catch(()=>{info.textContent=row.code+' · '+tr('Bağlantı yok')})
 }
}
