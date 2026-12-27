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
        window.park=()=>scene.getObjectByName('Lunapark')
        const {pieces}=await (await fetch('./models/lunapark.json')).json()
        window.savePark=n=>localStorage.setItem('pitpit:model:lunapark.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        savePark(pieces.findIndex(p=>p.phase===8)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Şeker ışıkları').click()
    p.click('#confirmRule')

    p.mouse.click(410,345)
    print(errors,p.inner_text('#phase'))
    assert p.inner_text('#phase').startswith('7/8')
    p.evaluate("""()=>{document.querySelector('#hint').click();document.querySelector('#assist').click();document.querySelector('#assist').click()}""")
    p.wait_for_function("()=>park().children.filter(c=>c.isGroup).length===7")
    print(p.inner_text('#phase'))
    p.evaluate("""async()=>{
      const {camera,controls,renderer,scene}=await import('./js/scene.js')
      camera.position.set(21,104,117);controls.target.set(0,10,0);controls.update()
      camera.zoom=camera.top/48;camera.updateProjectionMatrix();renderer.render=window.renderOnce
    }""")
    p.wait_for_timeout(900)
    if os.getenv('SCREEN'):p.screenshot(path=os.getenv('SCREEN'))
    assert not errors,errors
    print('Park OK')
