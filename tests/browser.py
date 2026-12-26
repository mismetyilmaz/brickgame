"""Run with Playwright and Chromium against a local static server."""
from playwright.sync_api import sync_playwright
import os, shutil
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 url=os.getenv('PITPIT_URL','http://localhost:8080/')
 errors=[]
 def page(width,height):
  p=browser.new_page(ignore_https_errors=True,viewport={'width':width,'height':height},has_touch=width<600)
  p.set_default_timeout(75000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
  return p
 p=page(390,844)
 p.goto(url)
 p.click('#quickLang')
 assert p.inner_text('#solo')=='Play solo'
 p.click('#solo'); p.click('#soloFree')
 assert p.inner_text('#begin')=='Start building'
 p.click('#skip')
 p.click('#musicButton')
 p.check('[data-opt=rain]')
 p.check('[data-opt=fire]')
 assert p.locator('#track option').count()==8
 p.click('#playSong')
 assert p.get_attribute('#playSong','aria-label')=='Pause'
 p.click('#previousSong')
 assert p.input_value('#track')=='7'
 p.click('#nextSong')
 assert p.input_value('#track')=='0'
 p.select_option('#track','3')
 p.click('#repeatSong')
 p.click('#playSong')
 assert p.get_attribute('#playSong','aria-label')=='Play'
 p.click('#mixClose')
 p.click('#gear')
 p.check('[data-opt=symbols]')
 p.select_option('[data-opt=quality]','low')
 p.check('[data-opt=reduced]')
 p.click('#done')
 p.select_option('#kind','Plaka')
 for i in range(2):p.touchscreen.tap(190,428)
 print(p.inner_text('#info'))
 assert 'Piece placed' in p.inner_text('#info')
 p.reload()
 p.click('#solo'); p.click('#soloFree')
 p.wait_for_function("document.documentElement.lang==='en'")
 assert p.inner_text('#models')=='Models'
 assert p.locator('#colors span').count()==12
 p.click('#gear')
 p.select_option('[data-opt=lang]','tr')
 p.click('#done')
 assert p.inner_text('#models')=='Modeller'
 p.click('#models')
 p.wait_for_selector('#modelList button')
 assert p.locator('#modelList button').count()>=6
 p.locator('#modelList button').first.click()
 p.click('#confirmRule')
 p.wait_for_selector('.puzzle')
 print(p.inner_text('#progress'))
 for w,h in [(390,844),(844,390)]:
  p.set_viewport_size({"width":w,"height":h})
  assert not p.is_visible('#hint') and not p.is_visible('#all')
  box=p.locator("footer").bounding_box()
  assert not any(p.is_visible(s) for s in ['#select','#guide','#rotate','#putBack'])
  for selector in ['#fold','#progress']:
   rect=p.locator(selector).bounding_box()
   assert box['y']<=rect['y'] and rect['y']+rect['height']<=box['y']+box['height']
  p.click('#fold')
  assert p.is_visible('#hint') and p.is_visible('#all')
  p.click('#all')
  assert box["y"]>h*.65 and box["y"]+box["height"]<=h and box["x"]+box["width"]<=w,box
 assert 'Kakao' in p.inner_text('#detail')
 p.close()
 p=page(1100,740)
 p.add_init_script("""(()=>{
 const board=Array.from({length:500},(_,i)=>({x:i%14,z:Math.floor(i/14)%14,y:3*Math.floor(i/196),r:0,type:0,color:['#ef775d','#35836a','#ffbd42'][i%3]}))
 localStorage.setItem('pitpit:v1:auto',JSON.stringify({board,version:1,size:14,recent:[]}))
 localStorage.setItem('pitpit:solo','1')
 })()""")
 p.goto(url)
 p.click('#continueGame')
 p.wait_for_selector('#loading',state='hidden')
 metrics=p.evaluate("""async()=>{
 const {scene,renderer,draw}=await import('./js/scene.js')
 draw()
 return {count:scene.children.filter(m=>m.isInstancedMesh&&m.instanceColor).reduce((n,m)=>n+m.count,0),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
 }""")
 print(metrics)
 assert metrics['count']==500
 p.click('#remove')
 p.mouse.click(550,370)
 p.wait_for_function("JSON.parse(localStorage['pitpit:v1:auto']).board.length===499")
 p.click('#undo')
 p.wait_for_function("JSON.parse(localStorage['pitpit:v1:auto']).board.length===500")
 print('500 pieces, picking and undo OK')
 browser.close()
 assert not errors,errors
