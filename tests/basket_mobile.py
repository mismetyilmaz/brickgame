import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='reduce',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(50000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo')
    p.click('#begin')
    p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
        renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false}""")
    def layer(number):
        p.wait_for_function("""n=>document.querySelector('#step').textContent.startsWith('Kat '+n+' /')""",arg=number)
        assert p.is_checked('#ghostModel')
    def ghosts():
        return p.evaluate("""async()=> (await import('./js/scene.js')).scene.children.filter(
            m=>m.visible && m.material?.opacity===.52).length""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Elma ağacı').click()
    layer(1)
    assert ghosts()==5
    p.set_viewport_size({'width':390,'height':760})
    p.click('#fold')
    assert p.locator('#needs strong').count()
    print(p.inner_text('#needs'))
    p.click('#hint')
    p.click('#assist')
    p.click('#fold')
    for key in ['putBack','rotate','pack','basketButton']:
        print(key,p.locator('#'+key).bounding_box())
    p.click('#pack',timeout=3500)
    assert p.inner_text('#basketCount')=='1'
    p.reload()
    p.wait_for_function("document.querySelector('#basketCount').textContent==='1'",timeout=15000)
    p.click('#basketButton')
    p.click('#basketList button')
    assert p.inner_text('#basketCount')=='0'
    assert p.is_visible('#pack')
    print('mobile OK')
    def angle():
        return p.evaluate("""async()=>{const m=(await import('./js/scene.js')).scene.getObjectByName('Held piece')
        return m.visible?m.rotation.y:null}""")
    before=angle()
    assert before is not None
    p.click('#rotate')
    assert angle()!=before and angle() is not None
    p.click('#fold')
    p.click('#tidy')
    assert angle() is not None
    assert p.evaluate("JSON.parse(localStorage['pitpit:model:agac.json']).mask.length")>0
    print('floating + tidy OK')
