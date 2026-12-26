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
    def layer(number):
        p.wait_for_function("""n=>document.querySelector('#step').textContent.startsWith('Kat '+n+' /')""",arg=number)
        assert p.is_checked('#ghostModel')
    def ghosts():
        return p.evaluate("""async()=> (await import('./js/scene.js')).scene.children.filter(
            m=>m.visible && m.material?.opacity===.52).length""")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:print(e.text[:140]) if e.type=='error' else None)
    p.evaluate("""async()=>{
      const {fitModel}=await import('./js/models.js')
      const m=fitModel(await (await fetch('./models/kosk.json')).json())
      window.count=m.shellCount
      window.loadManor=(n,basket=[])=>localStorage.setItem('pitpit:model:kosk.json',JSON.stringify({
       signature:JSON.stringify(m.pieces),board:m.pieces.slice(0,n).map((p,id)=>({...p,id})),basket}))
      loadManor(count-1)
      window.click=id=>document.getElementById(id).click()
      window.attach=()=>{
       for(let r=0;r<4;r++){
        click('assist')
        if(document.getElementById('assist').hidden)break
        click('rotate')
       }
      }
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Kış köşkü').click()
    p.click('#confirmRule')
    p.wait_for_selector('.puzzle')
    assert not p.is_visible('#door')
    print('shell',p.inner_text('#step'),ghosts())
    assert ghosts()==1
    p.evaluate("click('hint');click('assist');attach()")
    p.wait_for_selector('#door',timeout=50000)
    assert ghosts()==0
    p.click('#door')
    assert ghosts()>0
    layer(1)
    print('inside',p.inner_text('#step'))
    p.click('#door')
    p.evaluate("""async()=>{
      click('hint')
      const {scene,camera}=await import('./js/scene.js')
      const m=scene.children.find(m=>m.visible&&m.userData.slot!=null&&m.material.emissive.getHex()===0xffb811)
      camera.updateMatrixWorld()
      const v=m.position.clone();v.y+=.55;v.project(camera)
      window.point=[(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
    }""")
    p.mouse.click(*p.evaluate('point'))
    p.click('#pack',timeout=6000)
    assert p.inner_text('#basketCount')=='1'
    p.click('#door')
    p.evaluate("click('hint')")
    p.click('#basketList button',timeout=5000)
    p.evaluate('attach()')
    print(p.inner_text('#progress'),p.inner_text('#instruction'))
    assert p.evaluate("document.querySelector('#meter').value===count+1")
    p.click('#door')
    p.click('#door')
    assert p.evaluate("document.querySelector('#meter').value===count+1")
    assert not errors,errors
    print('indoor cycle OK')
