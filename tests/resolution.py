import os, shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(device_scale_factor=3,has_touch=True,is_mobile=True,reduced_motion='reduce',ignore_https_errors=True,viewport={'width':390,'height':844})
 p.set_default_timeout(60000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
 p.click('#solo'); p.click('#soloFree')
 p.click('#begin')
 p.click('#models')
 p.locator('#modelList button').first.click()
 p.click('#confirmRule')
 p.wait_for_selector('.puzzle')
 def check(w,h):
  dims=p.evaluate("Array.from(document.querySelectorAll('body > canvas, #mini'),c=>[c.width,c.height])")
  print(dims)
  assert dims==[[w,h],[960,780]]
 check(975,2110)
 p.tap('#fold')
 assert p.is_visible('#mini')
 p.tap('#fold')
 for key,w,h in [('low',429,928),('high',1170,2532)]:
  p.tap('#gear')
  p.select_option('[data-opt=quality]',key)
  p.tap('#done')
  check(w,h)
 p.set_viewport_size(dict(width=844,height=390))
 p.wait_for_function("document.querySelector('canvas').width===2532")
 check(2532,1170)
 b.close()
 assert not errors,errors
