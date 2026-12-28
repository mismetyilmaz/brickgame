import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_context(ignore_https_errors=True,viewport={'width':390,'height':800}).new_page()
 p.set_default_timeout(40000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
 p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
 url=os.getenv('PITPIT_URL','http://localhost:8101/')
 p.goto(url+'?debug=1&turtle=1')
 p.wait_for_function("document.querySelector('#models').textContent==='Hedefe tak'&&!document.querySelector('#models').hidden")
 p.evaluate("""async()=>{
  const {scene,renderer}=await import('./js/scene.js')
  renderer.render=()=>{}
  window.statusOf=i=>{
   let count=[0,0]
   for(const m of scene.children){
    if(!m.visible)continue
    if(m.userData.p)count[+(m.userData.p.x>=32)]++
    if(m.isInstancedMesh&&m.castShadow&&m.instanceColor)for(let j=0;j<m.count;j++)count[+(m.instanceMatrix.array[j*16+12]>=0)]++
   }
   return [scene.getObjectByName('turtle'+i).visible,scene.getObjectByName('turtle'+(1-i)).visible,count[i],count[1-i]]
  }
 }""")
 for i in [0,1]:
  if i:
   p.set_viewport_size({'width':1200,'height':800})
   p.click('#online');p.select_option('#labTurtle','1');p.click('[data-job=turtle]')
  before=p.evaluate('statusOf',i)
  print('before',before)
  p.click('#models')
  p.wait_for_timeout(500)
  after=p.evaluate('statusOf',i)
  print('after',after)
  assert before[:3]==[False,False,116] and before[3]>0
  assert after==[True,False,0,before[3]]
  p.click('#undo')
  assert p.evaluate('statusOf',i)==before
  p.click('#redo')
  assert p.evaluate('statusOf',i)==after
 assert not errors,errors
