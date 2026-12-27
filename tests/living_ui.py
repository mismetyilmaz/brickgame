import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    desktop = dict(width=1280,height=850)
    for mobile in [False, True]:
        p = browser.new_page(ignore_https_errors=True, viewport=dict(width=390,height=800) if mobile else desktop, has_touch=mobile)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
        p.click('#solo')
        p.click('#soloFree')
        p.click('#begin')
        p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
            renderer.render=()=>{};renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false}""")
        for name in ['Şeker ışıkları','Tıkır tıkır','Gökyüzündeki','Melodi bilye']:
            p.click('#models')
            p.locator('#modelList button').filter(has_text=name).click()
            p.click('#confirmRule')
            p.wait_for_selector('#needs strong',state='attached')
            print(name,p.get_attribute('body','class'),errors)
            assert not errors,errors
            if not mobile:
                assert p.locator('#needs strong').first.is_visible()
                assert p.is_visible('#tools') and p.is_visible('#hint')
                continue
            p.tap('#fold')
            p.tap('#hint')
            p.tap('#assist')
            if p.is_visible('#guideContent'):
                p.tap('#fold')
            for key in ['#heldCard canvas','#putBack','#rotate','#pack']:
                assert p.is_visible(key),key
            p.tap('#rotate')
            p.tap('#pack')
            assert p.inner_text('#basketCount')=='1'
            assert any(s.endswith(' / 1') for s in p.locator('#layerStrip strong').all_text_contents())
            assert not errors,errors
        p.close()
