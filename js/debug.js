import {library,matches,same} from './models.js'
import {unlock} from './guide.js'

const el=id=>document.getElementById(id)
const phaseOf=(m,id)=>m.pieces[id].phase??(m.shellCount&&id>=m.shellCount?2:1)
const at=(stage,p)=>[stage,p.x,p.y,p.z].join('/')
function plan(m,board){
 const placed=new Map(board.map(p=>[at(phaseOf(m,p.id),p),p]))
 const rows=m.pieces.map((p,id)=>{
  const phase=phaseOf(m,id),q=placed.get(at(phase,p))
  return {p,id,phase,done:!!q&&matches(q,p)}
 })
 const phases=[...new Set(rows.map(r=>r.phase))]
 const current=rows.find(r=>!r.done)?.phase??phases.at(-1)
 return {rows,phases,current}
}

function checkpoint(m,rows,action,phase,y,fish){
 const selected=rows.filter(r=>r.phase===phase)
 const inside=!!m.shellCount&&phase===2
 let targets=rows.filter(r=>r.phase<phase)
 if(action==='turtle'){
  const pair=[0,1].map(i=>rows.filter(r=>r.p.part==='turtle'+i))
  const chosen=pair[fish],other=pair[1-fish],last=chosen.at(-1)
  const board=rows.filter(r=>r.phase<5).map(({p,id})=>({...p,id}))
  // Mix the two identical sets, including the final brick.
  chosen.forEach(({p,id},i)=>{
   if(!same(p,other[i].p))throw Error('Kaplumbağa parçaları eşleşmiyor.')
   if(i<chosen.length-1)board.push({...p,id:i%2?id:other[i].id})
   if(p.y===0)board.push({...other[i].p,id:i%2?other[i].id:id})
  })
  return {board,last:other.at(-1).id,target:last.id}
 }
 if(action==='fish'){
  const part='fish'+fish
  const chosen=rows.filter(r=>r.p.part===part)
  const last=chosen.at(-1)
  const board=rows.filter(r=>r.phase<3||r.phase===3&&r.p.part<=part&&r!==last).map(({p,id})=>({...p,id}))
  // Exchange identical white bricks across two fish to reproduce the original bug.
  const white=board.find(p=>p.part===part&&p.color==='#fff3d7')
  const other=rows.find(r=>r.p.part==='fish'+((fish+1)%6)&&same(r.p,white))
  const swapped=board.find(q=>q.id===other.id)
  if(swapped)swapped.id=white.id
  white.id=other.id
  return {board,last:last.id}
 }
 if(action==='all')targets=rows
 if(action==='stage')targets.push(...selected)
 if(action==='layer'||action==='jump')targets.push(...selected.filter(r=>r.p.y<y||action==='layer'&&r.p.y===y))
 let last
 if(action==='last'){
  const ordered=selected.slice().sort((a,b)=>a.p.y-b.p.y)
  last=ordered.pop().id
  targets.push(...ordered)
 }
 return {board:targets.map(({p,id})=>({...p,id})),inside,last}
}

function supply(rows,phase,y,board,basket){
 const used=new Set(board.map(p=>p.id))
 const pool=rows.filter(r=>r.phase===phase&&!used.has(r.id))
 const ready=pool.filter(r=>basket.includes(r.id))
 const result=[]
 for(const r of rows){
  if(r.phase!==phase||r.p.y!==y||r.done)continue
  const item=ready.find(s=>!result.includes(s.id)&&same(s.p,r.p))||
   pool.find(s=>!result.includes(s.id)&&same(s.p,r.p))
  if(item)result.push(item.id)
  if(result.length===30)break
 }
 return result
}

