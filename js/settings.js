import {prefs,store} from './preferences.js'
import {tracks} from './playlist.js'
import {mix,sound,playback} from './audio.js'
import {graphics,atmosphere} from './scene.js'
import {mark} from './effects.js'
import {language,tr} from './language.js'

export function settings(refresh){
 const el=id=>document.getElementById(id)
 const dialog=el('settings'),tutorial=el('tutorial')
 const mixer=el('mixer'),select=el('track'),play=el('playSong')
 tracks.forEach(({name},i)=>select.add(new Option(name,i)))
 function showTrack(){
  select.value=prefs.track
  el('tempo').textContent=(prefs.track+1)+' / '+tracks.length+'  ·  '+tracks[prefs.track].bpm+' BPM'
  play.querySelector('path').setAttribute('d',prefs.lofi?'M8 5v14M16 5v14':'M7 4v16l12-8Z')
  const label=prefs.lofi?'Duraklat':'Oynat'
  play.setAttribute('data-original-aria-label',label)
  play.setAttribute('aria-label',tr(label))
  el('repeatSong').setAttribute('aria-pressed',prefs.repeat)
  el('musicButton').classList.toggle('playing',prefs.lofi)
 }
 document.addEventListener('musicchange',showTrack)
 showTrack()
 select.onchange=()=>playback(Number(select.value))
 play.onclick=()=>playback(null,!prefs.lofi)
 el('previousSong').onclick=()=>playback(prefs.track-1)
 el('nextSong').onclick=()=>playback(prefs.track+1)
 el('repeatSong').onclick=()=>{prefs.repeat=!prefs.repeat;store();showTrack()}
 const lights=el('lightChoice').querySelectorAll('button')
 function showLight(){
  for(const b of lights)b.setAttribute('aria-pressed',Number(b.dataset.light)===prefs.env)
 }
 for(const b of lights)b.onclick=()=>{
  prefs.env=Number(b.dataset.light)
  showLight()
  atmosphere(prefs.env)
  store()
  refresh('env')
 }
 showLight()
 el('musicButton').onclick=()=>{mixer.showModal();mixer.scrollTop=0}
 el('mixClose').onclick=()=>mixer.close()
 mixer.onclick=e=>{
  const b=mixer.getBoundingClientRect()
  if(e.target===mixer&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))mixer.close()
 }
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
 for(const input of document.querySelectorAll('[data-opt]')){
  const k=input.dataset.opt,check=input.type==='checkbox'
  if(check)input.checked=prefs[k]
  else input.value=prefs[k]
  const volume=input.parentElement.querySelector('.volume')
  function showVolume(){if(volume)volume.textContent=Math.round(prefs[k]*100)+'%'}
  showVolume()
  input.oninput=()=>{
   prefs[k]=check?input.checked:typeof prefs[k]==='number'?Number(input.value):input.value
   showVolume()
   store()
   if(k==='speed'||k==='quality')graphics()
   if(k==='symbols')symbols()
   if(k==='lang')translate()
   document.body.classList.toggle('reduced',prefs.reduced)
   if(mixer.contains(input))mix()
   else refresh(k)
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
  try{if(!document.getElementById('assembly')&&!document.body.classList.contains('connected')&&!localStorage.getItem('pitpit:tutorial'))tutorial.showModal()}catch{}
 })
 document.body.classList.toggle('reduced',prefs.reduced)
 symbols()
 translate()
}
