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
        window.skyRoot=()=>scene.getObjectByName('Gökyüzündeki şato')
        const {pieces}=await (await fetch('./models/gokyuzu.json')).json()
        window.saveSky=n=>localStorage.setItem('pitpit:model:gokyuzu.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        saveSky(pieces.findIndex(p=>p.phase===7)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Gökyüzündeki').click()
    p.click('#confirmRule')

    p.mouse.click(410,345)
    print(errors,p.inner_text('#phase'))
    assert p.inner_text('#phase').startswith('6/7')
    p.evaluate("""()=>{document.querySelector('#hint').click();const hit=id=>document.getElementById(id).click();hit('assist');hit('assist');if(document.getElementById('phase').textContent.startsWith('6/7')){hit('rotate');hit('assist')}}""")
    p.wait_for_function("()=>skyRoot().children.length===4")
    assert p.inner_text('#phase').startswith('7/7')
    p.evaluate("""async()=>{
      const {sky}=await import('./js/sky.js')
      const {pieces}=await (await fetch('./models/gokyuzu.json')).json()
      const demo=sky(pieces)
      demo.setup()
      for(let n=1;n<=7;n++){
        const remaining=new Set(pieces.filter(p=>p.phase>=n))
        if(!demo.change(remaining)||demo.phase!==n||!demo.stage.every(p=>demo.clear(p)))throw Error('Invalid stage '+n)
        for(let t=0;t<20000;t+=125)demo.tick(t)
      }
      demo.change(new Set())
      demo.dispose()
    }""")
    p.evaluate("""async()=>{
      const {camera,controls,renderer,scene}=await import('./js/scene.js')
      camera.position.set(21,104,117);controls.target.set(0,10,0);controls.update()
      camera.zoom=camera.top/48;camera.updateProjectionMatrix();renderer.render=window.renderOnce
    }""")
    p.wait_for_timeout(900)
    if os.getenv('SCREEN'):p.screenshot(path=os.getenv('SCREEN'))
    assert not errors,errors
    print('Sky OK')
