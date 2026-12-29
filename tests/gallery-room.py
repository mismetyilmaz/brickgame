from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(ignore_https_errors=True,viewport={'width':390,'height':820})
 p.set_default_timeout(60000)
 errors=[]
 p.on('pageerror',lambda e:print(e) or errors.append(str(e)))
 p.route('**/network.js*',lambda r:r.fulfill(content_type='text/javascript',body="""export function inspectRoom(){}
 export async function join(code,profile,events){
 window.events=events
 return {uid:'a',owner:'a',code:'000123',listen(){events.roster([{...profile,uid:'a'}],'a');events.settings({file:'free',env:0})},async settings(s){window.changed=s;events.settings(s)}}
 }"""))
 p.route("**/firebase-config.js*",lambda r:r.abort())
 p.goto('http://localhost:8111/')
 p.click('#together')
 p.fill('#nick','Test')
 p.click('#createRoom')
 p.click('#roomGallery')
 p.click('#modelFilters button:last-child')
 p.click('[data-file="kakao.json"]')
 assert p.evaluate('changed.file.endsWith("kakao.json")')
 assert p.is_visible('#roomRule')
 p.click('#roomGallery')
 p.click('#freeMode')
 assert p.evaluate('changed.file==="free"')
 assert not p.is_visible('#roomRule')
 assert not errors
 print('room OK')
