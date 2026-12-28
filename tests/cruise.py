import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_context(ignore_https_errors=True,viewport={'width':390,'height':800}).new_page()
 p.set_default_timeout(120000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
 p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
 url=os.getenv('PITPIT_URL','http://localhost:8111/')
 p.goto(url+'?debug=1&cruise=1')
 p.wait_for_function("document.querySelector('#models').textContent==='Hedefe tak'&&!document.querySelector('#models').hidden")
 assert p.inner_text('#phase').startswith('4/20')
 p.evaluate("""async()=>{
  const {scene,renderer}=await import('./js/scene.js')
  renderer.render=()=>{}
  window.port=scene.getObjectByName('Grand Ocean')
  window.ship=port.getObjectByName('Grand Ocean hull')
 }""")
 p.click('#models')
 assert p.inner_text('#phase').startswith('5/20')
 p.click('#fold')
 p.click("#cutaway")
 assert p.inner_text("#cutaway")=="Kesiti kapat"
 p.click("#cutaway")
 p.click('#followTrain')
 p.click('#portView button')
 p.click('#pauseMill')
 z=p.evaluate('ship.position.y')
 p.wait_for_timeout(250)
 assert z==p.evaluate('ship.position.y')
 p.click('#pauseMill')
 p.wait_for_function('z=>ship.position.y!==z',arg=z)
 p.set_viewport_size({'width':1200,'height':800})
 p.click('#online')
 p.click('[data-job=all]')
 assert p.evaluate('port.scale.x===.296 && ship.parent.visible && meter.value===meter.max')
 p.click("#goDive")
 p.click("#portView button")
 assert not errors,errors
 print('Cruise OK')
