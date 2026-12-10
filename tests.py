from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import os,sys
from playwright.sync_api import sync_playwright,expect
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=Path(__file__).resolve().parent)) as s:
 Thread(target=s.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{s.server_port}'
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True)
  for width in (390,1280):
   page=b.new_page(viewport={'width':width,'height':900}); req,err=[],[]
   page.on('request',lambda r:req.append(r.url));page.on('pageerror',lambda e:err.append(str(e)))
   page.goto(origin);assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
   expect(page.get_by_text('Educational, not legal advice.')).to_be_visible()
   page.locator('#load').click();page.locator('#scan').click()
   expect(page.locator('#results article')).to_have_count(5)
   expect(page.locator('#summary')).to_contain_text('5 of 5 lines')
   page.locator('#filter').select_option('Cancellation')
   expect(page.locator('#results article')).to_have_count(1)
   expect(page.locator('#results blockquote')).to_contain_text('two days')
   page.locator('#sample').select_option('project');page.locator('#load').click()
   expect(page.locator('#results article')).to_have_count(0)
   page.locator('#filter').select_option('All');page.locator('#scan').click()
   expect(page.locator('#results')).to_contain_text('mediation')
   if len(sys.argv)>1:page.screenshot(path=sys.argv[1]+f'/interface-{width}.png',full_page=True)
   page.locator('#source').fill('Plain fictional puzzle')
   page.locator('#scan').click()
   expect(page.locator('#notice')).to_contain_text('does not rule out')
   page.locator('#source').fill('sample payment <img src=x>')
   page.locator('#scan').click()
   expect(page.locator('#results blockquote')).to_contain_text('<img src=x>')
   assert page.locator('#results img').count()==0
   page.locator('#clear').click();expect(page.locator('#source')).to_have_value('')
   page.reload();expect(page.locator('#source')).to_have_value('')
   assert not err and all(x.startswith(origin) for x in req)
   print(f'PASS {width}px: samples, keyword explanations, filtering, clearing, safe text and no external requests')
   page.close()
  b.close()
