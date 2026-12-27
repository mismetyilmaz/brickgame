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
    p.evaluate("""async()=>{
      const {fitModel}=await import('./js/models.js')
      const {pieces}=fitModel(await (await fetch('./models/fener.json')).json())
      const basket=pieces.flatMap((v,i)=>v.y===0&&v.type===0&&v.color==='#fff3d7'?[i]:[]).slice(0,10)
      basket.push(pieces.findIndex(v=>v.type!==0))
      localStorage.setItem('pitpit:model:fener.json',JSON.stringify({signature:JSON.stringify(pieces),basket,board:[]}))
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Deniz feneri').click()
    p.click('#confirmRule')
    p.click('#basketButton')
    assert p.inner_text('#basketHelp')=='Bir grup seç. Her yerleştirmede sıradaki parça eline gelir.'
    p.click('#unpack')
    assert not p.locator('#basketTip').count()
    p.click('#unpack')
    p.locator('#basketList button').filter(has_text='×10').click()
    p.click('#basketButton')
    p.locator('#basketList button').filter(has_text='×1',has_not_text='×10').click()
    p.click('#basketButton')
    assert p.inner_text('#basketList strong')=='×10'
    p.click('#basketClose')
    p.click('#putBack')
    p.click('#basketButton')
    p.click('#unpack')
    p.locator('#basketList button').filter(has_text='×1',has_not_text='×10').click()
    p.click('#unpack')
    p.click('#basketList button')
    p.wait_for_selector('#stackCount')
    if os.getenv('SCREEN'):p.screenshot(path=os.environ['SCREEN'])
    for i in range(10,0,-1):
        assert p.is_hidden('#pack')
        if i==9:
            p.click('#putBack')
            assert p.inner_text('#basketCount')=='9'
            p.click('#basketButton')
            p.click('#basketList button')
        assert p.inner_text('#stackCount')==str(i)+'×'
        assert p.inner_text('#basketCount')==str(i-1)
        if i==2:
            p.click('#basketButton')
            assert p.inner_text('#basketHelp')=='Bir grup seç. Her yerleştirmede sıradaki parça eline gelir.'
            p.click('#basketClose')
        if i==9:
            p.set_viewport_size({'width':390,'height':800})
            p.wait_for_selector('#heldCard #stackCount')
            if os.getenv('MOBILE'):p.screenshot(path=os.environ['MOBILE'])
        p.evaluate("""()=>{document.querySelector('#hint').click();document.querySelector('#assist').click()}""")
        assert p.locator('#meter').evaluate('m=>m.value')==11-i
    assert not p.is_visible('#stackCount')
    print('10 pieces OK')
