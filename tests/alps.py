import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(ignore_https_errors=True,viewport={'width':940,'height':730})
    errors=[]
    p.on('pageerror',lambda e:print(e) or errors.append(str(e)))
    p.set_default_timeout(60000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo');p.click('#soloFree');p.click('#begin')
    p.evaluate("""async()=>{
        const {scene,renderer}=await import('./js/scene.js')
        window.renderOnce=renderer.render.bind(renderer);renderer.render=()=>{};renderer.setPixelRatio(.75)
        renderer.shadowMap.enabled=false
        window.alps=()=>scene.getObjectByName('Alpler')
        const {pieces}=await (await fetch('./models/alpler.json')).json()
        window.saveAlps=n=>localStorage.setItem('pitpit:model:alpler.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        saveAlps(pieces.findIndex(p=>p.phase===6)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Alpler Teleferik').click()
    p.click('#confirmRule')

    assert p.inner_text('#phase').startswith('5/8')
    assert p.is_visible('#followTrain') and p.is_visible('#needs')
    p.evaluate("""async()=>{
      const {renderer,controls,scene,atmosphere}=await import('./js/scene.js')
      const {prefs}=await import('./js/preferences.js')
      prefs.reduced=false
      window.cabin=()=>alps().children.find(m=>m.isGroup&&m.position.z===-10)
      window.startX=cabin().position.x
      window.controls=controls
      window.env=atmosphere
    }""")
    p.wait_for_function('cabin().visible && cabin().position.x!==startX')
    p.click('#followTrain')
    p.wait_for_function('Math.abs(controls.target.x-cabin().position.x)<.01')
    p.click('#pauseMill')
    x=p.evaluate('cabin().position.x')
    p.wait_for_timeout(250)
    assert p.evaluate('cabin().position.x')==x
    p.click('#followTrain')
    p.click('#pauseMill')
    p.evaluate("""()=>{
      document.querySelector('#hint').click()
      document.querySelector('#assist').click()
      document.querySelector('#assist').click()
    }""")
    p.wait_for_function("document.querySelector('#phase').textContent.startsWith('6/8')")
    p.evaluate("env(2)")
    p.wait_for_function("""()=>{
      let lit=false
      alps().traverse(m=>{if(m.material?.emissive?.getHex()===0xff9e26)lit=true})
      return lit
    }""")
    p.set_viewport_size({'width':390,'height':800})
    p.wait_for_selector('#layerStrip strong')
    p.click('#fold')
    assert p.is_visible('#followTrain') and p.is_visible('#pauseMill')
    assert not errors,errors
    print('Alps OK')
