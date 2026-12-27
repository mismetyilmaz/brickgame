import os, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p = browser.new_page(reduced_motion='no-preference',ignore_https_errors=True, viewport={'width':1024,'height':720})
    p.set_default_timeout(95000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo'); p.click('#soloFree')
    p.click('#begin')
    p.evaluate("""async()=>{const {renderer}=await import('./js/scene.js')
        window.realRender=renderer.render.bind(renderer);renderer.render=()=>{}}""")
    p.on('pageerror',lambda e:print(e,e.stack))
    p.evaluate("""async()=>{
     const m=await(await fetch('./models/kehribar.json')).json()
     window.loadMill=n=>localStorage.setItem('pitpit:model:kehribar.json',JSON.stringify({
      signature:JSON.stringify(m.pieces),board:m.pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
    }""")
    def load(n):
        p.evaluate("n=>loadMill(n)",n)
        p.click('#models')
        p.locator('#modelList button').filter(has_text='Kehribar').click()
        p.click('#confirmRule')
        p.wait_for_selector('#modelMenu',state='hidden')
        print(p.inner_text('#progress'))
    load(573)
    print(p.evaluate("""async()=>{
      const {camera,controls,scene,renderer,draw}=await import('./js/scene.js')
      renderer.setAnimationLoop(null)
      renderer.render=realRender
      controls.target.set(0,14,0);camera.position.set(17,26,55)
      camera.zoom=(camera.top-camera.bottom)/55;camera.updateProjectionMatrix();controls.update()
      draw();draw()
      const {triangles,calls}=renderer.info.render
      return {triangles,calls,clock:scene.getObjectByName('minute').visible}
    }"""))
