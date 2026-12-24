import os, shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(has_touch=True,ignore_https_errors=True,viewport={'width':390,'height':844})
 p.set_default_timeout(45000)
 p.on('pageerror',lambda e:print('ERR',e))
 p.on('console',lambda e:print(e.text[:300]) if e.type=='error' else None)
 p.add_init_script("""window.purrs=0;const play=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(Math.abs(this.buffer?.duration-1.85)<.01)window.purrs++;return play.apply(this,a)}""")
 p.goto(os.getenv('PITPIT_URL','http://localhost:8080/'))
 p.click('#solo')
 p.click('#begin')
 p.evaluate("""async()=>{
 const {scene,camera,controls,animateTable,draw,renderer}=await import('./js/scene.js')
 renderer.setAnimationLoop(null)
 const cat=scene.getObjectByName('Sleeping cat')
 window.eye=cat.getObjectByName('Open eyes')
 window.toy=cat.getObjectByName('Cat toy')
 window.paw=cat.getObjectByName('Reaching paw')
 let now=performance.now()
 window.advance=(n,render=true)=>{for(let i=0;i<n;i++)animateTable(now+=50,true);if(render)draw();return [eye.visible,toy.position.x,paw.position.x]}
 const offset=camera.position.clone().sub(controls.target)
 controls.target.copy(cat.position);controls.target.y=1
 camera.position.copy(controls.target).add(offset)
 camera.zoom=3
 camera.updateProjectionMatrix();draw()
 window.tapPoint=()=>{let v=eye.parent.position.clone().applyMatrix4(cat.matrixWorld).project(camera);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}
 }""")
 def shot(label):
  print(label,p.evaluate('advance(0)'))

 shot('nap')
 p.evaluate('for(let i=0;i<450&&!eye.visible;i++)advance(10,false)')
 p.evaluate('for(let i=0;i<80&&toy.position.x<3.15;i++)advance(1,false)')
 assert p.evaluate('eye.visible && paw.position.x>1 && toy.position.x>3.14')
 shot('awake')
 p.touchscreen.tap(*p.evaluate('tapPoint()'))
 print('purrs',p.evaluate('purrs'))
 p.evaluate('advance(23)')
 shot('back')

 assert p.evaluate('purrs===1&&!eye.visible&&paw.position.x===0&&toy.position.x===2.92')
 print('Natural sleep',p.evaluate('''()=>{for(let i=0;i<450&&!eye.visible;i++)advance(10,false);if(!eye.visible)throw Error('asleep');return advance(370)}'''))
 assert p.evaluate('!eye.visible&&paw.position.x===0&&toy.position.x===2.92')
 p.evaluate('''async()=>{(await import('./js/preferences.js')).prefs.reduced=true;advance(4500,false)}''')
 assert p.evaluate('!eye.visible&&paw.position.x===0&&toy.position.x===2.92')
