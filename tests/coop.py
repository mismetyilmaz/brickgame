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
  p.evaluate("""async()=>{const {renderer}=await import("./js/scene.js");renderer.setPixelRatio(.35);renderer.shadowMap.enabled=false;renderer.setAnimationLoop(null)}""")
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
 a.click('#roomRule [data-rule=classic]')
 c.wait_for_selector('#roomRule [data-rule=classic][aria-pressed=true]:disabled')
 assert not a.locator('#sky').count()
 c.wait_for_function("document.querySelector('#roomModel').value==='agac.json'")
 if os.getenv('PITPIT_SCREEN'): a.screenshot(path=os.environ['PITPIT_SCREEN'])
 for p in [a,c]:click(p,'ready')
 a.wait_for_function("!document.querySelector('#startGame').disabled")
 click(a,'startGame')
 for p in [a,c]:p.wait_for_selector('.puzzle')
 for p in (a,c):
  p.wait_for_selector('#playRule [data-rule=classic][aria-pressed=true]',state='attached')
 assert c.is_disabled('#playRule [data-rule=relaxed]')
 a.click('#gear')
 a.click('#playRule [data-rule=relaxed]')
 c.wait_for_selector('#playRule [data-rule=relaxed][aria-pressed=true]',state='attached')
 a.click('#done')
 for player,light in [(a,2),(c,1)]:
  player.click('#musicButton')
  player.click(f'[data-light="{light}"]')
  assert player.is_visible('#personalNote')
  player.click('#mixClose')
 for player,light in [(a,2),(c,1)]:
  assert player.evaluate("async()=> (await import('./js/scene.js')).scene.userData.environment")==light
  assert player.evaluate("JSON.parse(localStorage['pitpit:settings']).env")==light
 print('started')
 def count(n):
  for p in [a,c]:
   p.wait_for_function("n=>document.querySelector('#meter').value===n",arg=n)
 for i in range(34):
  p=[a,c][i%2]
  p.wait_for_timeout(350)
  p.evaluate("""()=>{
    const el=id=>document.getElementById(id)
    el('hint').click()
    el('assist').click()
    for(let r=0;r<4&&!el('assist').hidden;r++){
     el('assist').click()
     if(!el('assist').hidden)el('rotate').click()
    }
  }""")
  count(i+1)
  print('match',i+1)
  if i==1:
   click(a,'undo')
   count(1)
   click(a,'redo')
   count(2)
   print('undo redo verified')
 print('completed',a.inner_text('#progress'),c.inner_text('#progress'))
 a.close()
 c.wait_for_function("document.querySelector('#players').textContent.includes('Can · Oda sahibi')")
 click(c,'online')
 print('host transfer OK')
 click(c,'leave')
 c.wait_for_timeout(1500)
 b.close()
 assert not errors, errors
