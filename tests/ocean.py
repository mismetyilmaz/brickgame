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
        const {prefs}=await import("./js/preferences.js")
        prefs.symbols=true
        renderer.render=()=>{}
        const {pieces}=await (await fetch('./models/akvaryum.json')).json()
        const board=pieces.map((p,id)=>({...p,id})).filter(p=>p.phase<3||p.part==='fish0')
        const whites=board.filter(p=>p.part==='fish0'&&p.color==='#fff3d7')
        const other=pieces.findIndex(p=>p.part==='fish1'&&p.color===whites[0].color&&p.type===whites[0].type)
        const swapped={...pieces[other],id:whites[0].id}
        whites[0].id=other
        board.push(swapped)
        window.checkFish=()=>{
          const visible=scene.children.filter(m=>m.visible&&m.userData.p?.id!=null)
          return [scene.getObjectByName('fish0').visible,scene.getObjectByName('fish1').visible,
            visible.some(m=>m.userData.p.id===other),visible.some(m=>m.userData.p.id===swapped.id)]
        }
        localStorage.setItem('pitpit:model:akvaryum.json',JSON.stringify({signature:JSON.stringify(pieces),board,basket:[]}))
    }""")
    p.click('#models')
    p.locator('#modelList button').filter(has_text='Okyanus Akvaryumu').click()
    p.click('#confirmRule')
    p.wait_for_function("document.querySelector('#phase').textContent.startsWith('3/9')")
    result=p.evaluate('checkFish()')
    assert result==[True,False,False,True],result
    assert not errors, errors
    print('Aquarium swap OK')
