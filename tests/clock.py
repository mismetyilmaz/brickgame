from assembly import drag_structure
import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='no-preference',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(95000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo'); p.click('#soloFree')
    p.click('#begin')
    p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
        renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false}""")
    p.on('pageerror',lambda e:print(e,e.stack))
    p.evaluate("""async()=>{
     const m=await(await fetch('./models/kehribar.json')).json()
     window.loadMill=n=>localStorage.setItem('pitpit:model:kehribar.json',JSON.stringify({
      signature:JSON.stringify(m.pieces),board:m.pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
     window.placeNext=()=>{
      const click=id=>document.getElementById(id).click()
      click('hint');click('assist')
      for(let i=0;i<4&&!document.querySelector('#assist').hidden;i++){
       click('assist')
       if(!document.querySelector('#assist').hidden)click('rotate')
      }
     }
     const {scene}=await import('./js/scene.js')
     window.angle=()=>scene.getObjectByName('minute').rotation.y
    }""")
    def load(n):
        p.evaluate("n=>loadMill(n)",n)
        p.click('#models')
        p.locator('#modelList button').filter(has_text='Kehribar').click()
        p.click('#confirmRule')
        p.wait_for_selector('#modelMenu',state='hidden')
        print(p.inner_text('#progress'))
    load(495)
    p.evaluate('placeNext()')
    assert p.inner_text('#progress').startswith('2/4')
    load(570)
    p.evaluate('placeNext()')
    p.wait_for_selector('#millAction')
    for part in ('Body','Rotor'):
        p.click('#millAction')
        if part=='Body' and os.getenv('SHOT'):p.locator('#basketDialog').screenshot(path='/workspace/kadran-sepeti.png')
        assert p.inner_text('#basketSize')=='0 / 30'
        p.click('#mount'+part)
        drag_structure(p,part=='Rotor')
        print(part,p.inner_text('#progress'))
    assert p.inner_text('#progress').startswith('4/4')
    p.wait_for_function('a=>angle()!==a',arg=p.evaluate('angle()'))
    p.click('#pauseMill')
    p.evaluate('placeNext()')
    assert p.locator('#meter').evaluate('m=>m.value')==574
    stopped=p.evaluate('angle()')
    p.wait_for_timeout(300)
    assert p.evaluate('angle()')==stopped
    load(707)
    if os.getenv('SHOT'):
        p.evaluate("""async()=>{
         const {camera,controls,renderer,draw}=await import('./js/scene.js')
         renderer.setPixelRatio(1.2)
         controls.target.set(0,19,0);camera.position.set(19,28,62)
         camera.zoom=(camera.top-camera.bottom)/54;camera.updateProjectionMatrix();controls.update();draw()
        }""")
        p.wait_for_timeout(700)
        p.screenshot(path='/workspace/kehribar.png',clip=dict(x=211,y=70,width=590,height=574))
    p.reload()
    p.click('#continueGame')
    p.wait_for_function('document.querySelector("#meter").value===707')
    print('living OK')
