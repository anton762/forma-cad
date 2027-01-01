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
  for i in range(6):
   p.locator('nav button').nth(i).click()
   assert p.locator('#chart div').count()==2
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('input').first.fill('0')
   assert p.locator('#print').is_disabled()
   p.locator('#reset').click()
   p.locator('#lang').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.goto(url)
 p.goto(p.locator('a[href*="tool=cost"]').evaluate('(a)=>a.href'))
 assert '18,62' in p.locator('#delta').inner_text()
 p.locator('#same').click()
 assert '0 %' in p.locator('#delta').inner_text()
 p.locator('input').first.fill('48,5')
 c.grant_permissions(['clipboard-read','clipboard-write'])
 p.locator('#copy').click()
 p.wait_for_function("document.querySelector('#message').textContent.length > 0")
 link=p.evaluate('navigator.clipboard.readText()')
 assert 'tool=cost' in link
 p.goto(url+'energia.html')
 p.goto(link)
 assert p.locator('input').first.input_value()=='48,5'
 p.goto(url+'energia.html?tool=payback&lang=en')
 p.locator('input').nth(5).fill('900')
 assert 'No payback' in p.locator('#chart').inner_text()
 assert 'Infinity' not in p.locator('body').inner_text()
 assert len(p.pdf(format='A4'))>5000
 p.goto(url)
 p.goto(p.locator('a[href="./domov.html"]').evaluate('(a)=>a.href'))
 assert '478,95' in p.locator('#year').inner_text()
 assert p.locator('#bars button').count()==24
 if '--docs' in sys.argv:p.screenshot(path='docs/household.png',full_page=True)
 for w in [320,360,412,768,1280]:
  p.set_viewport_size({'width':w,'height':860})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  p.locator('#add').click()
  assert p.evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth')
  p.locator('#close').click()
 p.on('dialog',lambda dialog:dialog.accept())
 p.locator('#clone').click()
 p.locator('#advice button').click()
 assert '93,44' in p.locator('#delta').inner_text()
 p.reload()
 p.locator('#b').click()
 assert '93,44' in p.locator('#delta').inner_text()
 p.locator('#rates').click()
 p.locator('#in-from').select_option('24')
 p.locator('#save').click()
 assert p.locator('#advice button').count()==0
 p.locator('#undo').click()
 assert '93,44' in p.locator('#delta').inner_text()
 p.locator('#add').click()
 p.locator('#in-preset').select_option('8')
 p.locator('#in-name').fill('Tablet <b>test</b>')
 p.locator('#save').click()
 assert p.locator('.device').count()==7 and p.locator('.name b').count()==0
 p.locator('.toggle').last.uncheck()
 assert '93,44' in p.locator('#delta').inner_text()
 p.locator('#files').click()
 with p.expect_download() as save:
  p.locator('#fields button').first.click()
 backup=save.value.path()
 p.locator('#close').click()
 p.locator('.device button').last.click()
 p.locator('#delete').click()
 assert p.locator('.device').count()==6
 p.locator('#files').click()
 p.locator('input[type=file]').set_input_files(backup)
 p.locator('dialog').wait_for(state='hidden')
 assert p.locator('.device').count()==7
 with p.expect_download() as export:
  p.locator('#csv').click()
 assert 'Tablet' in export.value.path().read_text()
 p.locator('#lang').click()
 assert 'Home energy' in p.locator('h1').inner_text()
 assert len(p.pdf(format='A4'))>5000
 c.set_offline(True)
 p.reload()
 assert p.locator('.device').count()==7
 p.goto(url+'energia.html')
 p.reload()
 assert p.locator('#chart div').count()==2
 p.goto(url)
 assert p.locator('#cards').inner_text()
 assert not errors,errors
 print('OK')
 b.close()
srv.shutdown()
