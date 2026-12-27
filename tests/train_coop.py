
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
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false;renderer.setAnimationLoop(null);renderer.render=()=>{}}""")
  if not code:
   p.click('#solo'); p.click('#soloFree')
   p.click('#begin')
   p.evaluate("""async()=>{
    const {fitModel}=await import('./js/models.js')
    const m=fitModel(await (await fetch('./models/sonbahar.json')).json())
    localStorage.setItem('pitpit:model:sonbahar.json',JSON.stringify({signature:JSON.stringify(m.pieces),
      board:m.pieces.slice(0,1274).map((p,id)=>({...p,id}))}))
   }""")
   p.click('#models')
   p.locator('#modelList button').filter(has_text='Sonbahar').click()
   p.click('#confirmRule')
   p.wait_for_selector('#millAction')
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
 c.wait_for_selector('#millAction')
 for i,p in enumerate((a,c,a)):
  p.click('#millAction')
  p.click(['#mountBody','#mountRotor','#mountCargo'][i])
  x,y=p.evaluate("""async i=>{
    const {camera}=await import('./js/scene.js')
    const {Vector3}=await import('three')
    const q=new Vector3(10-10*i,1.3,16).project(camera)
    camera.updateMatrixWorld();return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2]
  }""",i)
  p.mouse.move(x-60,y+50)
  p.mouse.down()
  p.mouse.move(x,y,steps=4)
  p.mouse.up()
  print(i,x,y,p.inner_text('#progress'),p.inner_text('#millAction'),p.inner_text('#warning'))
  for tab in (a,c):
   tab.wait_for_function('n=>document.querySelector("#meter").value===n',arg=1275+i)
 for tab in (a,c):
  assert tab.inner_text('#progress').startswith('4/6')
  assert tab.evaluate("async()=>(await import('./js/scene.js')).scene.getObjectByName('Engine').visible")
 assert not errors,errors
 print('shared assembly OK')
