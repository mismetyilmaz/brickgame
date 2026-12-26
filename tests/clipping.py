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
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Pastel rıhtım').click()
    p.click('#confirmRule')
    p.wait_for_selector('.puzzle')
    p.evaluate("""async()=>{
      const {renderer,draw,scene,camera:c,controls:o}=await import('./js/scene.js')
      const T=await import('three')
      renderer.setAnimationLoop(null)
      const gl=renderer.getContext(),color=new Uint8Array(4)
      window.checkAngle=(minZoom)=>{
        if(minZoom)c.zoom=o.minZoom
        c.position.set(15,Math.hypot(15,27)/Math.tan(1.36),27).setLength(c.position.distanceTo(o.target)).add(o.target)
        c.updateProjectionMatrix()
        draw()
        const depths=['Sleeping cat','Coffee'].map(name=>{
          const box=new T.Box3().setFromObject(scene.getObjectByName(name))
          return box.applyMatrix4(c.matrixWorldInverse).max.z
        })
        gl.readPixels(Math.floor(gl.drawingBufferWidth/2),2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,color)
        return {depths,rgb:[...color].slice(0,3)}
      }
    }""")
    for w,h in [(412,800),(1280,720)]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate("document.querySelector('#all').click()")
        for distant in [False,True]:
            v=p.evaluate('checkAngle',distant)
            print(w,distant,v)
            assert max(v['depths'])<0 and sum(v['rgb'])>30
