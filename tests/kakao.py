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
 p.goto(url+'?debug=1&kakao=1')
 p.wait_for_function("document.querySelector('#models').textContent==='Hedefe tak'&&!document.querySelector('#models').hidden")
 assert p.inner_text('#phase').startswith('9/67')
 p.evaluate("""async()=>{
  const {scene,camera,controls,renderer}=await import('./js/scene.js')
  renderer.render=()=>{}
  window.kakao=scene.getObjectByName('Çikolata ve Şekerleme Fabrikası')
  window.pose=()=>[camera.zoom,...camera.position.clone().sub(controls.target).normalize().toArray(),...controls.target.toArray()]
 }""")
 p.click('#models')
 p.wait_for_selector('#assembly')
 p.mouse.move(195,560)
 p.mouse.down()
 p.mouse.move(195,272,steps=5)
 p.mouse.up()
 p.wait_for_selector('#assembly',state='detached')
 p.evaluate("window.lift=kakao.getObjectByName('mix0')")
 assert p.inner_text('#phase').startswith('10/67')
 p.click('#fold')
 before=p.evaluate('pose()')
 p.click('#followTrain')
 assert p.evaluate('pose()')!=before
 p.click('#followTrain')
 print(before,p.evaluate("pose()"))
 assert max(abs(x-y) for x,y in zip(before,p.evaluate('pose()')))<.001
 p.click('#pauseMill')
 y=p.evaluate('lift.rotation.y')
 p.wait_for_timeout(250)
 assert y==p.evaluate('lift.rotation.y')
 p.click('#pauseMill')
 p.wait_for_function('y=>lift.rotation.y!==y',arg=y)
 p.set_viewport_size({'width':1200,'height':800})
 p.click('#online')
 p.click('[data-job=all]')
 assert p.evaluate('kakao.children.length===67 && meter.value===meter.max')
 p.evaluate("""async()=>{
  const {geometry}=await import('./js/bricks.js')
  const {pieces}=await (await fetch('./models/kakao.json')).json()
  const shapes=new Map()
  for(const p of pieces)for(const covered of [true,false])shapes.set(geometry(p.type,covered),p.type)
  const {Color}=await import('three')
  for(const [i,stage] of kakao.children.entries()){
   const expected=pieces.filter(p=>p.phase===i+1).map(p=>p.type+p.color)
   const actual=[]
   stage.traverse(m=>{
    if(!m.isMesh)return
    if(!m.isInstancedMesh||!shapes.has(m.geometry))throw Error('Extra mesh')
    for(let j=0;j<m.count;j++){
     const c=new Color()
     m.getColorAt(j,c)
     actual.push(shapes.get(m.geometry)+'#'+c.getHexString())
    }
   })
   if(expected.sort().join()!==actual.sort().join())throw Error('Mismatch in phase '+(i+1))
  }
 }""")
 assert not errors,errors
 print('Cocoa OK')