export async function panel(game,build){
 const open=el('online'),apply=el('models')
 open.textContent='Test'
 apply.textContent='Hedefe tak'
 apply.hidden=true
 el('goHome').onclick=()=>location.assign('./')
 const dialog=document.createElement('dialog')
 dialog.id='lab'
 dialog.innerHTML=`
 <style>
 #lab{width:min(410px,94vw);max-height:88dvh;overflow:auto;padding:18px;color:#49372d}
 #lab h2{margin:0;font-size:21px;color:#286751}
 #lab p{font-size:14px;margin:6px 0 14px;line-height:1.45}
 #lab button,#lab select{min-height:44px;width:100%;padding:7px 10px;font-size:14px;border-radius:14px}
 #lab label{font-size:13px;font-weight:700;display:block;min-width:0}
 #lab select{display:block;margin:4px 0 0;background:#fff;border:1px solid #d9c9b9;color:inherit}
 #lab .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:9px 0}
 #lab .primary{background:#34725e;color:#fff}
 #lab .fish{background:#dfefef;border-radius:17px;padding:10px 12px;margin:12px 0}
 #lab .fish button{background:#256778;color:white}
 #lab .fish .pair{align-items:end;margin:0}
 #lab .fish p{margin:7px 0 0;font-size:13px}
 #lab .title{display:flex;align-items:center;justify-content:space-between}
 #lab .title button{width:44px;font-size:22px}
 #lab [hidden]{display:none}
 #lab output{display:block;margin-top:8px;font-size:14px}
 </style>
 <div class="title"><h2>Test atölyesi</h2><button id="labClose" aria-label="Kapat">×</button></div>
 <p>Tek kişilik deneme · Kayıtların etkilenmez. Yenileyince test sıfırlanır.</p>
 <output id="labStatus">Modeller yükleniyor…</output>
 <div id="labBody" hidden>
 <label>Model<select id="labModel"></select></label>
 <div class="fish" id="labFishBox">
 <div class="pair"><label>Balık<select id="labFish"></select></label>
 <button data-job="fish">Balığın son parçasına getir</button></div>
 <div class="pair"><label>Kaplumbağa<select id="labTurtle"><option value="0">1. kaplumbağa</option><option value="1">2. kaplumbağa</option></select></label>
 <button data-job="turtle">Kaplumbağanın son parçasına getir</button></div>
 <p>Son parça eline gelir. Üstteki <b>Hedefe tak</b> düğmesiyle canlıyı yüzdür.</p>
 </div>
 <div class="pair"><label>Kademe<select id="labPhase"></select></label><label>Katman<select id="labLayer"></select></label></div>
 <button class="primary" data-job="jump">Seçilen katmana git</button>
 <div class="pair">
 <button data-job="layer">Katmanı tamamla</button><button data-job="basket">Sepeti doldur</button>
 <button data-job="last">Kademenin son parçasına getir</button><button data-job="stage">Kademeyi tamamla</button>
 </div>
 <button data-job="all">Modeli tamamla</button>
 <p>Atlama ve tamamlama, tahtayı seçtiğin aşamaya göre yeniden kurar. Sepet seçili katmanın eksik parçalarından en fazla 30 tane alır.</p>
 </div>
 <button id="labExit">Normal oyuna dön</button>`
 document.body.append(dialog)
 const model=el('labModel'),stage=el('labPhase'),layer=el('labLayer'),fish=el('labFish')
 const status=el('labStatus')
 const close=()=>{if(game.active)dialog.close();else el('goHome').click()}
 el('labExit').onclick=el('goHome').onclick
 el('labClose').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.showModal()
 const models=await library()
 for(const m of models)model.add(new Option(m.name,m.file))
 const ocean=models.find(m=>m.living==='aquarium')
 model.value=(ocean||models[0]).file
 const selected=()=>models.find(m=>m.file===model.value)
 let data
 function layers(){
  const rows=data.rows.filter(r=>r.phase===+stage.value)
  const levels=[...new Set(rows.map(r=>r.p.y))].sort((a,b)=>a-b)
  layer.replaceChildren(...levels.map((y,i)=>new Option('Katman '+(i+1),y)))
  layer.value=levels.find(y=>rows.some(r=>r.p.y===y&&!r.done))??levels.at(-1)
 }
 function configure(){
  const m=selected()
  data=plan(m,m===game.model?build.board:[])
  stage.replaceChildren(...data.phases.map(n=>new Option(m.shellCount?(n===1?'Dış yapı':'İç mekân'):'Kademe '+n,n)))
  stage.value=data.current
  el('labFishBox').hidden=m!==ocean
  if(m===ocean){
   const parts=[...new Set(m.pieces.map(p=>p.part).filter(v=>v?.startsWith('fish')))]
   fish.replaceChildren(...parts.map((v,i)=>new Option((i+1)+'. balık',i)))
   fish.value=Math.max(0,parts.findIndex(part=>data.rows.some(r=>r.p.part===part&&!r.done)))
  }
  layers()
  status.textContent=''
 }
 model.onchange=configure
 stage.onchange=layers
 open.onclick=()=>{
  if(game.model)model.value=game.model.file
  configure();dialog.showModal()
 }
 apply.onclick=()=>{el('assist').click();apply.hidden=true}
 function run(job){
  const m=selected(),phase=+stage.value,y=+layer.value
  unlock()
  try{
   const fresh=m!==game.model
   if(fresh)game.start(m,null,null,'classic')
   let state
   if(job==='basket'){
    if(phase!==data.current) {
     state=checkpoint(m,data.rows,'jump',phase,y)
     data=plan(m,state.board)
    }else state={}
    state.basket=supply(data.rows,phase,y,state.board||build.board,game.basket)
   }else state=checkpoint(m,data.rows,job,phase,y,job==='turtle'?+el('labTurtle').value:+fish.value)
   game.testState(state)
   apply.hidden=state.last==null||game.held!==state.last
   dialog.close()
   if(job==='basket')el('basketButton').click()
  }catch(error){console.error(error);status.textContent='Bu aşama açılamadı. Başka bir aşama seç.'}
 }
 dialog.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>run(b.dataset.job))
 configure()
 el('labBody').hidden=false
 const params=new URLSearchParams(location.search)
 if(params.get('buyu')==='1'&&models.some(m=>m.living==='wizard')){
  model.value='buyu.json';configure();stage.value='44';layers();run('last');return
 }
 if(params.get('kakao')==='1'&&models.some(m=>m.living==='kakao')){
  model.value='kakao.json';configure();stage.value='9';layers();run('last');return
 }
 if(params.get('ame')==='1'&&models.some(m=>m.living==='ame')){
  model.value='ame.json';configure();stage.value='4';layers();run('last');return
 }
 if(params.get('paris')==='1'&&models.some(m=>m.living==='paris')){
  model.value='paris.json';configure();stage.value='2';layers();run('last');return
 }
 if(params.get('cabin')==='1'&&models.some(m=>m.living==='cabin')){
  model.value='sonbaharevi.json';configure();stage.value='2';layers();run('last');return
 }
 if(params.get('cruise')==='1'&&models.some(m=>m.living==='cruise')){
  model.value='grand.json';configure();stage.value='4';layers();run('last');return
 }
 if(params.get('hotel')==='1'&&models.some(m=>m.living==='hotel')){
  model.value='yasamotel.json';configure();stage.value='10';layers();run('last');return
 }
 if(params.get('tower')==='1'&&models.some(m=>m.living==='tower')){
  model.value='bulut.json';configure();stage.value='10';layers();run('last');return
 }
 if(params.get('valley')==='1'&&models.some(m=>m.living==='valley')){
  model.value='camlibel.json';configure();stage.value='4';layers();run('last');return
 }
 if(params.get('port')==='1'&&models.some(m=>m.living==='port')){
  model.value='liman.json';configure();stage.value='7';layers();run('last');return
 }
 const turtle=params.get('turtle')
 if(ocean&&/^[12]$/.test(turtle)){el('labTurtle').value=Number(turtle)-1;run('turtle');return}
 const quick=params.get('fish')
 if(ocean&&/^[1-6]$/.test(quick)){fish.value=Number(quick)-1;run('fish')}
}
