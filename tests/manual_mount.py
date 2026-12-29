import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(ignore_https_errors=True,has_touch=True,viewport={'width':390,'height':800})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)) or print(e))
 p.goto(os.getenv('PITPIT_URL','http://localhost:8111/'))
 p.wait_for_selector('#solo')
 def resume():
  p.reload()
  p.click('#continueGame',timeout=60000)
  p.wait_for_function("phase.textContent.startsWith('10/30')")
 p.evaluate("""async()=>{
 const file='sonbaharevi.json',m=await (await fetch('./models/'+file)).json()
 const board=m.pieces.map((p,id)=>({...p,id})).filter(p=>p.phase<=9)
 localStorage.setItem('pitpit:tutorial','1')
 localStorage.setItem('pitpit:active',file)
 localStorage.setItem('pitpit:model:'+file,JSON.stringify({board,signature:JSON.stringify(m.pieces)}))
 }""")
 resume()
 assert not p.query_selector('#assembly')
 print('Legacy OK')
 p.evaluate("""()=>{
 const k='pitpit:model:sonbaharevi.json',s=JSON.parse(localStorage.getItem(k))
 if(s.mounted!==9)throw Error(s.mounted)
 s.board=JSON.parse(s.signature).map((p,id)=>({...p,id})).filter(p=>p.phase<=10)
 localStorage.setItem(k,JSON.stringify(s))
 }""")
 resume()
 p.wait_for_selector('#assembly')
 p.wait_for_timeout(1200)
 p.screenshot(path='/tmp/mount.png')
 p.touchscreen.tap(40,490)
 assert p.query_selector('#assembly')
 p.touchscreen.tap(195,272)
 p.wait_for_function("phase.textContent.startsWith('11/30')")
 assert p.evaluate("JSON.parse(localStorage.getItem('pitpit:model:sonbaharevi.json')).mounted===10")
 assert not errors,errors
 print('Resume OK')
