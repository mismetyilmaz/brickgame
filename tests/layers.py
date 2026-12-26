import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='reduce',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(50000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo')
    assert not p.is_visible('header') and not p.is_visible('#begin')
    p.click('#soloModel')
    p.click('#closeModels')
    p.click('#backEntry')
    p.click('#solo')
    p.click('#soloModel')
    p.locator('#modelList button').filter(has_text='Elma ağacı').click()
    p.click('#confirmRule')
    p.click('#begin')
    p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
        renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false}""")
    def layer(number):
        p.wait_for_function("""n=>document.querySelector('#step').textContent.startsWith('Kat '+n+' /')""",arg=number)
        assert p.is_checked('#ghostModel')
    def ghosts():
        return p.evaluate("""async()=> (await import('./js/scene.js')).scene.children.filter(
            m=>m.visible && m.material?.opacity===.52).length""")
    layer(1)
    assert ghosts()==5
    for i in range(5):
        p.evaluate("""()=>{
            const el=id=>document.getElementById(id)
            el('hint').click()
            el('assist').click()
            for(let r=0;r<4&&!el('assist').hidden;r++){
                el('assist').click()
                if(!el('assist').hidden)el('rotate').click()
            }
        }""")
        assert p.locator('#meter').evaluate('e=>e.value')==i+1
        layer(1 if i<4 else 2)
    p.click('#undo')
    layer(1)
    assert ghosts()==1
    p.click('#redo')
    layer(2)
    p.uncheck('#ghostModel')
    assert ghosts()==0
    p.click("#goHome")
    p.wait_for_selector("#continueGame")
    p.keyboard.press("Escape")
    assert p.is_visible("#continueGame")
    p.reload()
    p.click('#myGames')
    p.locator('#localGames button').first.click()
    layer(2)
    assert ghosts()>0
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Benekli mantar').click()
    p.click('#confirmRule')
    layer(1)
    print('layers OK')
