import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='reduce',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(50000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo')
    p.click('#soloModel')
    p.locator('#modelList button').filter(has_text='Elma ağacı').click()
    assert p.get_attribute('#soloRule [data-rule=relaxed]','aria-pressed')=='true'
    if os.getenv('SCREEN'):p.locator('#placementDialog').screenshot(path=os.environ['SCREEN'])
    p.check('#rememberRule')
    p.click('#confirmRule')
    p.click('#begin')
    p.evaluate("""async()=>{
      const {renderer,camera}=await import('./js/scene.js')
      renderer.setPixelRatio(.4)
      window.wrong=()=>{
        const v=camera.position.clone().set(-4,0,-4).project(camera)
        return [(1+v.x)*512,(1-v.y)*360]
      }
    }""")
    def attempt():
        p.click('#hint')
        p.click('#assist')
        p.mouse.click(*p.evaluate('wrong()'))
    def saved():
        return p.evaluate("JSON.parse(localStorage['pitpit:model:agac.json'])")
    attempt()
    assert not saved()['board'] and p.is_visible('#putBack')
    p.click('#putBack')
    p.click('#gear')
    p.click('#playRule [data-rule=classic]')
    p.click('#done')
    attempt()
    assert len(saved()['board'])==1 and saved()['rule']=='classic'
    assert p.locator('#meter').evaluate('m=>m.value')==0
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Benekli mantar').click()
    assert not p.is_visible('#placementDialog')
    assert p.get_attribute('#playRule [data-rule=classic]','aria-pressed')=='true'
    print('placement OK')
