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
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.render=()=>{};renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false}""")
  if not code:
   p.click('#solo'); p.click('#soloFree')
   p.click('#begin')
   p.evaluate("""async()=>{const {fitModel}=await import('./js/models.js');const {pieces}=fitModel(await (await fetch('./models/kafe.json')).json());localStorage.setItem('pitpit:model:kafe.json',JSON.stringify({signature:JSON.stringify(pieces),basket:[0,1,2,3,4,5,6],board:[]}))}""")
   p.click('#models')
   p.locator('#modelList button').filter(has_text='Sıcacık kafe').click()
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
 count(7)
 a.set_viewport_size(dict(width=390,height=800))
 a.click('#basketButton')
 a.click('#basketList button')
 def held(n):
  a.wait_for_function("""n=>{
   const badge=document.querySelector('#heldCard #stackCount')
   return badge && !badge.hidden && badge.textContent===n+'×'
  }""",arg=n,timeout=15000)
  print('held',n,a.evaluate('meter.value'))
 def assist(p):
  p.evaluate("()=>{document.querySelector('#hint').click();document.querySelector('#assist').click()}")
 held(7)
 for n in [6,5,4]:
  assist(a)
  held(n)
 for n in range(5,10):
  assist(c)
  c.click('#pack')
  held(n)
 for n in range(8,0,-1):
  assist(a)
  held(n)
 count(0)
 assist(a)
 for p in (a,c):
  p.wait_for_function("document.querySelector('#meter').value===12",timeout=15000)
 assert not errors,errors
 print('live stack OK')
