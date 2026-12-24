const el=id=>document.getElementById(id)
export function chat(room,pin){
 const panel=el('chatPanel'),toggle=el('chatToggle'),log=el('chatLog')
 const field=el('chatText'),badge=el('unread'),send=el('sendChat')
 const bottom=el('newMessages'),error=el('chatError')
 let initialized=false,unread=0,sending=false
 const nodes=new Map()
 function layout(){
  if(panel.hidden)return
  const v=window.visualViewport
  const h=v?.height||innerHeight,offset=v?.offsetTop||0
  const top=h<390?6:Math.max(8,toggle.getBoundingClientRect().bottom-offset+14)
  panel.style.setProperty('--chat-top',offset+top+'px')
  panel.style.setProperty('--chat-height',Math.max(120,h-top-16)+'px')
 }
 function count(n){
  unread=n
  badge.hidden=!n
  badge.textContent=n>99?'99+':String(n)
 }
 function end(){
  log.scrollTop=log.scrollHeight
  bottom.hidden=true
  if(!panel.hidden&&!document.hidden)count(0)
 }
 const nearEnd=()=>log.scrollHeight-log.scrollTop-log.clientHeight<36
 function open(value){
  panel.hidden=!value
  toggle.setAttribute('aria-expanded',String(value))
  if(!value){field.blur();return}
  layout()
  end()
  field.focus({preventScroll:true})
 }
 toggle.onclick=()=>open(panel.hidden)
 el('closeChat').onclick=()=>open(false)
 el('pinPoint').onclick=()=>{open(false);pin()}
 bottom.onclick=end
 log.onscroll=()=>{if(nearEnd()&&!panel.hidden&&!document.hidden){bottom.hidden=true;count(0)}}
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!panel.hidden&&nearEnd())end()
 })
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))open(false)
 })
 addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){open(false);toggle.focus()}
 },true)
 for(const target of [window,window.visualViewport])target?.addEventListener('resize',()=>{
  const atEnd=nearEnd()
  layout()
  if(atEnd)end()
 })
 window.visualViewport?.addEventListener('scroll',layout)
 function bubble(m){
  const row=document.createElement('article'),who=document.createElement('b')
  const time=document.createElement('time'),text=document.createElement('p')
  row.classList.toggle('mine',m.uid===room.uid)
  row.style.setProperty('--who',m.color)
  who.textContent=m.name
  time.textContent=new Date(m.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})
  text.textContent=m.text
  text.dir='auto'
  who.append(time)
  row.append(who,text)
  return row
 }
 room.messages(messages=>{
  const follow=nearEnd(),keys=new Set(messages.map(m=>m.key))
  for(const [key,node] of nodes)if(!keys.has(key)){node.remove();nodes.delete(key)}
  let added=0
  for(const [i,m] of messages.entries()){
   if(!nodes.has(m.key)){
    nodes.set(m.key,bubble(m))
    if(initialized&&m.uid!==room.uid)added++
   }
   const row=nodes.get(m.key)
   if(log.children[i]!==row)log.insertBefore(row,log.children[i]||null)
  }
  el('chatEmpty').hidden=!!messages.length
  if(!panel.hidden&&follow&&!document.hidden)end()
  else if(added){
   count(unread+added)
   bottom.hidden=panel.hidden
  }
  initialized=true
 },()=>{error.textContent='Sohbet yüklenemedi.'})
 function update(){send.disabled=sending||!field.value.trim()}
 field.oninput=update
 el('chatForm').onsubmit=async e=>{
  e.preventDefault()
  const draft=field.value,text=draft.trim()
  if(sending||!text||text.length>240)return
  sending=true
  update()
  error.textContent=''
  field.focus({preventScroll:true})
  try{
   await room.sendMessage(text)
   if(field.value===draft)field.value=''
   end()
  }catch(err){
   error.textContent=/permission/i.test(err.code||err.message)?
    'Sohbet izni yok. Firebase kurallarını güncelleyin.':'Mesaj gönderilemedi. Bağlantıyı kontrol et.'
  }finally{sending=false;update()}
 }
}
