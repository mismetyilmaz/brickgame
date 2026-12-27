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
        window.marbleRoot=()=>scene.getObjectByName('Melodi')
        const {pieces}=await (await fetch('./models/bilye.json')).json()
        window.saveMarble=n=>localStorage.setItem('pitpit:model:bilye.json',JSON.stringify({signature:JSON.stringify(pieces),board:pieces.slice(0,n).map((p,id)=>({...p,id})),basket:[]}))
        saveMarble(pieces.findIndex(p=>p.phase===8)-1)
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Melodi bilye').click()
    p.click('#confirmRule')

    p.mouse.click(410,345)
    print(errors,p.inner_text('#phase'))
    assert p.inner_text('#phase').startswith('7/8')
    p.evaluate("""()=>{document.querySelector('#hint').click();const hit=id=>document.getElementById(id).click();hit('assist');hit('assist');if(document.getElementById('phase').textContent.startsWith('7/8')){hit('rotate');hit('assist')}}""")
    p.wait_for_function("()=>document.getElementById('phase').textContent.startsWith('8/8')")
    assert p.inner_text('#phase').startswith('8/8')
    p.evaluate("""async()=>{
      const {marble}=await import('./js/marble.js')
      const {pieces}=await (await fetch('./models/bilye.json')).json()
      const button=document.getElementById('pauseMill')
      const original=button.onclick, start=OscillatorNode.prototype.start
      const pitches=[],set=AudioParam.prototype.setValueAtTime
      AudioParam.prototype.setValueAtTime=function(f,t){pitches.push(f);return set.call(this,f,t)}
      OscillatorNode.prototype.start=function(...args){

        this.disconnect()
        return start.apply(this,args)
      }
      const demo=marble(pieces)
      demo.setup()
      for(let n=1;n<=8;n++){
        const remaining=new Set(pieces.filter(p=>p.phase>=n))
        if(!demo.change(remaining)||demo.phase!==n||!demo.stage.every(p=>demo.clear(p)))throw Error('Invalid stage '+n)
        for(let t=0;t<20000;t+=125)demo.tick(t)
      }
      demo.change(new Set())
      pitches.length=0
      demo.tick(0)
      button.click()
      demo.tick(100)
      if(demo.tick(200)||pitches.length)throw Error('Pause failed')
      button.click()
      for(let t=0;t<36000;t+=50)demo.tick(t)
      for(const f of [523.25,659.26,783.99,880,1046.5]){
        if(!pitches.some(v=>Math.abs(v-f)<3))throw Error('Missing note '+f+JSON.stringify(pitches.slice(0,15)))
      }
      AudioParam.prototype.setValueAtTime=set
      OscillatorNode.prototype.start=start
      demo.dispose()
      button.hidden=false
      button.onclick=original
    }""")
    p.evaluate("""async()=>{
      const {camera,controls,renderer,scene}=await import('./js/scene.js')
      camera.position.set(21,104,117);controls.target.set(0,10,0);controls.update()
      camera.zoom=camera.top/48;camera.updateProjectionMatrix();renderer.render=window.renderOnce
    }""")
    p.wait_for_timeout(900)
    if os.getenv('SCREEN'):p.screenshot(path=os.getenv('SCREEN'))
    assert not errors,errors
    print('Marble OK')
