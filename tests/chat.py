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
  p.goto('http://localhost:8080/'+('?room='+code if code else ''))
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
 c.set_viewport_size({'width':390,'height':844})
 click(a,'chatToggle')
 for text in ['Selam Can!', 'R tuşuyla döndürebilirsin 🌿']:
  a.fill('#chatText',text)
  a.press('#chatText','Enter')
  a.wait_for_function("!document.getElementById('chatText').value")
 c.wait_for_function("document.querySelector('#unread').textContent==='2'")
 c.click('#chatToggle')
 assert not c.is_visible('#unread')
 assert c.locator('#chatLog article').count()==2
 c.fill('#chatText','<b>Merhaba</b> & 🌱')
 c.click('#sendChat')
 a.wait_for_function("document.querySelectorAll('#chatLog article').length===3")
 assert a.locator('#chatLog p').last.inner_text()=='<b>Merhaba</b> & 🌱'
 assert not a.is_visible('#unread')
 assert not c.is_visible('#unread')
 c.press('#chatText','Escape')
 a.fill('#chatText','Tak')
 a.press('#chatText','Enter')
 c.wait_for_function("document.querySelector('#unread').textContent==='1'")
 c.click('#chatToggle')
 assert c.locator('#chatLog p').last.inner_text()=='Tak'
 print('chat notifications, literal text, shortcuts OK')
 if os.getenv('CHAT_SCREEN'):
  c.screenshot(path='/tmp/chat-mobile.png')
  a.screenshot(path='/tmp/chat-desktop.png')
 click(a,'closeChat')
 click(c,'closeChat')
 click(c,'online')
 click(c,'leave')
 c.wait_for_timeout(1200)
 click(a,'online')
 click(a,'leave')
 a.wait_for_timeout(1200)
 b.close()
 assert not errors, errors
