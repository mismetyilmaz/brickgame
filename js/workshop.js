import {tr} from './language.js'
import {size,setSize} from './rules.js'
import {fitBoard,renderer,draw,controls} from './scene.js'
import {read,save,list,recenter,download} from './storage.js'
import {catalog} from './catalog.js'
const el=id=>document.getElementById(id)
export function workshop(build,reset,choose){
 let recent=[],last=build.board,timer
 const panel=el('library'),notice=el('notice')
 const snapshot=()=>({version:1,size,board:build.board,recent})
 function warn(message){
  el('warning').textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>el('warning').textContent='',5000)
 }
 function persist(){
  if(last===build.board)return
  last=build.board
  try{save('auto',snapshot())}catch{warn('Otomatik kayıt yapılamadı. JSON dosyası indirin.')}
 }
 function restore(data){
  setSize(data.size)
  build.board=data.board
  build.past=[]
  build.future=[]
  recent=data.recent
  fitBoard()
  reset()
  panel.close()
 }
 function resume(){
  try{
   if(localStorage.getItem('pitpit:v1:auto')!==null){
    const data=read('auto')
    last=data.board
    restore(data)
   }
  }catch{warn('Otomatik kayıt açılamadı. Tarayıcı depolamasını kontrol edin.')}
 }
 function renderList(){
  el('saved').replaceChildren()
  try{
   for(const name of list()){
    const row=document.createElement('div'),label=document.createElement('span'),open=document.createElement('button')
    row.className='row'
    label.textContent=name
    open.textContent='Yükle'
    open.onclick=()=>{
     if(!confirm(tr('Mevcut çalışmanın yerine bu kayıt açılsın mı? Kaydedilmemiş değişiklikler silinir.')))return
     try{restore(read('slot:'+name))}catch{notice.textContent='Kayıt açılamadı.'}
    }
    row.append(label,open)
    el('saved').append(row)
   }
  }catch{notice.textContent='Tarayıcı kayıtlarına erişilemedi.'}
 }
 el('files').onclick=()=>{
  el('stats').textContent='Serbest mod · '+build.board.length+' parça'
  el('boardSize').value=size
  notice.textContent=''
  renderList()
  panel.showModal()
 }
 el('closeFiles').onclick=()=>panel.close()
 el('saveForm').onsubmit=e=>{
  e.preventDefault()
  const name=el('slot').value.trim()
  if(!name){notice.textContent='Bir ad yazın.';return}
  try{
   if(list().includes(name)&&!confirm(tr('Aynı adlı kaydın üzerine yazılsın mı?')))return
   save('slot:'+name,snapshot())
   renderList()
   notice.textContent=name+' kaydedildi.'
  }catch{notice.textContent='Kaydedilemedi. JSON dosyası indirin.'}
 }
 el('boardSize').onchange=e=>{
  const n=Number(e.target.value),board=recenter(build.board,size,n)
  if(!board){
   notice.textContent='Bazı parçalar dışarı taşıyor. Önce merkeze yaklaştırın.'
   e.target.value=size
   return
  }
  restore({size:n,board,recent})
 }
 el('fresh').onclick=()=>{
  if(!build.board.length||confirm(tr('Tahta temizlensin mi? Önce saklamak istediğiniz yapıyı kaydedin.')))restore({size,board:[],recent})
 }
 el('export').onclick=()=>download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'pitpit.json')
 el('photo').onclick=()=>{
  reset()
  document.body.classList.add('photo')
  controls.mouseButtons.LEFT=controls.mouseButtons.RIGHT
  controls.touches.ONE=0
 }
 el('back').onclick=()=>{
  document.body.classList.remove('photo')
  controls.mouseButtons.LEFT=null
  controls.touches.ONE=null
 }
 el('shot').onclick=()=>{
  draw()
  renderer.domElement.toBlob(blob=>blob?download(blob,'pitpit.png'):warn('Fotoğraf oluşturulamadı.'),'image/png')
 }
 catalog(()=>recent,choose)
 return {resume,persist,remember({type,color,r}){
  recent=[{type,color,r},...recent.filter(p=>p.type!==type||p.color!==color)].slice(0,3)
 }}
}
