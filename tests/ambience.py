import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(ignore_https_errors=True,viewport=dict(width=390,height=780),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo');p.click('#soloFree');p.click('#begin')
    p.tap('#musicButton')
    assert p.locator('.volume').all_text_contents()==['100%','50%','5%']
    for i in range(3):
        p.tap(f'[data-light="{i}"]')
        assert p.get_attribute(f'[data-light="{i}"]','aria-pressed')=='true'
        assert p.evaluate("async()=> (await import('./js/scene.js')).scene.userData.environment")==i
    if os.getenv('SCREEN'):p.locator('#mixer').screenshot(path=os.environ['SCREEN'])
    p.tap('#playSong')
    p.tap('#nextSong')
    assert p.input_value('#track')=='1'
    p.tap('#mixClose')
    p.reload()
    p.wait_for_selector('#welcome')
    assert p.evaluate("async()=> (await import('./js/scene.js')).scene.userData.environment")==2
    assert not errors,errors
    print('Ambience OK')
