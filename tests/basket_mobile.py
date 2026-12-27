import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='reduce',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(50000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo'); p.click('#soloFree')
    p.click('#begin')
    p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
        renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false}""")
    def check_strip():
        assert p.is_visible("#layerStrip") and p.is_visible("#mobilePercent")
        assert p.locator("#layerStrip strong").all_text_contents()==p.locator("#needs strong").all_text_contents()
    def layer(number):
        p.wait_for_function("""n=>document.querySelector('#step').textContent.startsWith('Kat '+n+' /')""",arg=number)
        assert p.is_checked('#ghostModel')
    def ghosts():
        return p.evaluate("""async()=> (await import('./js/scene.js')).scene.children.filter(
            m=>m.visible && m.material?.opacity===.52).length""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Elma ağacı').click()
    p.click('#confirmRule')
    layer(1)
    assert ghosts()==5
    p.set_viewport_size({'width':390,'height':760})
    check_strip()
    p.click('#fold')
    assert p.locator('#needs strong').count()
    print(p.inner_text('#needs'))
    p.click('#hint')
    p.click('#assist')
    check_strip()
    p.click('#fold')
    for key in ['putBack','rotate','pack','basketButton']:
        print(key,p.locator('#'+key).bounding_box())
    p.click('#pack',timeout=3500)
    assert p.inner_text('#basketCount')=='1'
    check_strip()
    assert any(s.endswith(" / 1") for s in p.locator("#layerStrip strong").all_text_contents())
    p.reload()
    p.click('#continueGame')
    p.wait_for_function("document.querySelector('#basketCount').textContent==='1'",timeout=15000)
    p.click('#basketButton')
    p.click('#basketList button')
    assert p.inner_text('#basketCount')=='0'
    assert p.is_hidden('#pack')
    p.click('#putBack')
    assert p.inner_text('#basketCount')=='1'
    p.click('#basketButton')
    p.click('#basketList button')
    assert p.is_hidden('#pack')
    print('mobile OK')
    def check_selection():
        assert p.is_visible('#heldCard canvas')
        assert p.evaluate("""async()=>{const {scene}=await import('./js/scene.js')
          return !scene.getObjectByName('Held piece').visible && !scene.getObjectByName('Placement preview').visible}""")
    check_selection()
    before=int(p.inner_text('#heldCard b').rstrip('°'))
    p.click('#rotate')
    p.wait_for_function("r=>document.querySelector('#heldCard b').textContent===r+'°'",arg=(before+90)%360)
    check_selection()
    check_strip()
    p.click('#fold')
    p.click('#tidy')
    check_selection()
    assert p.evaluate("JSON.parse(localStorage['pitpit:model:agac.json']).mask.length")>0
    print('single preview + tidy OK')
