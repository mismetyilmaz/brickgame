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
   p.click('#solo')
   p.click('#begin')
   p.click('#models')
   p.locator('#modelList button').first.click()
   p.wait_for_selector('.puzzle')
   for i in range(5):place(p)
   p.click('#online')
   p.mouse.click(10,300)
   assert not p.is_visible('#lobby')
   p.click('#online')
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
 place(c)
 for p in (a,c):p.wait_for_function("document.querySelector('#meter').value===6")
 assert a.evaluate("localStorage['pitpit:model:agac.json']")==saved
 assert a.evaluate("localStorage['pitpit:active']")=='agac.json'
 assert not errors,errors
 print('transfer OK')
 for p in (c,a):
  p.click('#online')
  p.click('#leave')
  p.wait_for_function("!sessionStorage.getItem('pitpit:room')")
  p.wait_for_timeout(1300)
 a.wait_for_selector('#online')
 a.click('#online')
 a.wait_for_selector('#recentRooms button')
 print(a.inner_text('#recentRooms'))
 a.click('#recentRooms button')
 a.wait_for_function("document.querySelector('#meter').value===6")
 a.click('#online')
 assert a.inner_text('#roomId').endswith(code)
 print('restore OK')
 a.on('dialog',lambda dialog:dialog.accept())
 a.click('#eraseRoom')
 a.wait_for_function("!localStorage.getItem('pitpit:recent:'+document.querySelector('#roomId').textContent.split(' ').pop())")
 assert not errors,errors
 print('delete OK')
