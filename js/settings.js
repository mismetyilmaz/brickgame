import {prefs,store} from './preferences.js'
import {mix,sound} from './audio.js'
import {graphics,atmosphere} from './scene.js'
import {mark} from './effects.js'
import {language} from './language.js'

export function settings(refresh){
 const el=id=>document.getElementById(id)
 const dialog=el('settings'),tutorial=el('tutorial')
 function symbols(){
  for(const b of el('colors').children){
   b.replaceChildren()
   if(prefs.symbols){
    const s=document.createElement('span')
    s.textContent=mark(b.dataset.color)
    b.append(s)
   }
  }
 }
 function translate(){
  el('quickLang').textContent=prefs.lang==='tr'?'English':'Türkçe'
  document.querySelector('[data-opt=lang]').value=prefs.lang
  language()
 }
 for(const input of dialog.querySelectorAll('[data-opt]')){
  const k=input.dataset.opt,check=input.type==='checkbox'
  if(check)input.checked=prefs[k]
  else input.value=prefs[k]
  input.oninput=()=>{
   prefs[k]=check?input.checked:typeof prefs[k]==='number'?Number(input.value):input.value
   store()
   if(k==='env'&&!document.body.classList.contains('connected'))atmosphere(prefs.env)
   if(k==='speed'||k==='quality')graphics()
   if(k==='symbols')symbols()
   if(k==='lang')translate()
   document.body.classList.toggle('reduced',prefs.reduced)
   mix()
   refresh()
  }
  if(k==='effects')input.onchange=()=>sound('lift',{type:3})
 }
 el('quickLang').onclick=()=>{prefs.lang=prefs.lang==='tr'?'en':'tr';store();translate()}
 el('gear').onclick=()=>dialog.showModal()
 el('done').onclick=()=>dialog.close()
 el('replay').onclick=()=>{dialog.close();tutorial.showModal()}
 el('skip').onclick=el('begin').onclick=()=>tutorial.close()
 tutorial.onclose=()=>{try{localStorage.setItem('pitpit:tutorial','1')}catch{}}
 el('lobby').addEventListener('close',()=>{
  try{if(!document.body.classList.contains('connected')&&!localStorage.getItem('pitpit:tutorial'))tutorial.showModal()}catch{}
 })
 document.body.classList.toggle('reduced',prefs.reduced)
 symbols()
 translate()
}
