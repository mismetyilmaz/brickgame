import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(reduced_motion='no-preference',ignore_https_errors=True)
    p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
    p.evaluate("""async()=>{
       const {scene,renderer,camera,controls}=await import('./js/scene.js')
       renderer.setAnimationLoop(null)
       const {train}=await import('./js/train.js')
       const {mini}=await import('./js/guide.js')
       const {setSize}=await import('./js/rules.js')
       const m=await(await fetch('./models/sonbahar.json')).json()
       setSize(64)
       mini(m.pieces.slice(0,3))
       const t=train(m.pieces,()=>{},()=>{},()=>{})
       t.setup()
       t.change(new Set(m.pieces.filter(p=>p.phase>6)))
       const engine=scene.getObjectByName('Engine')
       let last=engine.position.clone(),stops=0
       for(let n=1;n<=360;n++){
        t.tick(n*100)
        if(engine.position.distanceTo(last)<.0001&&Math.abs(engine.position.x-10)<.01&&engine.position.z===16)stops++
        last.copy(engine.position)
       }
       if(stops<39||stops>43||last.z===16)throw Error('Station stop '+stops)
       t.change(new Set())
       document.querySelector('#followTrain').click()
       t.tick(36100)
       if(controls.target.x!==engine.position.x||controls.target.z!==engine.position.z)throw Error('Follow')
       document.querySelector('#followTrain').click()
       t.dispose()
       if(scene.getObjectByName('Engine'))throw Error('Train left behind')
    }""")
    print('Station, restart and follow camera OK')
