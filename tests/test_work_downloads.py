"""Open each published work and validate its individual Word report."""
import os, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=os.getenv('CAMPUS_URL')
if not url:
    from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
    from threading import Thread
    from functools import partial
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    p=browser.new_page(service_workers='block')
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.goto(url)
    works=p.evaluate("SUBJECTS.flatMap(s=>listedWorks(s).map(e=>[e.route,workFiles(e).find(x=>x[1].endsWith('.docx'))[1]]))")
    assert len(set(f for r,f in works))==len(works)==42
    for width in [360,1366]:
        p.set_viewport_size(dict(width=width,height=820))
        for route,path in works:
            p.evaluate('r=>location.hash=r',route)
            link=p.locator('.work-brief a[data-file="'+path+'"]')
            link.wait_for()
            p.wait_for_function("!document.querySelector('[aria-busy=true]') && document.querySelector('#modelPane')?.innerText.trim().length>10")
            assert 'не загрузился' not in p.locator('#modelPane').inner_text(),route
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),route
            if route.startswith('#/design/') or route in ['#/std/demo/3','#/std/demo/7']:
                case=p.locator('.project-case')
                before=case.locator('p').inner_text()
                case.locator('select').select_option(index=1)
                assert before!=case.locator('p').inner_text()
            if width==360:
                with p.expect_download() as download:link.click()
                with zipfile.ZipFile(download.value.path()) as archive:
                    assert archive.testzip() is None and 'word/document.xml' in archive.namelist()
    assert not errors,errors
    print('PASS 42 individual Word reports and 84 views')
