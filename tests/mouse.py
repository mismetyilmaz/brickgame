import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='reduce',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(50000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo'); p.click('#soloFree')
    p.click('#begin')
    p.click('#gear')
    p.select_option('[data-opt=quality]','low')
    p.click('#done')
    assert p.is_visible('#select') and p.is_visible('#guide')
    p.click('#models')
    p.locator('#modelList button').first.click()
    p.click('#confirmRule')
    p.wait_for_selector('.puzzle')
    assert not p.is_visible('#select') and not p.is_visible('#guide')
    p.evaluate("""async()=>{
      const {camera,controls}=await import('./js/scene.js')
      const {choice}=await import('./js/ui.js')
      window.angle=()=>choice.r
      window.view=()=>camera.position.clone().sub(controls.target).toArray()
    }""")
    view=p.evaluate('view()')
    p.mouse.click(512,360,button='right')
    assert p.evaluate('view()')==view
    p.mouse.down(button='right')
    p.mouse.move(565,360,steps=3)
    p.mouse.up(button='right')
    assert p.evaluate('view()')!=view
    p.click('#hint')
    p.click('#assist')
    p.wait_for_selector('#putBack')
    before=p.evaluate('view()')
    r=p.evaluate('angle()')
    p.mouse.click(512,360,button='right')
    assert p.evaluate('angle()')==(r+1)%4 and p.evaluate('view()')==before
    p.mouse.down(button='right')
    p.mouse.move(580,360,steps=3)
    p.mouse.up(button='right')
    assert p.evaluate('angle()')==(r+1)%4 and p.evaluate('view()')!=before
    assert p.is_visible('#putBack')
    print('mouse OK')
