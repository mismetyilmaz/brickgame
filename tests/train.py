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
        renderer.setPixelRatio(.45); renderer.shadowMap.enabled=false;window.renderTrain=renderer.render.bind(renderer);renderer.render=()=>{}}""")
    p.on('pageerror',lambda e:print(e,e.stack))
    p.evaluate("""async()=>{
     const m=await(await fetch('./models/sonbahar.json')).json()
     window.loadTrain=n=>localStorage.setItem('pitpit:model:sonbahar.json',JSON.stringify({
      signature:JSON.stringify(m.pieces),board:m.pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
     window.placeNext=()=>{
      const click=id=>document.getElementById(id).click()
      click('hint');click('assist')
      for(let i=0;i<4&&!document.querySelector('#assist').hidden;i++){
       click('assist')
       if(!document.querySelector('#assist').hidden)click('rotate')
      }
     }
     const {scene}=await import('./js/scene.js')
     window.angle=()=>scene.getObjectByName('Engine').position.x
    }""")
    def load(n):
        p.evaluate("n=>loadTrain(n)",n)
        p.click('#models')
        p.locator('#modelList button').filter(has_text='Sonbahar').click()
        p.click('#confirmRule')
        p.wait_for_selector('#modelMenu',state='hidden')
        print(p.inner_text('#progress'))
    load(1274)
    for i,name in enumerate(['Body','Rotor','Cargo']):
        p.click('#millAction')
        p.click('#mount'+name)
        x,y=p.evaluate("""async i=>{
          const {camera}=await import('./js/scene.js')
          const {Vector3}=await import('three')
          const q=new Vector3(10-10*i,1.3,16).project(camera)
          return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2]
        }""",i)
        p.mouse.move(x-60,y+50)
        p.mouse.down()
        p.mouse.move(x,y,steps=4)
        p.mouse.up()
        print(name,p.inner_text('#progress'))
        assert p.locator('#meter').evaluate('m=>m.value')==1275+i
    p.wait_for_function('a=>angle()!==a',arg=p.evaluate('angle()'))
    p.click('#pauseMill')
    a=p.evaluate('angle()')
    p.wait_for_timeout(250)
    assert p.evaluate('angle()')==a
    p.evaluate('placeNext()')
    assert p.locator('#meter').evaluate('m=>m.value')==1278
    load(3203)
    p.wait_for_selector('#followTrain')
    if os.getenv('SHOT'):
        p.evaluate("""async()=>{
          const {camera,controls,renderer,draw}=await import('./js/scene.js')
          renderer.setAnimationLoop(null);renderer.render=renderTrain;renderer.setPixelRatio(1.15)
          controls.target.set(0,4,0);camera.position.set(-24,58,66)
          camera.zoom=(camera.top-camera.bottom)/78;camera.updateProjectionMatrix();controls.update();draw()
        }""")
        p.screenshot(path='/workspace/sonbahar.png',clip=dict(x=136,y=44,width=752,height=642),style='header,footer,aside,nav,#guideBox,#tools,#info{visibility:hidden!important}')
    p.click("#followTrain")
    assert p.inner_text('#followTrain')=='Takibi bırak'
    print('Train OK')
