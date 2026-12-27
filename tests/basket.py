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
   p.click('#models')
   p.locator('#modelList button').first.click()
   p.click('#confirmRule')
   p.wait_for_selector('.puzzle')
   for i in range(5):place(p)
   p.click('#online')
   p.mouse.click(10,300)
   assert not p.is_visible('#lobby')
   p.click('#online')
  else:assert p.input_value('#code')==code
  p.fill('#nick',name)
  return p
 def place(p):
  p.evaluate("""()=>{
   const el=id=>document.getElementById(id)
   el('hint').click()
   el('assist').click()
   for(let r=0;r<4&&!el('assist').hidden;r++){
    el('assist').click()
    if(!el('assist').hidden)el('rotate').click()
   }
  }""")
 a=player('Ada')
 saved=a.evaluate("localStorage['pitpit:model:agac.json']")
 assert a.locator('#meter').evaluate('m=>m.value')==5
 print('solo OK')
 if os.getenv('SCREEN'):a.locator('#lobby').screenshot(path=os.environ['SCREEN'])
 a.mouse.click(10,300)
 a.click('#hint')
 a.click('#assist')
 a.click('#pack')
 a.click('#online')
 a.click('#carryRoom')
 a.wait_for_selector('#returnGame')
 code=a.inner_text('#roomId').split()[-1]
 a.mouse.click(10,300)
 a.wait_for_selector('#lobby',state='hidden')
 print('room OK')
 c=player('Can',code)
 c.click('#joinRoom')
 for p in (a,c):
  p.wait_for_function("document.querySelector('#meter').value===5")
  assert p.inner_text('#step').startswith('Kat 2 /')
 print('guest OK')
 def count(n):
  for p in (a,c):p.wait_for_function(f'document.getElementById("basketCount").textContent==="{n}"',timeout=16000)
 def pack(p):
  p.click('#hint')
  p.click('#assist')
  p.click('#pack',timeout=8000)
 count(1)
 a.click("#basketButton")
 a.click("#unpack")
 a.click("#basketList button")
 count(0)
 a.click("#basketClose")
 pack(a)
 count(1)
 print('packed')
 c.click('#hint')
 if not c.is_visible('#basketDialog'):c.click('#basketButton')
 c.click('#basketList button')
 count(0)
 c.wait_for_selector('#putBack',timeout=7000)
 place(c)
 for p in (a,c):p.wait_for_function("document.querySelector('#meter').value===6",timeout=15000)
 print('placed')
 pack(a)
 count(1)
 c.click('#basketButton')
 c.click('#unpack')
 c.click('#basketList button')
 count(0)
 assert not errors,errors
 print('return OK')
 def positions(p):
  return p.evaluate("""async()=> (await import('./js/scene.js')).scene.children.filter(m=>m.userData.slot!=null).map(m=>[m.position.x,m.position.z])""")
 old=positions(a)
 a.click('#tidy')
 c.wait_for_timeout(1200)
 assert old!=positions(a) and positions(a)==positions(c)
 print('shared tidy OK')
