"""Serve only the public manifest under the project prefix and exercise offline reload."""
import json
import os
import shutil
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
screens = os.getenv('AI_SYSTEMS_SCREENSHOTS')


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    site = Path(temp) / 'AI-SYSTEMS'
    public = json.loads((root / 'assets/public-files.json').read_text())
    for name in public + ['sw.js', '.nojekyll', 'assets/public-files.json']:
        assert not Path(name).is_absolute() and '..' not in Path(name).parts
        target = site / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / name, target)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Static, directory=temp)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/AI-SYSTEMS/'
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1280, 'height': 850})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '#/deposits')
        page.wait_for_function('navigator.serviceWorker.controller !== null')
        assert page.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)') == base
        page.context.set_offline(True)
        page.reload()
        page.locator('#deposit-add').click()
        page.locator('[name=rate2]').fill('9.5')
        page.locator('[name=exit2]').fill('2028-07-31')
        page.locator('#deposit-save').click()
        page.reload()
        expect(page.locator('.deposit-bar')).to_have_count(3)
        expect(page.locator('[name=rate2]')).to_have_value('9.5')
        if screens:
            page.locator('#deposit-result').screenshot(path=str(Path(screens) / 'deposits.png'))
        page.goto(base + '#/workspace')
        expect(page.locator('#workMode')).to_contain_text('Демо')
        page.goto(base + '#/study')
        expect(page.locator('.subject-card')).to_have_count(8)
        page.set_viewport_size({'width': 390, 'height': 850})
        page.goto(base + '#/pilot')
        expect(page.locator('h1')).to_have_text('AI SYSTEMS на iPhone')
        with page.expect_download() as downloaded:
            page.get_by_role('button', name='Скачать HQV').click()
        assert downloaded.value.path().read_bytes() == (root / 'docs/HQV.txt').read_bytes()
        page.get_by_role('link', name='Моя учёба', exact=True).click()
        expect(page.locator('.subject-card')).to_have_count(8)
        expected_counts = {'db': 2, 'vmip': 1, 'iis': 2, 'isit': 4,
                           'design': 5, 'server': 9, 'std': 8, 'pe': 1}
        for subject, count in expected_counts.items():
            page.goto(base + (f'#/{subject}/labs/0' if subject != 'pe' else '#/pe'))
            expect(page.locator('.assignment-register > details')).to_have_count(count, timeout=8000)
            expect(page.locator('.assignment-register')).not_to_have_attribute('open', '')
            page.locator('.assignment-register > summary').click()
            page.locator('.assignment-register > details > summary').first.click()
            assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
        page.goto(base + '#/iis/demo/0')
        with page.expect_download() as downloaded:
            page.locator('.assignment-brief [data-file$=".ipynb"]').click()
        notebook = root / 'modules/03-iis/BANKFLOW_LR1.ipynb'
        assert downloaded.value.path().read_bytes() == notebook.read_bytes()
        page.goto(base + '#/study')
        page.get_by_role('link', name='Открыть режим защиты').click()
        page.locator('#defLab').select_option('#/iis/demo/0')
        expect(page.locator('.slide h1')).to_have_text('Цель работы')
        for title in ('Постановка задачи', 'Исходные данные', 'Демонстрация',
                      'Результаты', 'Вывод', 'Код и документы'):
            page.locator('#nextSlide').click()
            expect(page.locator('.slide > h1')).to_have_text(title)
            assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
        with page.expect_download() as downloaded:
            page.locator('#slideBody [data-file$=".zip"]').click()
        assert downloaded.value.path().read_bytes() == (root / 'exports/03-iis.zip').read_bytes()
        page.goto(base + '#/server/labs/0')
        with page.expect_download() as downloaded:
            page.locator('a[download][href$="AI_SYSTEMS_SIT.zip"]').click()
        assert downloaded.value.path().read_bytes() == (root / 'delivery/server/AI_SYSTEMS_SIT.zip').read_bytes()
        page.goto(base + 'delivery/server/defense/labs.html')
        expect(page.get_by_role('heading', name='Серверные интернет-технологии', exact=True)).to_be_visible()
        assert not errors, errors
        browser.close()
        server.shutdown()
    if os.getenv('AI_SYSTEMS_PAGES_ZIP'):
        shutil.make_archive(os.environ['AI_SYSTEMS_PAGES_ZIP'], 'zip', site)
    print(len(public), 'manifest files, scoped worker, offline comparison, CRM, eight subject registers, course downloads and defense OK')
