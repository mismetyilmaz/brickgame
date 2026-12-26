// Version the model identifier to keep the lobby compatible with existing room rules.
export const encodeModel=(file,rule)=>file==='free'?file:rule+':'+file
export function decodeModel(value){
 const match=/^(classic|relaxed):(.+)$/.exec(value)
 return match?{file:match[2],rule:match[1]}:{file:value}
}
const key='pitpit:placement'
export function preference(){
 try{
  const value=localStorage.getItem(key)
  if(value==='classic'||value==='relaxed')return value
 }catch{}
}
export function rememberRule(value,save){
 try{if(save)localStorage.setItem(key,value);else localStorage.removeItem(key)}catch{}
}
const el=id=>document.getElementById(id)
export function control(id,change){
 const box=el(id)
 box.className='placement'
 box.innerHTML=`<strong>Yerleştirme</strong>
 <button type="button" data-rule="relaxed"><b>Rahat</b><small>Yalnızca sıradaki katmana doğru parçayı takabilirsin.</small></button>
 <button type="button" data-rule="classic"><b>Klasik</b><small>Parçaları bağlantı olan her yere takabilir, hatalarını kendin düzeltebilirsin.</small></button>
 <small>Oda sahibi herkes için seçer.</small>`
 const buttons=box.querySelectorAll('button')
 function show(value,enabled=true,shared=false){
  box.hidden=false
  box.lastElementChild.hidden=!shared
  for(const b of buttons){
   b.disabled=!enabled
   b.setAttribute('aria-pressed',b.dataset.rule===value)
  }
 }
 for(const b of buttons)b.onclick=()=>change(b.dataset.rule)
 return {show}
}
const dialog=el('placementDialog')
let current='relaxed'
const picker=control('soloRule',value=>{current=value;picker.show(value)})
el('closePlacement').onclick=()=>dialog.close()
export function chooseRule(model,begin){
 const remembered=preference()
 if(remembered)return begin(remembered)
 current='relaxed'
 picker.show(current)
 el('chosenModel').textContent=model.name+' · '+model.pieces.length+' parça'
 el('rememberRule').checked=false
 el('confirmRule').onclick=()=>{
  rememberRule(current,el('rememberRule').checked)
  dialog.close()
  begin(current)
 }
 dialog.showModal()
}
