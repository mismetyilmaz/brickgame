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
  p.goto(os.getenv('PITPIT_URL','http://localhost:8080/')+('?room='+code if code else ''))
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false}""")
  if not code:
   p.click('#solo'); p.click('#soloFree')
   p.click('#begin')
   p.evaluate("""async()=>{const {fitModel}=await import('./js/models.js');const {pieces}=fitModel(await (await fetch('./models/agac.json')).json());localStorage.setItem('pitpit:model:agac.json',JSON.stringify({signature:JSON.stringify(pieces),basket:[0,1,2,3,4],board:[]}))}""")
   p.click('#models')
   p.locator('#modelList button').first.click()
   p.click('#confirmRule')
   p.wait_for_selector('.puzzle')
   p.click('#online')
  else:assert p.input_value('#code')==code
  p.fill('#nick',name)
  p.evaluate("""()=>{
   window.flashed=false
   new MutationObserver(()=>{
    if(document.querySelector('#waiting').offsetWidth)window.flashed=true
   }).observe(document.querySelector('#lobby'),{subtree:true,attributes:true})
  }""")
  return p
 a=player('Ada')
 a.click('#carryRoom')
 a.wait_for_selector('#returnGame')
 code=a.inner_text('#roomId').split()[-1]
 a.click('#returnGame')
 c=player('Can',code)
 c.click('#joinRoom')
 def count(n):
  for p in (a,c):p.wait_for_function('n=>+document.querySelector("#basketCount").textContent===n',arg=n,timeout=25000)
 count(5)
 assert not any(p.evaluate('window.flashed') for p in (a,c))
 a.click('#basketButton')
 a.locator('#basketList button').filter(has_text='×4').click()
 count(4)
 a.click('#basketButton')
 a.locator('#basketList button').filter(has_text='×1').click()
 a.wait_for_selector('#basketDialog',state='hidden')
 count(4)
 c.click('#basketButton')
 assert c.inner_text('#basketList strong')=='×4'
 c.click('#basketClose')
 a.click('#putBack')
 count(5)
 a.click('#basketButton')
 a.click('#unpack')
 a.locator('#basketList button').filter(has_text='×1').click()
 count(4)
 a.click('#basketClose')
 print('swap OK')
 for i,p in enumerate((a,c)):
  p.click('#basketButton')
  p.click('#basketList button')
  count(3-i)
  p.wait_for_selector('#stackCount')
 for p in (a,c):
  assert p.inner_text('#stackCount')=='3×'
 for i,p in enumerate((a,c)):
  p.evaluate("()=>{document.querySelector('#hint').click();document.querySelector('#assist').click()}")
  count(1-i)
  p.wait_for_selector('#stackCount')
 for p in (a,c):
  assert p.inner_text('#stackCount')=='1×'
  assert p.locator('#meter').evaluate('m=>m.value')==2
 assert not errors,errors
 print('shared stack OK')
