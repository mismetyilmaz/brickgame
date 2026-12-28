import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_context(ignore_https_errors=True,viewport={'width':390,'height':800}).new_page()
 p.set_default_timeout(100000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
 p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
 url=os.getenv('PITPIT_URL','http://localhost:8111/')
 p.goto(url+'?debug=1&tower=1')
 p.wait_for_function("document.querySelector('#models').textContent==='Hedefe tak'&&!document.querySelector('#models').hidden")
 assert p.inner_text('#phase').startswith('10/12')
 p.evaluate("""async()=>{
  const {scene,camera,controls,renderer}=await import('./js/scene.js')
  renderer.render=()=>{}
  window.tower=scene.getObjectByName('Bulutların Üzerinde')
  window.lift=tower.getObjectByName('Asansör 0')
  window.pose=()=>[camera.zoom,...camera.position.clone().sub(controls.target).normalize().toArray(),...controls.target.toArray()]
 }""")
 p.click('#models')
 assert p.inner_text('#phase').startswith('11/12')
 p.click('#fold')
 before=p.evaluate('pose()')
 p.click('#followTrain')
 assert p.evaluate('pose()')!=before
 p.click('#followTrain')
 print(before,p.evaluate("pose()"))
 assert max(abs(x-y) for x,y in zip(before,p.evaluate('pose()')))<.001
 p.click('#pauseMill')
 y=p.evaluate('lift.position.y')
 p.wait_for_timeout(250)
 assert y==p.evaluate('lift.position.y')
 p.click('#pauseMill')
 p.wait_for_function('y=>lift.position.y!==y',arg=y)
 p.set_viewport_size({'width':1200,'height':800})
 p.click('#online')
 p.click('[data-job=all]')
 assert p.evaluate('tower.scale.x===.56 && meter.value===meter.max')
 assert not errors,errors
 print('Tower OK')
