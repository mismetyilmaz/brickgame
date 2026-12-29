from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(ignore_https_errors=True,viewport={'width':390,'height':820})
 p.set_default_timeout(60000)
 errors=[]
 p.on('pageerror',lambda e:print(e) or errors.append(str(e)))
 p.goto('http://localhost:8111/')
 p.click('#solo');p.click('#soloModel')
 p.wait_for_selector('#modelList button')
 assert p.locator("#modelList button").count()>=55
 p.evaluate("Promise.all([...document.querySelectorAll('.modelCard img')].map(i=>{i.loading='eager';return i.decode()}))")
 p.click('#modelFilters button:last-child')
 print(p.inner_text('#modelList'))
 p.set_viewport_size(dict(width=1150,height=800))
 p.click('#modelFilters button:nth-child(3)')
 p.evaluate('document.querySelector("#modelList").scrollTop=9999')
 p.wait_for_timeout(450)
 p.fill('#modelSearch','sonbahar dag')
 p.click('[data-file="sonbaharevi.json"]')
 p.click('#confirmRule')
 p.wait_for_selector('body.puzzle',state='attached')
 print(p.evaluate("""async()=>{
 const {basketUI}=await import('./js/basket.js'),{modelParts}=await import('./js/bricks.js')
 const show=basketUI(p=>p.color,()=>true,()=>false)
 const results={}
 for(const name of ['sonbaharevi','paris','ame','kakao']){
 const m=await (await fetch('models/'+name+'.json')).json()
 modelParts(m.styles)
 const pieces=Object.keys(m.styles).map(type=>m.pieces.find(p=>p.type===+type)).filter(Boolean)
 show(pieces,pieces.map((_,i)=>i),pieces,null)
 document.querySelector('#basketButton').click()
 const svg=[...document.querySelectorAll('#basketList svg')]
 if(svg.length!==pieces.length||svg.some(el=>getComputedStyle(el).fill==='none'||!el.getBBox().width))throw Error(name)
 results[name]=svg.length
 document.querySelector('#basketDialog').close()
 }
 return results
 }"""))
 assert not errors,errors
