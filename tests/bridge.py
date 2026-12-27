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
        window.bridge=()=>scene.getObjectByName('Boğaziçi')
        const {pieces}=await (await fetch('./models/bogazici.json')).json()
        window.saveBridge=n=>localStorage.setItem('pitpit:model:bogazici.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        saveBridge(pieces.findIndex(p=>p.phase===6)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='15 Temmuz').click()
    p.click('#confirmRule')

    assert p.inner_text('#phase').startswith('5/7')
    assert p.locator('#needs strong').first.is_visible()
    p.evaluate("""()=>{
      const press=id=>document.getElementById(id).click()
      press('hint');press('assist')
      for(let i=0;i<4&&document.querySelector('#phase').textContent.startsWith('5/7');i++){
        press('assist')
        if(document.querySelector('#phase').textContent.startsWith('5/7'))press('rotate')
      }
    }""")
    p.wait_for_function("document.querySelector('#phase').textContent.startsWith('6/7')")
    p.evaluate("""async()=>{
      const {prefs}=await import('./js/preferences.js')
      prefs.reduced=false
      const {atmosphere}=await import('./js/scene.js')
      window.cars=bridge().getObjectByName('Araçlar')
      window.firstX=cars.instanceMatrix.array[12]
      atmosphere(2)
    }""")
    p.wait_for_function("cars.instanceMatrix.array[12]!==firstX && bridge().getObjectByName('Trafik').parent.visible")
    p.click('#pauseMill')
    y=p.evaluate('cars.instanceMatrix.array[12]')
    p.wait_for_timeout(300)
    assert y==p.evaluate('cars.instanceMatrix.array[12]')
    p.click('#pauseMill')
    p.wait_for_function('y=>cars.instanceMatrix.array[12]!==y',arg=y)
    p.set_viewport_size(dict(width=390,height=800))
    p.wait_for_selector('#layerStrip strong')
    p.click('#fold')
    assert p.is_visible('#pauseMill')
    p.click('#hint')
    p.click('#assist')
    if p.is_visible('#guideContent'):p.click('#fold')
    for selector in ['#heldCard canvas','#rotate','#pack','#putBack']:
        assert p.is_visible(selector),selector
    assert not errors,errors
    print('Bridge OK')
