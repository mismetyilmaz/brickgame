from playwright.sync_api import sync_playwright
import os, shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[]
 def player(name,code=''):
  p=b.new_page(ignore_https_errors=True,viewport={'width':980,'height':700})
  p.set_default_timeout(60000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda e:print(name,e.type,e.text[:250]) if e.type in ['warning','error'] and 'GPU' not in e.text else None)
  p.route('**/firebase-config.js',lambda route:route.fulfill(content_type='text/javascript',body="""export const firebaseConfig={apiKey:'demo',projectId:'demo-pitpit',databaseURL:'https://demo-pitpit-default-rtdb.firebaseio.com',appId:'demo',emulator:true}"""))
  p.goto(os.getenv('PITPIT_URL','http://localhost:8080/')+('?room='+code if code else ''))
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false}""")
  if not code:p.click('#together')
  p.fill('#nick',name)
  return p
 def click(p,id):p.locator('#'+id).evaluate('b=>b.click()')
 a=player('Ada')
 click(a,'createRoom')
 a.wait_for_selector('#players div')

 a.wait_for_selector('#roomId')
 code=a.inner_text('#roomId').split()[-1]
 c=player('Can',code)
 assert c.input_value('#code')==code
 click(c,'joinRoom')
 c.wait_for_selector('#roomId')
 a.wait_for_function("document.querySelectorAll('#players div').length===2")

 a.select_option('#roomModel','agac.json')
 a.select_option('#sky','1')
 c.wait_for_function("document.querySelector('#sky').value==='1' && document.querySelector('#roomModel').value==='agac.json'")
 if os.getenv('PITPIT_SCREEN'): a.screenshot(path=os.environ['PITPIT_SCREEN'])
 for p in [a,c]:click(p,'ready')
 a.wait_for_function("!document.querySelector('#startGame').disabled")
 click(a,'startGame')
 for p in [a,c]:p.wait_for_selector('.puzzle')
 print('started')
 for p in [a,c]:
  p.evaluate('''async()=>{
  const {scene,camera,animateTable,draw,renderer}=await import('./js/scene.js')
  renderer.setAnimationLoop(null)
  const cat=scene.getObjectByName('Sleeping cat')
  window.eye=cat.getObjectByName('Open eyes')
  window.paw=cat.getObjectByName('Reaching paw')
  window.pieces=scene.children.filter(x=>x.userData.slot!=null)
  window.home=pieces.map(x=>x.position.clone())
  window.changed=()=>pieces.filter((x,i)=>x.position.distanceTo(home[i])>.01)
  window.point=m=>{const pos=m.getWorldPosition(cat.position.clone());if(m.userData.slot!=null)pos.y+=.18;pos.project(camera);return [(1+pos.x)*innerWidth/2,(1-pos.y)*innerHeight/2]}
  let now=performance.now()
  window.advance=n=>{for(let i=0;i<n;i++)animateTable(now+=100,true);draw()}
  window.wake=()=>{for(let i=0;i<2200&&!eye.visible;i++)animateTable(now+=100,true);advance(28)}
  }''')
 a.evaluate('wake()')
 for p in [a,c]:
  p.wait_for_function('changed().length===1',timeout=9000)
  p.evaluate('advance(35)')
  assert p.evaluate('changed()[0].userData.slot')==a.evaluate('changed()[0].userData.slot')
  p.mouse.click(*p.evaluate('point(changed()[0])'))
  print(p.inner_text('#info'))
  assert 'kediyi sev' in p.inner_text('#info')
 c.mouse.click(*c.evaluate('point(eye.parent)'))
 for p in [a,c]:
  p.wait_for_function('changed().length===0',timeout=9000)
  p.evaluate('advance(15)')
  assert p.evaluate('!eye.visible&&pieces.every(m=>m.visible)')
 assert not errors,errors
 print('coop release OK')
