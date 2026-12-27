from playwright.sync_api import sync_playwright
import os, shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[]
 def player(name,code=''):
  p=b.new_page(reduced_motion='reduce',ignore_https_errors=True,viewport={'width':980,'height':700})
  p.set_default_timeout(100000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda e:print(name,e.type,e.text[:250]) if e.type in ['warning','error'] and 'GPU' not in e.text else None)
  p.route('**/firebase-config.js',lambda route:route.fulfill(content_type='text/javascript',body="""export const firebaseConfig={apiKey:'demo',projectId:'demo-pitpit',databaseURL:'https://demo-pitpit-default-rtdb.firebaseio.com',appId:'demo',emulator:true}"""))
  p.goto('http://localhost:8080/'+('?room='+code if code else ''))
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false}""")
  if not code:
   p.click('#solo'); p.click('#soloFree')
   p.click('#begin')
   p.evaluate("""async()=>{
    const {fitModel}=await import('./js/models.js')
    const m=fitModel(await (await fetch('./models/kosk.json')).json())
    localStorage.setItem('pitpit:model:kosk.json',JSON.stringify({signature:JSON.stringify(m.pieces),
      board:m.pieces.slice(0,m.shellCount).map((p,id)=>({...p,id}))}))
   }""")
   p.click('#models')
   p.locator('#modelList button').filter(has_text='Kış köşkü').click()
   p.click('#confirmRule')
   p.wait_for_selector('#door')
   p.click('#online')
  else:assert p.input_value('#code')==code
  p.fill('#nick',name)
  return p
 a=player('Ada')
 a.click('#carryRoom')
 a.wait_for_selector('#returnGame')
 code=a.inner_text('#roomId').split()[-1]
 a.click('#returnGame')
 print('transfer OK')
 c=player('Can',code)
 c.click('#joinRoom')
 c.wait_for_selector('#door')
 c.click('#door')
 print('guest inside')
 assert a.inner_text('#door')=='İçeri gir'
 a.click('#hint')
 a.click('#assist')
 a.click('#pack')
 c.wait_for_function("document.querySelector('#basketCount').textContent==='1'")
 c.click('#hint')
 c.click('#basketList button')
 c.wait_for_selector('#putBack')
 c.evaluate("""()=>{
  const el=id=>document.getElementById(id)
  for(let i=0;i<4&&!el('assist').hidden;i++){
   el('assist').click()
   if(!el('assist').hidden)el('rotate').click()
  }
 }""")
 for p in (a,c):p.wait_for_function("document.querySelector('#meter').value===1211")
 assert not errors,errors
 print('shared interior OK')
