from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os,sys
srv=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%srv.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 c=b.new_context(viewport={'width':1280,'height':900})
 p=c.new_page()
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(url)
 p.wait_for_function("document.querySelector('#installInfo').textContent.includes('Offline pripravené')",timeout=12000)
 print(p.locator('#count').inner_text())
 if '--docs' in sys.argv:p.screenshot(path='docs/cad.png')
 p.locator('[onclick="calc(0)"]').click()
 assert '20' in p.locator('#res').inner_text()
 p.keyboard.press('Escape')
 p.goto(p.locator('a[href="./energia.html"]').evaluate('(a)=>a.href'))
 assert '945' in p.locator('#delta').inner_text()
 if '--docs' in sys.argv:p.screenshot(path='docs/lab.png',full_page=True)
 for w in [360,412,1280]:
  p.set_viewport_size({'width':w,'height':850})
  for i in range(4):
   p.locator('nav button').nth(i).click()
   assert p.locator('#chart div').count()==2
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('input').first.fill('0')
   assert p.locator('#print').is_disabled()
   p.locator('#reset').click()
   p.locator('#lang').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert len(p.pdf(format='A4'))>5000
 c.set_offline(True)
 p.reload()
 assert p.locator('#chart div').count()==2
 p.goto(url)
 assert p.locator('#cards').inner_text()
 assert not errors,errors
 print('OK')
 b.close()
srv.shutdown()
