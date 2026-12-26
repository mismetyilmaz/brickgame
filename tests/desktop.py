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
    for name in ['Atkılı penguen','Çilekli pasta','Çiçek serası','İkiz kuleli köprü','Gizli kütüphane','Yıldız gözlemevi']:
        print(name,'loading')
        p.click('#models')
        p.locator('#modelList button').filter(has_text=name).click()
        p.click('#confirmRule')
        p.wait_for_function('name=>document.querySelector("#progress").textContent.includes(name)',arg=name)
        p.click('#hint')
        p.click('#assist')
        p.wait_for_selector('#putBack')
        p.click('#putBack')
        p.wait_for_selector('#putBack',state='hidden')
        assert p.inner_text('#info')=='Masadan parça al'
        print(name,'OK')
