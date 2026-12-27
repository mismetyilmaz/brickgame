import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(ignore_https_errors=True,viewport={'width':940,'height':730})
    errors=[]
    p.on('pageerror',lambda e:print(e) or errors.append(str(e)))
    p.set_default_timeout(60000)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.click('#solo');p.click('#soloFree');p.click('#begin')
    p.evaluate("""async()=>{
        const {scene,renderer}=await import('./js/scene.js')
        window.renderOnce=renderer.render.bind(renderer);renderer.render=()=>{};renderer.setPixelRatio(.75)
        renderer.shadowMap.enabled=false
        window.flight=()=>scene.getObjectByName('Güneş Kanatları')
        const {pieces}=await (await fetch('./models/ucak.json')).json()
        window.saveFlight=n=>localStorage.setItem('pitpit:model:ucak.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        saveFlight(pieces.findIndex(p=>p.phase===4)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Güneş Kanatları').click()
    p.click('#confirmRule')

    assert p.inner_text('#phase').startswith('3/7')
    assert p.locator('#needs strong').first.is_visible()
    p.evaluate("""()=>{
      const press=id=>document.getElementById(id).click()
      press('hint');press('assist')
      for(let i=0;i<4&&document.querySelector('#phase').textContent.startsWith('3/7');i++){
        press('assist')
        if(document.querySelector('#phase').textContent.startsWith('3/7'))press('rotate')
      }
    }""")
    p.wait_for_function("document.querySelector('#phase').textContent.startsWith('4/7')")
    p.evaluate("""async()=>{
      const {prefs}=await import('./js/preferences.js')
      prefs.reduced=false
      const {atmosphere}=await import('./js/scene.js')
      const {scene,animateTable,petCat}=await import('./js/scene.js')
      const T=await import('three')
      window.plane=flight().getObjectByName('Çift kanatlı uçak')
      window.cat=scene.getObjectByName('Sleeping cat')
      window.eye=cat.getObjectByName('Open eyes')
      window.pet=()=>{
       cat.updateMatrixWorld(true)
       const v=eye.getWorldPosition(new T.Vector3())
       const ray=new T.Raycaster(v.clone().add(new T.Vector3(0,0,60)),new T.Vector3(0,0,-1))
       return petCat(ray)
      }
      window.start=plane.position.x
    }""")
    p.wait_for_function('plane.position.x!==start&&eye.visible')
    p.click('#pauseMill')
    x=p.evaluate('plane.position.x')
    p.wait_for_timeout(200)
    assert p.evaluate('plane.position.x')==x
    assert p.evaluate('pet()')
    p.wait_for_function('!eye.visible')
    p.click('#pauseMill')
    p.click('#followTrain')
    assert p.inner_text('#followTrain')=='Takibi bırak'
    p.click('#followTrain')
    p.wait_for_function('x=>plane.position.x!==x',arg=x)
    assert not p.evaluate('eye.visible')
    p.set_viewport_size(dict(width=390,height=800))
    p.wait_for_selector('#layerStrip strong')
    p.click('#fold')
    assert p.is_visible('#pauseMill')
    p.click('#hint');p.click('#assist')
    if p.is_visible('#guideContent'):p.click('#fold')
    for selector in ['#heldCard canvas','#rotate','#pack','#putBack']:
        assert p.is_visible(selector),selector
    p.evaluate("""async()=>{
      const {flight:make}=await import('./js/flight.js')
      const {pieces}=await (await fetch('./models/ucak.json')).json()
      const {scene}=await import('./js/scene.js')
      const sim=make(pieces,()=>{})
      const stage=n=>sim.change(new Set(pieces.filter(q=>q.phase>=n)))
      sim.setup()
      const root=scene.children.at(-1)
      const aircraft=root.getObjectByName('Çift kanatlı uçak')
      stage(3);stage(4)
      for(let i=0;i<220;i++)sim.tick(i*50)
      if(aircraft.userData.state!=='circle'||aircraft.position.y<20)throw Error('takeoff')
      stage(5);stage(6);stage(7);stage(8)
      if(aircraft.userData.state!=='land')throw Error('landing')
      for(let i=220;i<460;i++)sim.tick(i*50)
      if(aircraft.userData.state!=='park'||aircraft.position.y>1.65||aircraft.position.z!==0)throw Error('parking')
      sim.dispose()
    }""")
    assert not errors,errors
    print('Flight OK')
